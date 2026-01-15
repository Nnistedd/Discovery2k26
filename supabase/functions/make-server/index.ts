import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const url = new URL(req.url)
    const path = url.pathname
    const method = req.method

    // Health check
    if (path === '/make-server-0c4d9d15/health') {
      return new Response(
        JSON.stringify({ status: 'ok' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Route handler based on path and method
    let response

    if (path === '/make-server-0c4d9d15/projects' && method === 'GET') {
      const { data, error } = await supabaseClient
        .from('kv_store_0c4d9d15')
        .select('value')
        .like('key', 'project:%')
      
      response = { success: true, data: data?.map(d => d.value) || [] }
    }
    else if (path.match(/\/make-server-0c4d9d15\/projects\/[^\/]+$/) && method === 'GET') {
      const id = path.split('/').pop()
      const { data, error } = await supabaseClient
        .from('kv_store_0c4d9d15')
        .select('value')
        .eq('key', `project:${id}`)
        .single()
      
      if (error || !data) {
        response = { success: false, error: 'Project not found' }
      } else {
        response = { success: true, data: data.value }
      }
    }
    else {
      response = { success: false, error: 'Route not found' }
    }

    return new Response(
      JSON.stringify(response),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: response.success ? 200 : 404
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})
