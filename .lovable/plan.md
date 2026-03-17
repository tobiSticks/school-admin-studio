

## Plan: Ministry of Education Portal + Supervision Module

### Two deliverables:

---

### 1. Add "Ministry of Education" Login Credential + Portal Role

**Database migration:**
- Add `ministry_of_education` to the `portal_role` enum
- No new tables needed -- uses existing `user_portal_roles`

**Seed function (`supabase/functions/seed-demo-users/index.ts`):**
- Add `{ email: 'ministry@demo.com', password: 'PW3450dgT@#', fullName: 'Demo Ministry of Education', portalRole: 'ministry_of_education' }` to the `demoUsers` array and `PortalRole` type

**Login page (`src/modules/tenant/pages/Login.tsx`):**
- Add `{ portal: 'Ministry of Education', email: 'ministry@demo.com', password: 'PW3450dgT@#', icon: '🏛️' }` to `portalCredentials`

---

### 2. Build Ministry of Education Supervision Portal

A read-only oversight dashboard that aggregates data across all schools. The Ministry user sees high-level analytics and segmentation -- they don't manage schools, they supervise them.

**New files to create:**

- `src/modules/user-portals/ministry-portal/pages/Index.tsx` -- Main portal page with tabs
- `src/modules/user-portals/ministry-portal/pages/MinistryPortalWithSidebar.tsx` -- Wrapper with PortalLayout
- `src/modules/user-portals/ministry-portal/contexts/MinistryPortalContext.tsx` -- Context with mock data
- `src/modules/user-portals/ministry-portal/types/index.ts` -- TypeScript types
- `src/modules/user-portals/ministry-portal/data/mockData.ts` -- Mock analytics data

**Portal tabs (8 tabs):**

| Tab | Content |
|-----|---------|
| **Overview** | KPI cards (total schools, students, staff, pass rate). Regional distribution chart. School health scores. |
| **Schools** | Searchable/filterable table of all schools with key metrics (enrollment, staff count, pass rate, subscription status). Click to see school detail card. |
| **Academics** | Aggregate academic performance across schools. Subject-wise pass rates. Top/bottom performing schools. Term-over-term trends. |
| **Finance** | Revenue overview across schools. Fee collection rates. Budget utilization. Schools with financial flags (over-budget, low collection). |
| **Staff** | Total staff count by role across schools. Teacher-to-student ratios. Staff qualification distribution. |
| **Compliance** | School accreditation status. Policy compliance checklist. Inspection schedules. Flagged schools. |
| **Reports** | Pre-built report cards: enrollment trends, performance benchmarks, regional comparisons. Export-ready summaries. |
| **Messages** | `<PortalChatTab />` for communication with school admins/principals. |

**UI approach:** Premium data-dense dashboard using existing Card, Table, Badge components. Use color-coded status indicators. All data is mock for now (same pattern as other portals).

**Files to modify:**

- `src/components/PortalLayout.tsx` -- Add `"ministry"` portal type with nav items (overview, schools, academics, finance, staff, compliance, reports, messages)
- `src/components/AppSidebar.tsx` -- Add "Ministry of Education" to User Portals dropdown
- `src/App.tsx` -- Add route `/admin/ministry-portal` with `PortalProtectedRoute` requiring `ministry_of_education` role, import MinistryPortalWithSidebar + context provider
- `supabase/functions/seed-demo-users/index.ts` -- Add ministry demo user

### Summary of all files:

**Create:**
- Migration SQL (add enum value)
- `src/modules/user-portals/ministry-portal/pages/Index.tsx`
- `src/modules/user-portals/ministry-portal/pages/MinistryPortalWithSidebar.tsx`
- `src/modules/user-portals/ministry-portal/contexts/MinistryPortalContext.tsx`
- `src/modules/user-portals/ministry-portal/types/index.ts`
- `src/modules/user-portals/ministry-portal/data/mockData.ts`

**Modify:**
- `src/modules/tenant/pages/Login.tsx` -- Add credential card
- `supabase/functions/seed-demo-users/index.ts` -- Add demo user
- `src/components/PortalLayout.tsx` -- Add ministry portal type + nav
- `src/components/AppSidebar.tsx` -- Add sidebar link
- `src/App.tsx` -- Add route

