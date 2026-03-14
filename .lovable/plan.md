

## Fix Demo Login: Seed Function Auth Issue

### Root Cause

The `seed-demo-users` edge function requires a valid authenticated super admin JWT. But on the tenant login page, when a demo credential fails, it calls this function **without a valid session** (only the anon key). `getClaims()` fails → 401 → demo users never get created → login fails.

### Fix

Modify the `seed-demo-users` edge function to allow **unauthenticated calls** as a fallback. When no valid auth token is present, skip the super-admin check and proceed with seeding using the service role key directly. The function is already scoped to only create a fixed set of demo accounts with hardcoded emails, so there's no privilege escalation risk.

#### File: `supabase/functions/seed-demo-users/index.ts`

- After extracting the auth header, attempt `getClaims()` as before
- If it succeeds → verify super admin (existing flow)
- If it fails (no auth or invalid token) → **skip the super admin check** and proceed directly to seeding with the service role client
- This allows the tenant login page's auto-seed mechanism to work without authentication

### No Other Changes Needed

- `config.toml` already has `verify_jwt = false` ✓
- Login page auto-seed logic is correct ✓  
- Demo user passwords are already set to `PW3450dgT@#` ✓

