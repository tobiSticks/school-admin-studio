

## Plan: Fix Sidebar Logout Button

### Problem
The `AlertDialogAction`'s `onClick` is an async function that awaits `logout()` then calls `navigate()`. However, `AlertDialogAction` immediately closes and unmounts the dialog on click, which can interrupt the async chain. Additionally, if `logout()` throws a network error (which the console logs suggest is happening), there is no try/catch, so `navigate()` never fires.

### Fix (`src/components/AppSidebar.tsx`)

Replace the inline `onClick` on `AlertDialogAction` with a handler that:
1. Wraps `logout()` in a try/catch (so network errors don't block navigation)
2. Always navigates to `/auth` (the new unified auth page) regardless of whether signOut succeeds or fails
3. Uses `window.location.href = '/auth'` instead of `navigate()` to force a full page reload, which clears any stale auth state and avoids issues with component unmounting

```typescript
onClick={() => {
  logout().catch(() => {});
  window.location.href = '/auth';
}}
```

This is a single-line change in the existing `AlertDialogAction` onClick handler (line 350-353).

