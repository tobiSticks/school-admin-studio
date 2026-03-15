

## Redesign Login Page: Hidden Credentials + Premium Polish

### Problem
Demo credentials (emails and passwords) are fully visible on the page. The page scrolls long due to the 12-card credential grid always showing.

### Changes

**Single file: `src/modules/tenant/pages/Login.tsx`**

1. **Hide credentials behind a collapsible panel**
   - Add `showCredentials` state (default `false`)
   - Replace the always-visible credential grid with a sleek "Demo Access" button at the bottom of the login card
   - Clicking it reveals/hides a sliding panel below the login card containing the credential cards
   - Panel uses smooth height animation (`max-height` transition + `overflow-hidden`)

2. **Mask passwords in credential cards**
   - Show `••••••••••` instead of the actual password text
   - Only reveal on hover or when a "show" eye icon is clicked per card
   - Copy button still works (copies actual password)

3. **Premium visual upgrades**
   - Add subtle entrance animation (fade-in + slide-up) on the login card using CSS keyframes
   - Add a frosted-glass divider between the login form and the demo access button
   - Credential grid: reduce to 3 columns max on the collapsible panel, cards slightly larger with better spacing
   - Add a shimmer/gradient animation on the "Demo Access" toggle button to draw attention
   - Refine the "Setup Demo Users" button placement -- move inside the collapsible panel header
   - Add a subtle border glow pulse on the main login card

4. **Layout cleanup**
   - Center everything vertically (remove `justify-start`, use `justify-center`)
   - The page fits in viewport without scrolling when credentials are hidden
   - When credentials are open, smooth scroll into view

