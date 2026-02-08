

# Multi-Schools Management Module

## Overview
Build an advanced module that allows a School Admin to manage multiple school branches from a single dashboard. The admin can switch between schools they are assigned to, viewing each school's data (students, staff, finances, etc.) in context.

## Current State
- The `user_school_assignments` table already supports assigning users to schools with roles and admin flags
- Currently, the tenant auth context (`TenantAuthContext`) fetches only a **single** school assignment using `.maybeSingle()`
- The entire admin dashboard has no concept of "active school" -- it does not filter data by school

## What Will Be Built

### 1. Database Changes
- No new tables needed -- `user_school_assignments` already supports multiple school assignments per user
- Add a database function `get_user_schools` that returns all schools a user is assigned to (with their role/admin status)

### 2. School Context Provider
A new `ActiveSchoolContext` that:
- Fetches all schools the logged-in admin is assigned to
- Stores the currently active/selected school
- Provides a `switchSchool(schoolId)` function
- Persists the last selected school in localStorage

### 3. School Switcher Component
A dropdown component in the dashboard header (`DashboardLayout.tsx`) that:
- Shows the current active school name and logo
- Lists all other schools the admin manages
- Allows one-click switching between branches
- Shows school status badges (active, trial, suspended)
- Includes a search filter when there are many schools

### 4. Updated Tenant Auth Context
Modify `TenantAuthContext` to fetch **all** school assignments instead of just one, feeding the new `ActiveSchoolContext`.

### 5. Dashboard Integration
- The main dashboard (`Index` page) will show stats for the active school
- A "My Schools" overview card showing all managed branches at a glance
- Navigation between schools updates all data views contextually

## Technical Details

### New Files
| File | Purpose |
|------|---------|
| `src/contexts/ActiveSchoolContext.tsx` | Context for managing active school selection |
| `src/components/layout/SchoolSwitcher.tsx` | Dropdown UI for switching between schools |
| `src/components/schools/MySchoolsOverview.tsx` | Dashboard card showing all managed branches |

### Modified Files
| File | Change |
|------|--------|
| `src/modules/tenant/contexts/TenantAuthContext.tsx` | Fetch all assignments instead of single |
| `src/components/layout/DashboardLayout.tsx` | Add SchoolSwitcher to header |
| `src/App.tsx` | Wrap routes with `ActiveSchoolProvider` |

### Database Migration
```sql
-- Function to get all schools for a user with assignment details
CREATE OR REPLACE FUNCTION get_user_schools(_user_id uuid)
RETURNS TABLE (
  school_id uuid,
  school_name text,
  school_slug text,
  school_logo text,
  subscription_status subscription_status,
  role text,
  is_admin boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    s.id, s.name, s.slug, s.logo_url, s.subscription_status,
    usa.role, usa.is_admin
  FROM user_school_assignments usa
  JOIN schools s ON s.id = usa.school_id
  WHERE usa.user_id = _user_id
  ORDER BY s.name;
$$;
```

### ActiveSchoolContext Design
```text
+---------------------------+
|   ActiveSchoolProvider     |
|                            |
|  schools: SchoolInfo[]     |
|  activeSchool: SchoolInfo  |
|  switchSchool(id)          |
|  isMultiSchool: boolean    |
+---------------------------+
         |
   Wraps DashboardLayout
         |
   +-----+------+
   |             |
SchoolSwitcher  Dashboard Pages
(header)        (use activeSchool.id
                 to filter queries)
```

### School Switcher UI Flow
- Located in the dashboard header, left of the search bar
- Shows current school name with a chevron dropdown
- Dropdown lists all schools with status indicators
- Selecting a school updates context and refreshes data
- Smooth transition with loading state during switch

## Implementation Order
1. Database migration (create `get_user_schools` function)
2. `ActiveSchoolContext` provider
3. `SchoolSwitcher` component
4. Update `TenantAuthContext` for multi-school support
5. Integrate into `DashboardLayout` header
6. Add `MySchoolsOverview` card to main dashboard
7. Wrap App routes with the provider

