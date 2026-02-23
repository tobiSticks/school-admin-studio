import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Verify the caller is authenticated and is a super admin or school admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check caller is super admin or school admin
    const { data: isSuperAdmin } = await supabaseAdmin.rpc("is_super_admin", { _user_id: caller.id });
    
    const body = await req.json();
    const { email, password, full_name, portal_role } = body;
    let school_id = body.school_id || null;

    if (!email || !password || !full_name || !portal_role) {
      return new Response(JSON.stringify({ error: "Missing required fields: email, password, full_name, portal_role" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If not super admin, auto-detect school and verify admin
    if (!isSuperAdmin) {
      // Auto-detect school_id from caller's assignments
      if (!school_id) {
        const { data: callerSchool } = await supabaseAdmin.rpc("get_user_school_id", { _user_id: caller.id });
        school_id = callerSchool;
      }
      if (!school_id) {
        return new Response(JSON.stringify({ error: "Could not determine your school. Please contact a super admin." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: isSchoolAdmin } = await supabaseAdmin.rpc("is_school_admin", { _user_id: caller.id, _school_id: school_id });
      if (!isSchoolAdmin) {
        return new Response(JSON.stringify({ error: "Only super admins or school admins can register users" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const validRoles = ["parent", "teacher", "librarian", "bursar", "accountant", "hod", "principal", "admin", "hr", "examination_officer", "vice_principal"];
    if (!validRoles.includes(portal_role)) {
      return new Response(JSON.stringify({ error: `Invalid portal role. Must be one of: ${validRoles.join(", ")}` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create the auth user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    });

    if (createError) {
      return new Response(JSON.stringify({ error: createError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = newUser.user.id;

    // Assign portal role
    const { error: roleError } = await supabaseAdmin
      .from("user_portal_roles")
      .insert({ user_id: userId, portal_role, school_id: school_id || null });

    if (roleError) {
      console.error("Role assignment error:", roleError);
    }

    // Assign to school if school_id provided
    if (school_id) {
      const { error: schoolError } = await supabaseAdmin
        .from("user_school_assignments")
        .insert({ user_id: userId, school_id, role: portal_role, is_admin: false });

      if (schoolError) {
        console.error("School assignment error:", schoolError);
      }
    }

    // Update profile with school_id
    if (school_id) {
      await supabaseAdmin
        .from("profiles")
        .update({ school_id, role: portal_role })
        .eq("user_id", userId);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      user: { id: userId, email, full_name, portal_role, school_id } 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Registration error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
