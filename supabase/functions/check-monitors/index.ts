import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckResult {
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  statusCode?: number;
  errorMessage?: string;
  sslValid?: boolean;
  sslExpiryDate?: string;
}

async function checkSSLCertificate(hostname: string): Promise<{ valid: boolean; expiryDate?: Date }> {
  try {
    const conn = await Deno.connectTls({
      hostname: hostname,
      port: 443,
    });
    
    const cert = await conn.handshake();
    conn.close();
    
    // @ts-ignore - Deno TLS API
    const notAfter = cert?.notAfter;
    
    if (notAfter) {
      return {
        valid: new Date(notAfter) > new Date(),
        expiryDate: new Date(notAfter)
      };
    }
    
    return { valid: true };
  } catch (error) {
    console.error('SSL check error:', error);
    return { valid: false };
  }
}

async function performMonitorCheck(monitor: any): Promise<CheckResult> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), monitor.timeout * 1000);
    
    const headers: Record<string, string> = {
      'User-Agent': 'PulseWatch-Monitor/1.0',
    };
    
    // Add custom headers
    if (monitor.headers && Array.isArray(monitor.headers)) {
      monitor.headers.forEach((h: { key: string; value: string }) => {
        headers[h.key] = h.value;
      });
    }
    
    const requestOptions: RequestInit = {
      method: monitor.method || 'GET',
      headers,
      signal: controller.signal,
    };
    
    // Add body for POST requests
    if (monitor.body && (monitor.method === 'POST' || monitor.method === 'PUT')) {
      requestOptions.body = monitor.body;
      headers['Content-Type'] = 'application/json';
    }
    
    const response = await fetch(monitor.url, requestOptions);
    clearTimeout(timeout);
    
    const responseTime = Date.now() - startTime;
    const statusCode = response.status;
    
    // Check SSL certificate if enabled
    let sslValid: boolean | undefined;
    let sslExpiryDate: Date | undefined;
    
    if (monitor.ssl_check && monitor.url.startsWith('https://')) {
      try {
        const url = new URL(monitor.url);
        const sslResult = await checkSSLCertificate(url.hostname);
        sslValid = sslResult.valid;
        sslExpiryDate = sslResult.expiryDate;
      } catch (error) {
        console.error('SSL check failed:', error);
      }
    }
    
    // Check expected status code
    const expectedStatuses = monitor.expected_status.split(',').map((s: string) => parseInt(s.trim()));
    const statusMatches = expectedStatuses.includes(statusCode);
    
    // Check for keyword if specified
    let keywordFound = true;
    if (monitor.keyword) {
      const body = await response.text();
      keywordFound = body.includes(monitor.keyword);
    }
    
    const isUp = statusMatches && keywordFound;
    
    return {
      status: isUp ? 'up' : 'degraded',
      responseTime,
      statusCode,
      sslValid,
      sslExpiryDate: sslExpiryDate?.toISOString(),
      errorMessage: !isUp ? `Expected status ${monitor.expected_status}, got ${statusCode}` : undefined,
    };
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    
    return {
      status: 'down',
      responseTime,
      errorMessage: error.message || 'Failed to connect',
    };
  }
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    console.log('Fetching active monitors...');

    // Fetch all active monitors (not paused)
    const { data: monitors, error: monitorsError } = await supabaseClient
      .from('monitors')
      .select('*')
      .neq('status', 'paused');

    if (monitorsError) {
      console.error('Error fetching monitors:', monitorsError);
      throw monitorsError;
    }

    if (!monitors || monitors.length === 0) {
      console.log('No active monitors found');
      return new Response(
        JSON.stringify({ message: "No active monitors to check" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    console.log(`Checking ${monitors.length} monitors...`);

    // Check each monitor
    const checkPromises = monitors.map(async (monitor) => {
      try {
        // Check if it's time to check this monitor based on interval
        const lastChecked = monitor.last_checked ? new Date(monitor.last_checked) : null;
        const now = new Date();
        
        if (lastChecked) {
          const timeSinceLastCheck = (now.getTime() - lastChecked.getTime()) / 1000;
          if (timeSinceLastCheck < monitor.interval) {
            console.log(`Skipping monitor ${monitor.name} - checked ${timeSinceLastCheck}s ago`);
            return null;
          }
        }

        console.log(`Checking monitor: ${monitor.name} (${monitor.url})`);
        const result = await performMonitorCheck(monitor);

        // Save check result
        const { error: insertError } = await supabaseClient
          .from('monitor_checks')
          .insert({
            monitor_id: monitor.id,
            status: result.status,
            response_time: result.responseTime,
            status_code: result.statusCode,
            error_message: result.errorMessage,
            ssl_valid: result.sslValid,
            ssl_expiry_date: result.sslExpiryDate,
            region: 'global',
          });

        if (insertError) {
          console.error(`Error saving check result for ${monitor.name}:`, insertError);
        }

        // Update monitor status and last_checked
        const { error: updateError } = await supabaseClient
          .from('monitors')
          .update({
            status: result.status,
            response_time: result.responseTime,
            last_checked: now.toISOString(),
          })
          .eq('id', monitor.id);

        if (updateError) {
          console.error(`Error updating monitor ${monitor.name}:`, updateError);
        }

        // If monitor is down, trigger alert
        if (result.status === 'down') {
          console.log(`Monitor ${monitor.name} is down, triggering alert...`);
          
          // Call the alert email function
          try {
            await supabaseClient.functions.invoke('send-alert-email', {
              body: {
                monitorId: monitor.id,
                monitorName: monitor.name,
                monitorUrl: monitor.url,
                status: result.status,
                errorMessage: result.errorMessage,
                responseTime: result.responseTime,
                statusCode: result.statusCode,
              },
            });
          } catch (alertError) {
            console.error(`Error sending alert for ${monitor.name}:`, alertError);
          }
        }

        return {
          monitorId: monitor.id,
          monitorName: monitor.name,
          result,
        };
      } catch (error) {
        console.error(`Error checking monitor ${monitor.name}:`, error);
        return null;
      }
    });

    const results = await Promise.all(checkPromises);
    const successfulChecks = results.filter(r => r !== null);

    console.log(`Completed ${successfulChecks.length} monitor checks`);

    return new Response(
      JSON.stringify({ 
        success: true,
        checked: successfulChecks.length,
        total: monitors.length,
        results: successfulChecks,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in check-monitors function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
