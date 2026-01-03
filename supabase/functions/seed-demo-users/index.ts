import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Demo users configuration
const demoUsers = [
  { email: 'parent@demo.com', password: 'parent123', fullName: 'Demo Parent', portalRole: 'parent' },
  { email: 'student@demo.com', password: 'student123', fullName: 'Demo Student', portalRole: 'student' },
  { email: 'teacher@demo.com', password: 'teacher123', fullName: 'Demo Teacher', portalRole: 'teacher' },
  { email: 'librarian@demo.com', password: 'librarian123', fullName: 'Demo Librarian', portalRole: 'librarian' },
  { email: 'bursar@demo.com', password: 'bursar123', fullName: 'Demo Bursar', portalRole: 'bursar' },
  { email: 'accountant@demo.com', password: 'accountant123', fullName: 'Demo Accountant', portalRole: 'accountant' },
  { email: 'hod@demo.com', password: 'hod123456', fullName: 'Demo HOD', portalRole: 'hod' },
  { email: 'principal@demo.com', password: 'principal123', fullName: 'Demo Principal', portalRole: 'principal' },
  { email: 'admin@demo.com', password: 'admin123', fullName: 'Demo Admin', portalRole: 'admin' },
  { email: 'hr@demo.com', password: 'hr123456', fullName: 'Demo HR', portalRole: 'hr' },
  { email: 'examofficer@demo.com', password: 'examofficer123', fullName: 'Demo Exam Officer', portalRole: 'examination_officer' },
];

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Allow unauthenticated access for seeding (this is a setup function)
  try {
    // Create admin client with service role key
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

    const results: { email: string; status: string; error?: string }[] = [];

    for (const user of demoUsers) {
      try {
        // Check if user already exists
        const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
        const existingUser = existingUsers?.users?.find(u => u.email === user.email);

        let userId: string;

        if (existingUser) {
          // User exists, update password
          const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
            existingUser.id,
            { password: user.password, email_confirm: true }
          );
          
          if (updateError) {
            results.push({ email: user.email, status: 'error', error: updateError.message });
            continue;
          }
          
          userId = existingUser.id;
          results.push({ email: user.email, status: 'updated' });
        } else {
          // Create new user
          const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email: user.email,
            password: user.password,
            email_confirm: true,
            user_metadata: { full_name: user.fullName },
          });

          if (createError) {
            results.push({ email: user.email, status: 'error', error: createError.message });
            continue;
          }

          userId = newUser.user.id;
          results.push({ email: user.email, status: 'created' });
        }

        // Ensure profile exists
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .upsert({
            user_id: userId,
            email: user.email,
            full_name: user.fullName,
          }, { onConflict: 'user_id' });

        if (profileError) {
          console.error(`Profile error for ${user.email}:`, profileError);
        }

        // Assign portal role (upsert to avoid duplicates)
        const { error: roleError } = await supabaseAdmin
          .from('user_portal_roles')
          .upsert({
            user_id: userId,
            portal_role: user.portalRole,
          }, { onConflict: 'user_id,portal_role,school_id' });

        if (roleError) {
          console.error(`Role error for ${user.email}:`, roleError);
        }

      } catch (userError) {
        results.push({ 
          email: user.email, 
          status: 'error', 
          error: userError instanceof Error ? userError.message : 'Unknown error' 
        });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Demo users seeded successfully',
        results 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Seed error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
