

## EasySign -- Fix RLS Policies and Signing Flow

### Root Cause
All RLS policies on `easysign_saved_signatures` and `easysign_signatures` are created as **RESTRICTIVE** (`Permissive: No`). In PostgreSQL, restrictive policies only **narrow down** access already granted by permissive policies. If there are zero permissive policies on a table, then even with restrictive policies defined, **no operations are allowed at all**.

This means:
- Users cannot save signatures (INSERT blocked)
- Users cannot view saved signatures (SELECT blocked)  
- Users cannot insert new signatures when signing (INSERT blocked)
- Users cannot view existing signatures on documents (SELECT blocked)

The `easysign_documents` table has the same issue but seems to work because it has more policies — need to verify.

### Fix Plan

#### 1. Drop and recreate RLS policies as PERMISSIVE
Create a migration that:
- Drops all existing RESTRICTIVE policies on `easysign_saved_signatures`
- Recreates them as PERMISSIVE (the default)
- Drops the RESTRICTIVE policies on `easysign_signatures` 
- Recreates them as PERMISSIVE

#### 2. Tables affected
- **`easysign_saved_signatures`**: 3 policies (SELECT, INSERT, DELETE) — all need to be permissive
- **`easysign_signatures`**: 3 policies (SELECT for school members, INSERT for authenticated, ALL for super admins) — all need to be permissive

#### 3. No code changes needed
The component code (DocumentViewer, SignaturePad, useEasySign) is correctly structured. The signing flow works: draw/upload → place on canvas → drag to position → confirm. The only blocker is the database denying all operations.

### Files to modify
- **New SQL migration**: Drop and recreate all RLS policies on both tables as PERMISSIVE

