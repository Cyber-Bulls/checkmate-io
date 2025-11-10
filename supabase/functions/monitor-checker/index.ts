import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface Monitor {
  id: string
  user_id: string
  name: string
  url: string
  type: string
  status: string
  interval: number
  method: string
  expected_status: string
  timeout: number
  headers?: any
  body?: string
  keyword?: string
  ssl_check: boolean
  ssl_expiry_days: number
  last_checked?: string
}

interface CheckResult {
  status: 'up' | 'down'
  status_code?: number
  response_time?: number
  error_message?: string
  ssl_valid?: boolean
  ssl_expiry_date?: string
}

async function performMonitorCheck(monitor: Monitor): Promise<CheckResult> {
  const startTime = Date.now()
  
  try {
    // Build request options
    const requestInit: RequestInit = {
      method: monitor.method || 'GET',
      headers: {},
      signal: AbortSignal.timeout(monitor.timeout * 1000),
    }

    // Add custom headers
    if (monitor.headers && Array.isArray(monitor.headers)) {
      monitor.headers.forEach((header: any) => {
        if (header.key && header.value) {
          (requestInit.headers as any)[header.key] = header.value
        }
      })
    }

    // Add body for POST/PUT/PATCH
    if (monitor.body && ['POST', 'PUT', 'PATCH'].includes(monitor.method)) {
      requestInit.body = monitor.body
    }

    // Perform the request
    const response = await fetch(monitor.url, requestInit)
    const responseTime = Date.now() - startTime

    // Check expected status code
    const expectedStatuses = monitor.expected_status.split(',').map(s => parseInt(s.trim()))
    const statusMatches = expectedStatuses.includes(response.status)

    // Check keyword if specified
    let keywordMatches = true
    if (monitor.keyword) {
      const responseText = await response.text()
      keywordMatches = responseText.includes(monitor.keyword)
    }

    // SSL check (basic - just check if HTTPS worked)
    let sslValid = true
    if (monitor.ssl_check && monitor.url.startsWith('https://')) {
      sslValid = response.ok
    }

    const status: 'up' | 'down' = (statusMatches && keywordMatches && sslValid) ? 'up' : 'down'

    return {
      status,
      status_code: response.status,
      response_time: responseTime,
      ssl_valid: sslValid,
    }
  } catch (error: any) {
    const responseTime = Date.now() - startTime
    return {
      status: 'down',
      response_time: responseTime,
      error_message: error.message || 'Unknown error',
    }
  }
}

function shouldCheckMonitor(monitor: Monitor): boolean {
  if (monitor.status === 'paused') {
    return false
  }

  if (!monitor.last_checked) {
    return true
  }

  const lastChecked = new Date(monitor.last_checked).getTime()
  const now = Date.now()
  const intervalMs = monitor.interval * 1000

  return (now - lastChecked) >= intervalMs
}

async function calculateUptime(supabase: any, monitorId: string): Promise<number> {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  
  const { data: checks } = await supabase
    .from('monitor_checks')
    .select('status')
    .eq('monitor_id', monitorId)
    .gte('timestamp', oneDayAgo)

  if (!checks || checks.length === 0) return 100

  const upChecks = checks.filter((c: any) => c.status === 'up').length
  return (upChecks / checks.length) * 100
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Create Supabase client with service role key for full access
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    console.log('Fetching monitors to check...')

    // Fetch all active monitors
    const { data: monitors, error: fetchError } = await supabase
      .from('monitors')
      .select('*')
      .neq('status', 'paused')

    if (fetchError) {
      console.error('Error fetching monitors:', fetchError)
      throw fetchError
    }

    console.log(`Found ${monitors?.length || 0} active monitors`)

    if (!monitors || monitors.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No monitors to check' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Filter monitors that need checking based on interval
    const monitorsToCheck = monitors.filter(shouldCheckMonitor)
    console.log(`Checking ${monitorsToCheck.length} monitors...`)

    const results = []

    // Check each monitor
    for (const monitor of monitorsToCheck) {
      console.log(`Checking monitor: ${monitor.name} (${monitor.url})`)
      
      const result = await performMonitorCheck(monitor)
      
      // Store check result
      const { error: insertError } = await supabase
        .from('monitor_checks')
        .insert({
          monitor_id: monitor.id,
          status: result.status,
          status_code: result.status_code,
          response_time: result.response_time,
          error_message: result.error_message,
          ssl_valid: result.ssl_valid,
          ssl_expiry_date: result.ssl_expiry_date,
        })

      if (insertError) {
        console.error(`Error storing check result for ${monitor.name}:`, insertError)
      }

      // Calculate uptime
      const uptime = await calculateUptime(supabase, monitor.id)

      // Update monitor status and last_checked
      const { error: updateError } = await supabase
        .from('monitors')
        .update({
          status: result.status,
          response_time: result.response_time,
          uptime: uptime,
          last_checked: new Date().toISOString(),
        })
        .eq('id', monitor.id)

      if (updateError) {
        console.error(`Error updating monitor ${monitor.name}:`, updateError)
      }

      // Handle incidents
      if (result.status === 'down' && monitor.status === 'up') {
        // Monitor went down - create incident
        console.log(`Monitor ${monitor.name} went DOWN - creating incident`)
        await supabase.from('incidents').insert({
          monitor_id: monitor.id,
          status: 'ongoing',
          severity: 'high',
          description: result.error_message || 'Monitor is down',
          start_time: new Date().toISOString(),
        })

        // TODO: Trigger alerts here (Phase 3)
      } else if (result.status === 'up' && monitor.status === 'down') {
        // Monitor came back up - resolve incident
        console.log(`Monitor ${monitor.name} came UP - resolving incident`)
        const { data: openIncidents } = await supabase
          .from('incidents')
          .select('id')
          .eq('monitor_id', monitor.id)
          .eq('status', 'ongoing')

        if (openIncidents && openIncidents.length > 0) {
          for (const incident of openIncidents) {
            await supabase
              .from('incidents')
              .update({
                status: 'resolved',
                end_time: new Date().toISOString(),
              })
              .eq('id', incident.id)
          }
        }
      }

      results.push({
        monitor_id: monitor.id,
        monitor_name: monitor.name,
        status: result.status,
        response_time: result.response_time,
      })
    }

    console.log('Monitor checks completed:', results)

    return new Response(
      JSON.stringify({
        success: true,
        checked: monitorsToCheck.length,
        results,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error: any) {
    console.error('Error in monitor-checker:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
