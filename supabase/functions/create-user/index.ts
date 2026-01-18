import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        const {
            data: { user },
        } = await supabaseClient.auth.getUser()

        if (!user) {
            throw new Error('Unauthorized')
        }

        // Check if user is admin
        const { data: profile } = await supabaseClient
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (profile?.role !== 'admin') {
            throw new Error('Unauthorized: Admin access required')
        }

        const { email, password, name, membership_start } = await req.json()

        // Create the user using service role key
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { name, role: 'member' }
        })

        if (createError) throw createError

        // The trigger in the database will handle creating the member record
        // but we can optionally update it here if needed with the specific start date
        if (membership_start && newUser.user) {
            // Give the trigger a moment or update directly
            // We'll update the members table to set the correct start date
            // Note: The trigger creates it with current_date, we might want to override

            // Wait a brief moment for trigger? Or just upsert.
            // Better to just upsert.
            const { error: memberError } = await supabaseAdmin
                .from('members')
                .update({ membership_start: membership_start })
                .eq('user_id', newUser.user.id)

            if (memberError) console.error('Error updating member start date:', memberError)
        }

        return new Response(
            JSON.stringify(newUser),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            }
        )
    }
})
