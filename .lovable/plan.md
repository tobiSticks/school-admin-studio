

## Fix: Move Ministry of Education First + Close Credentials on Click

### Changes (single file: `src/modules/tenant/pages/Login.tsx`)

1. **Move Ministry of Education to first position** in the `portalCredentials` array (line 22-36) -- move the Ministry entry from last to first.

2. **Close credentials panel and scroll up on credential click** -- update `fillCredentials` function (lines 118-123) to:
   - Set `showCredentials` to `false` (collapse the panel)
   - Scroll to top smoothly so the login form is visible
   - The form will already be filled with the selected credentials, ready to sign in

