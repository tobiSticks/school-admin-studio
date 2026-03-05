import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the caller is an admin
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user: caller }, error: callerError } = await callerClient.auth.getUser();
    if (callerError || !caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if caller is super_admin or school_admin
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: isSuperAdmin } = await adminClient.rpc("is_super_admin", { _user_id: caller.id });

    if (!isSuperAdmin) {
      // Check if school admin
      const { data: assignments } = await adminClient
        .from("user_school_assignments")
        .select("school_id, is_admin")
        .eq("user_id", caller.id)
        .eq("is_admin", true)
        .limit(1);

      if (!assignments || assignments.length === 0) {
        return new Response(JSON.stringify({ error: "Insufficient permissions. Only administrators can manage passwords." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const { action, target_user_id, new_password } = await req.json();

    // Get caller's school_id for logging
    const { data: callerSchoolId } = await adminClient.rpc("get_user_school_id", { _user_id: caller.id });

    if (!action || !target_user_id) {
      return new Response(JSON.stringify({ error: "Missing required fields: action, target_user_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If not super admin, verify target user belongs to same school
    if (!isSuperAdmin) {
      const { data: sharesSchool } = await adminClient.rpc("user_shares_school_with", {
        _user_id: caller.id,
        _target_user_id: target_user_id,
      });

      if (!sharesSchool) {
        return new Response(JSON.stringify({ error: "Target user is not in your school" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (action === "set_password") {
      if (!new_password || new_password.length < 8) {
        return new Response(JSON.stringify({ error: "Password must be at least 8 characters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: updateError } = await adminClient.auth.admin.updateUserById(target_user_id, {
        password: new_password,
      });

      if (updateError) {
        return new Response(JSON.stringify({ error: updateError.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Log password change
      await adminClient.from("password_change_logs").insert({
        target_user_id, changed_by: caller.id, change_type: "manual_set", school_id: callerSchoolId,
      });

      return new Response(JSON.stringify({ success: true, message: "Password updated successfully" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "generate_temp_password") {
      // Generate a temporary password
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
      let tempPassword = "";
      for (let i = 0; i < 12; i++) {
        tempPassword += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      const { error: updateError } = await adminClient.auth.admin.updateUserById(target_user_id, {
        password: tempPassword,
      });

      if (updateError) {
        return new Response(JSON.stringify({ error: updateError.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Log password change
      await adminClient.from("password_change_logs").insert({
        target_user_id, changed_by: caller.id, change_type: "temp_generated", school_id: callerSchoolId,
      });

      return new Response(JSON.stringify({ success: true, message: "Temporary password generated", temp_password: tempPassword }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action. Use 'set_password' or 'generate_temp_password'" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
