

## EasySign -- Complete Redesign Plan

### Problems Identified

1. **RLS policies are STILL restrictive** -- The previous migration dropped and recreated policies, but the database still shows `Permissive: No` on all easysign tables. The policies need to be explicitly created with `AS PERMISSIVE` keyword.

2. **Poor document scrolling** -- PDF viewer shows one page at a time. Users must click next/prev page buttons to navigate. There's no continuous scroll view to find the signing location.

3. **Signatures don't persist visually** -- After signing, the document reloads but existing signatures aren't rendered on the document canvas. Only the database records are saved; the viewer doesn't overlay previously-saved signatures when viewing a signed document.

4. **Single-page canvas approach** -- The viewer renders one canvas at a time, making it impossible to scroll through a multi-page document naturally.

### Plan

#### 1. Fix RLS Policies (Migration)
- Drop ALL existing policies on `easysign_signatures`, `easysign_saved_signatures`, and `easysign_documents`
- Recreate them explicitly using `CREATE POLICY ... AS PERMISSIVE` syntax to guarantee they are permissive

#### 2. Redesign DocumentViewer -- Continuous Scroll Layout
- Replace the single-canvas-with-pagination approach with a **continuous vertical scroll** layout
- Render ALL PDF pages as stacked canvases inside a scrollable container
- Each page gets its own positioned container so signatures can be placed on any page
- Add a page indicator that updates as the user scrolls (intersection observer)
- Keep zoom controls

#### 3. Render Existing Signatures on Document
- Pass existing `doc.signatures` into `DocumentViewer`
- When displaying the document, overlay previously-saved signatures at their stored positions
- Distinguish between existing (non-removable, slightly faded) and new (draggable, editable) signatures

#### 4. Improve Signature Placement Flow
- When user clicks "Sign", open the signature pad immediately
- After creating/selecting a signature, it appears at the center of the **visible viewport** (not the page center)
- User drags it to the correct position on any page in the continuous scroll

### Files to modify
- **New SQL migration**: Drop all policies, recreate as explicitly PERMISSIVE
- **`DocumentViewer.tsx`**: Full rewrite -- continuous scroll, render existing signatures, improved placement
- **`DocumentCard.tsx`**: Pass existing signatures to viewer
- **`useEasySign.ts`**: Minor -- ensure signatures reload after signing

