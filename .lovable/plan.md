

## Department Management -- RLS Fix & Verification

### Current State
The Department Management module is **already fully built** with all the features you described:
- Create departments with name, description, color
- Assign HOD picked from staff profiles
- Add/remove staff members to each department
- Search, grid/list view, realtime updates

It lives at `/departments` and is in the sidebar.

### Problem Found
Looking at the database policies, **all RLS policies on `departments` and `department_members` are RESTRICTIVE** (`Permissive: No`). This is the same bug that broke EasySign -- restrictive policies without any permissive policies block all operations.

This means creating departments, assigning HODs, and adding members may all be silently failing.

### Fix Plan

#### 1. Migration: Fix RLS policies on `departments` and `department_members`
Drop all existing restrictive policies and recreate them as explicitly `AS PERMISSIVE`:

**`departments` table:**
- SELECT for school members (`user_belongs_to_school`)
- INSERT for school admins (`is_school_admin`)
- UPDATE for school admins
- DELETE for school admins
- ALL for super admins

**`department_members` table:**
- SELECT for school members
- INSERT for school admins
- UPDATE for school admins
- DELETE for school admins
- ALL for super admins

No code changes needed -- the frontend components and hooks are correctly implemented.

