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

async function seedSingleUser(
  supabaseAdmin: ReturnType<typeof createClient>,
  demo: (typeof demoUsers)[number],
) {
  let userId: string | undefined;

  // Check if user exists
  const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
  const existing = existingUsers?.users?.find((u) => u.email === demo.email);

  if (existing) {
    userId = existing.id;
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: demo.password,
      email_confirm: true,
      user_metadata: { full_name: demo.fullName },
    });
  } else {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: demo.email,
      password: demo.password,
      email_confirm: true,
      user_metadata: { full_name: demo.fullName },
    });
    if (error || !created.user) throw error ?? new Error('Create failed');
    userId = created.user.id;
  }

  // Profile
  const { data: profileRow } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (profileRow?.id) {
    await supabaseAdmin.from('profiles').update({ email: demo.email, full_name: demo.fullName }).eq('id', profileRow.id);
  } else {
    await supabaseAdmin.from('profiles').insert({ user_id: userId, email: demo.email, full_name: demo.fullName });
  }

  // Portal role
  await supabaseAdmin.from('user_portal_roles').delete().eq('user_id', userId).eq('portal_role', demo.portalRole).is('school_id', null);
  await supabaseAdmin.from('user_portal_roles').insert({ user_id: userId, portal_role: demo.portalRole, school_id: null });

  return { email: demo.email, status: existing ? 'updated' : 'created' };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    // Parse body for optional single-target repair
    let targetEmail: string | null = null;
    try {
      const body = await req.json();
      if (body?.email && typeof body.email === 'string') {
        targetEmail = body.email.toLowerCase().trim();
      }
    } catch {
      // No body or invalid JSON — treat as bulk seed
    }

    // Single-target repair: allow unauthenticated
    if (targetEmail) {
      const demo = demoUsers.find((d) => d.email === targetEmail);
      if (!demo) {
        return new Response(
          JSON.stringify({ success: false, error: 'Not a recognised demo email' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 },
        );
      }
      const result = await seedSingleUser(supabaseAdmin, demo);
      return new Response(
        JSON.stringify({ success: true, message: 'Demo user repaired', results: [result] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 },
      );
    }

    // Bulk seed: check auth (super admin or first-run fallback)
    const authHeader = req.headers.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const supabaseAuth = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } },
      );
      const token = authHeader.replace('Bearer ', '');
      const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
      if (!claimsError && claimsData?.claims) {
        const callerId = claimsData.claims.sub;
        const { data: isSuperAdmin } = await supabaseAdmin.rpc('is_super_admin', { _user_id: callerId });
        if (!isSuperAdmin) {
          return new Response(
            JSON.stringify({ success: false, error: 'Forbidden: super admin access required' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 },
          );
        }
      }
    }

    // Seed all demo users
    const results: Array<{ email: string; status: string; error?: string }> = [];
    for (const demo of demoUsers) {
      try {
        const r = await seedSingleUser(supabaseAdmin, demo);
        results.push(r);
      } catch (e) {
        results.push({ email: demo.email, status: 'error', error: e instanceof Error ? e.message : 'Unknown error' });
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Demo users seeded', results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 },
    );
  } catch (error) {
    console.error('Seed error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 },
    );
  }
});
