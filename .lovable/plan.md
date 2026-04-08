

## Plan: Enhance Existing Auth System with Unified `/auth` Page, Inactivity Timeout, and Role Switcher

### Summary
Upgrade the current authentication system (13 portal roles, `UserPortalAuthContext`, `PortalLoginPage`) with a new unified `/auth` page featuring a glassmorphism UI, a `useAuth` singleton hook, inactivity timeout, role switcher, role config map, and improved seed-demo-users function. No new database tables or role changes needed.

---

### What Already Exists (No Changes)
- `profiles` table with trigger (auto-create on signup)
- `user_portal_roles` table with `portal_role` enum (13 roles)
- `has_portal_role()`, `get_user_portal_roles()` security definer functions
- `PortalProtectedRoute` component
- `seed-demo-users` edge function

---

### Changes

**1. New File: `src/hooks/useAuth.ts` -- Singleton Auth Hook**
- Global state object (NOT React Context) with a `Set<listener>` for reactivity
- On auth state change: fetch profile + roles in parallel from database
- `switchRole()` persists active role to `localStorage('activePortalRole')`
- Exports: `user`, `session`, `profile`, `role` (active), `allRoles`, `isLoading`, `isAuthenticated`, `signIn`, `signUp`, `signOut`, `switchRole`
- Uses `useSyncExternalStore` for React integration
- Wraps existing `supabase.auth` calls; reads from `profiles` and `get_user_portal_roles` RPC

**2. New File: `src/config/roleConfig.ts` -- Role Configuration Map**
- Maps each of the 13 `PortalRole` values to: `label`, `defaultRoute`, `icon` (lucide), `color` (Tailwind), `permissions[]`
- Export helpers: `getRoleLabel()`, `getRoleDefaultRoute()`, `getRoleConfig()`
- Export `PORTAL_ROLES` array (ordered list for demo credentials grid)
- Consolidates the scattered `portalConfig` and `portalPaths` from `PortalLoginPage.tsx`

**3. New File: `src/pages/Auth.tsx` -- Unified Auth Page at `/auth`**
- Dark gradient background (slate-900 to blue-900) with animated floating shapes (CSS keyframes)
- Glassmorphism card (`bg-white/5 backdrop-blur-xl`) centered on screen
- Toggle between Sign In / Sign Up with smooth transitions
- Zod-validated email + password fields, loading states, sonner toasts
- Collapsible "Demo Credentials" section showing all 13 roles in a responsive grid (3 cols desktop, 2 tablet, 1 mobile)
- Each credential card: role icon, role label, email, copy button, and "Sign in" button
- Clicking "Sign in" auto-fills email + password and submits login
- Demo password: `PW3450dgT@#` (matches existing seed function)
- On failed demo login, calls `seed-demo-users` edge function for single-target repair, then retries
- Post-login: reads active role from `localStorage` or first role, redirects to `getRoleDefaultRoute(role)`

**4. New File: `src/components/ProtectedRoute.tsx` -- Auth Guard with Inactivity Timeout**
- Wraps authenticated routes; shows spinner while loading; redirects to `/auth` if unauthenticated
- 10-minute inactivity timeout monitoring `mousedown`, `mousemove`, `keydown`, `scroll`, `touchstart`
- On timeout: call `signOut()`, show toast "Session expired due to inactivity", redirect to `/auth`

**5. New File: `src/components/RoleSwitcher.tsx` -- Portal Role Switcher Dropdown**
- Dropdown in portal header for multi-role users
- Shows role icon + label for each role
- On switch: calls `switchRole()`, navigates to that role's `defaultRoute`
- Only visible when user has 2+ roles

**6. Update: `src/App.tsx` -- Add `/auth` Route**
- Import `Auth` page and add `<Route path="/auth" element={<Auth />} />`
- Keep all existing portal routes and `PortalLoginPage` routes unchanged (backward compatible)

**7. Update: `supabase/functions/seed-demo-users/index.ts` -- Single-Target Repair**
- Accept optional `{ email: string }` in request body
- If `email` is provided: only seed/repair that one demo user (allow unauthenticated)
- If no email (bulk): keep existing behavior (require super_admin or first-run fallback)
- No schema changes needed

---

### Technical Details

- The singleton `useAuth` hook uses `useSyncExternalStore` to subscribe to a module-level store, avoiding Context Provider wrapping while staying React-concurrent-safe
- The existing `UserPortalAuthProvider` and `useUserPortalAuth` remain untouched for backward compatibility; the new `useAuth` hook is an independent parallel system that reads from the same database tables
- The inactivity timeout uses a single `setTimeout` that resets on any user interaction event, with cleanup on unmount
- No database migrations required -- all tables, enums, functions, and RLS policies already exist

