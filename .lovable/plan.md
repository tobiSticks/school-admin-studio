

## Plan: Make School Logo Functional Across Sidebar and User Portals

### Current State
- **Admin sidebar** (`AppSidebar.tsx`): Already reads `schoolLogo` from `SettingsContext` and displays it at the top. This works.
- **Portal sidebar** (`PortalLayout.tsx`): Always shows a hardcoded `GraduationCap` icon. Never reads the school logo.
- **Logo Manager**: Already uploads to storage, sets active logo, and writes to `SettingsContext` (`schoolLogo`). The plumbing works -- the logo just isn't consumed by portal sidebars.

### Changes

**1. `src/components/PortalLayout.tsx`** -- Display school logo in portal sidebar header (exclude ministry)

- Import `useSettings` from `SettingsContext`
- In the sidebar header section (lines 193-205), read `settings.school.schoolLogo`
- If `portalType !== "ministry"` and `schoolLogo` exists, render an `<img>` tag instead of the `GraduationCap` icon
- If no logo or ministry portal, keep the current gradient + GraduationCap fallback

This is the only file that needs modification. One conditional block in the sidebar header.

### What stays the same
- Logo Manager upload/activate flow -- already works, already updates `SettingsContext`
- Admin sidebar -- already displays the logo
- Ministry portal -- explicitly excluded, keeps generic icon

