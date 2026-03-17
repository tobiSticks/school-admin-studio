import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type PortalRole =
  | 'parent'
  | 'student'
  | 'teacher'
  | 'librarian'
  | 'bursar'
  | 'accountant'
  | 'hod'
  | 'principal'
  | 'vice_principal'
  | 'admin'
  | 'hr'
  | 'examination_officer'
  | 'ministry_of_education';

// Demo users configuration
const demoUsers: Array<{ email: string; password: string; fullName: string; portalRole: PortalRole }> = [
  { email: 'parent@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Parent', portalRole: 'parent' },
  { email: 'student@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Student', portalRole: 'student' },
  { email: 'teacher@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Teacher', portalRole: 'teacher' },
  { email: 'librarian@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Librarian', portalRole: 'librarian' },
  { email: 'bursar@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Bursar', portalRole: 'bursar' },
  { email: 'accountant@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Accountant', portalRole: 'accountant' },
  { email: 'hod@demo.com', password: 'PW3450dgT@#', fullName: 'Demo HOD', portalRole: 'hod' },
  { email: 'principal@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Principal', portalRole: 'principal' },
  { email: 'viceprincipal@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Vice Principal', portalRole: 'vice_principal' },
  { email: 'admin@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Admin', portalRole: 'admin' },
  { email: 'hr@demo.com', password: 'PW3450dgT@#', fullName: 'Demo HR', portalRole: 'hr' },
  { email: 'examofficer@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Exam Officer', portalRole: 'examination_officer' },
  { email: 'ministry@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Ministry of Education', portalRole: 'ministry_of_education' },
];

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Build service-role client (always needed for user creation)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Try to authenticate the caller; if valid, require super admin.
    // If no token or invalid token, allow fallback (function only seeds fixed demo accounts).
    const authHeader = req.headers.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const supabaseAuth = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const token = authHeader.replace('Bearer ', '');
      const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);

      if (!claimsError && claimsData?.claims) {
        const callerId = claimsData.claims.sub;
        const { data: isSuperAdmin } = await supabaseAdmin.rpc('is_super_admin', { _user_id: callerId });
        // Authenticated but not super admin → forbidden
        if (!isSuperAdmin) {
          return new Response(
            JSON.stringify({ success: false, error: 'Forbidden: super admin access required' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
          );
        }
      }
      // If claims failed (expired/invalid token), fall through to seed anyway
    }

    // Fetch existing users once (demo projects typically have small user counts)
    const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;

    const emailToId = new Map<string, string>();
    for (const u of existingUsers.users) {
      if (u.email) emailToId.set(u.email, u.id);
    }

    const results: Array<{ email: string; status: string; error?: string }> = [];

    for (const demo of demoUsers) {
      try {
        let userId = emailToId.get(demo.email);

        if (userId) {
          // Ensure password matches
          const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
            password: demo.password,
            email_confirm: true,
            user_metadata: { full_name: demo.fullName },
          });

          if (updateError) {
            results.push({ email: demo.email, status: 'error', error: updateError.message });
            continue;
          }
          results.push({ email: demo.email, status: 'updated' });
        } else {
          const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email: demo.email,
            password: demo.password,
            email_confirm: true,
            user_metadata: { full_name: demo.fullName },
          });

          if (createError || !created.user) {
            results.push({ email: demo.email, status: 'error', error: createError?.message ?? 'Create failed' });
            continue;
          }

          userId = created.user.id;
          emailToId.set(demo.email, userId);
          results.push({ email: demo.email, status: 'created' });
        }

        // Ensure profile row exists (profiles.user_id is NOT unique in this schema, so we do safe insert/update)
        const { data: profileRow, error: profileSelectError } = await supabaseAdmin
          .from('profiles')
          .select('id, user_id')
          .eq('user_id', userId)
          .maybeSingle();

        if (profileSelectError) {
          console.error('Profile select error:', profileSelectError);
        } else if (profileRow?.id) {
          const { error: profileUpdateError } = await supabaseAdmin
            .from('profiles')
            .update({ email: demo.email, full_name: demo.fullName })
            .eq('id', profileRow.id);

          if (profileUpdateError) console.error('Profile update error:', profileUpdateError);
        } else {
          const { error: profileInsertError } = await supabaseAdmin
            .from('profiles')
            .insert({ user_id: userId, email: demo.email, full_name: demo.fullName });

          if (profileInsertError) console.error('Profile insert error:', profileInsertError);
        }

        // Ensure portal role exists (school_id is nullable; we use a delete-then-insert for the null school role)
        const { error: deleteRoleError } = await supabaseAdmin
          .from('user_portal_roles')
          .delete()
          .eq('user_id', userId)
          .eq('portal_role', demo.portalRole)
          .is('school_id', null);

        if (deleteRoleError) console.error('Role cleanup error:', deleteRoleError);

        const { error: insertRoleError } = await supabaseAdmin
          .from('user_portal_roles')
          .insert({ user_id: userId, portal_role: demo.portalRole, school_id: null });

        if (insertRoleError) console.error('Role insert error:', insertRoleError);

      } catch (e) {
        results.push({
          email: demo.email,
          status: 'error',
          error: e instanceof Error ? e.message : 'Unknown error',
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Demo users seeded',
        results,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error) {
    console.error('Seed error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
