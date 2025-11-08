import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AlertEmailRequest {
  monitorId: string;
  monitorName: string;
  monitorUrl: string;
  status: string;
  errorMessage?: string;
  responseTime?: number;
  statusCode?: number;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const {
      data: { user },
    } = await supabaseClient.auth.getUser();

    if (!user) {
      throw new Error("User not authenticated");
    }

    const { monitorId, monitorName, monitorUrl, status, errorMessage, responseTime, statusCode }: AlertEmailRequest = await req.json();

    console.log(`Sending alert email for monitor ${monitorName} (${monitorId}) with status ${status}`);

    // Get user's alert channels
    const { data: alertChannels, error: channelsError } = await supabaseClient
      .from('alert_channels')
      .select('*')
      .eq('user_id', user.id)
      .eq('type', 'email')
      .eq('enabled', true);

    if (channelsError) {
      console.error('Error fetching alert channels:', channelsError);
      throw channelsError;
    }

    if (!alertChannels || alertChannels.length === 0) {
      console.log('No enabled email alert channels found for user');
      return new Response(
        JSON.stringify({ message: "No enabled email alert channels" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Send email to each configured email channel
    const emailPromises = alertChannels.map(async (channel) => {
      const email = channel.config?.email;
      if (!email) {
        console.log(`Channel ${channel.name} has no email configured`);
        return null;
      }

      const statusIcon = status === 'up' ? '✅' : status === 'down' ? '❌' : '⚠️';
      const statusColor = status === 'up' ? '#10b981' : status === 'down' ? '#ef4444' : '#f59e0b';

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: ${statusColor}; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
              .monitor-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
              .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
              .info-label { font-weight: 600; color: #6b7280; }
              .info-value { color: #111827; }
              .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 20px; }
              a { color: #2563eb; text-decoration: none; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="margin: 0;">${statusIcon} Monitor Alert</h1>
                <p style="margin: 10px 0 0 0; opacity: 0.9;">Status: ${status.toUpperCase()}</p>
              </div>
              <div class="content">
                <h2 style="margin-top: 0;">Monitor: ${monitorName}</h2>
                <div class="monitor-info">
                  <div class="info-row">
                    <span class="info-label">URL</span>
                    <span class="info-value"><a href="${monitorUrl}">${monitorUrl}</a></span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Status</span>
                    <span class="info-value" style="color: ${statusColor}; font-weight: bold;">${status.toUpperCase()}</span>
                  </div>
                  ${statusCode ? `
                  <div class="info-row">
                    <span class="info-label">Status Code</span>
                    <span class="info-value">${statusCode}</span>
                  </div>
                  ` : ''}
                  ${responseTime ? `
                  <div class="info-row">
                    <span class="info-label">Response Time</span>
                    <span class="info-value">${responseTime}ms</span>
                  </div>
                  ` : ''}
                  ${errorMessage ? `
                  <div class="info-row">
                    <span class="info-label">Error</span>
                    <span class="info-value" style="color: #dc2626;">${errorMessage}</span>
                  </div>
                  ` : ''}
                  <div class="info-row" style="border-bottom: none;">
                    <span class="info-label">Time</span>
                    <span class="info-value">${new Date().toLocaleString()}</span>
                  </div>
                </div>
                <p style="margin-top: 20px;">
                  This is an automated alert from your monitoring system. 
                  Please check your dashboard for more details.
                </p>
              </div>
              <div class="footer">
                <p>Powered by PulseWatch Monitoring</p>
              </div>
            </div>
          </body>
        </html>
      `;

      return resend.emails.send({
        from: "PulseWatch Alerts <onboarding@resend.dev>",
        to: [email],
        subject: `${statusIcon} Monitor Alert: ${monitorName} is ${status.toUpperCase()}`,
        html: htmlContent,
      });
    });

    const results = await Promise.allSettled(emailPromises);
    
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value !== null).length;
    const failedCount = results.filter(r => r.status === 'rejected').length;

    console.log(`Email alerts sent: ${successCount} successful, ${failedCount} failed`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        sent: successCount,
        failed: failedCount 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error sending alert email:", error);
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
