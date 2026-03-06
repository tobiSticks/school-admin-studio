

## EasySign Module -- Major Upgrade Plan

### Current State
The module has basic functionality: upload PDF/Word docs, click-to-place signature on PDFs, and a draw-on-canvas signature pad. However, it has significant limitations:

1. **Signatures are click-to-place only** -- you click a spot, then draw. No drag-and-drop repositioning after placement.
2. **No signature upload** -- can only draw. No option to upload a saved signature image.
3. **Placed signatures cannot be moved or resized** -- once placed, they're static overlays with `pointer-events-none`.
4. **Signature position is not persisted** -- x/y coordinates are stored in component state only, not in the database (only the base64 data is saved).
5. **Word docs use Google Docs iframe** -- no signing capability on the actual document surface.
6. **No saved/reusable signatures** -- users must redraw every time.
7. **No multiple signatures per session** -- placing one signature immediately saves and exits sign mode.

### Plan

#### 1. Signature Upload Support
- Update `SignaturePad` to add an "Upload Signature" tab alongside "Draw Signature"
- Accept PNG/JPG image uploads, crop to transparent background
- Both methods produce the same base64 dataUrl output

#### 2. Drag-and-Drop Signature Placement on PDFs
- Replace the current click-to-place + static overlay approach in `DocumentViewer`
- After drawing/uploading a signature, show it as a **draggable, resizable overlay** on the document canvas
- Use mouse/touch drag events (no external library needed) to let users position the signature anywhere
- Add resize handles (corner drag) so users can scale the signature
- Show a "Confirm Placement" button that finalizes the position
- Allow placing **multiple signatures** on different pages before confirming

#### 3. Save Signature Position to Database
- Add `position_x`, `position_y`, `position_page`, `width`, `height` columns to `easysign_signatures` table via migration
- Update `useEasySign.ts` `signDocument` to accept and save position data
- Update types to include position fields

#### 4. Saved/Reusable Signatures
- Create `easysign_saved_signatures` table (user_id, signature_data, label, created_at)
- In the signature pad dialog, show previously saved signatures as quick-select options
- Add "Save for future use" checkbox when drawing/uploading a new signature

#### 5. Improve Word Document Signing
- For Word docs, overlay a transparent signing layer on top of the iframe
- When in sign mode, show the draggable signature overlay on top of the document viewer
- Position is relative to the viewport (since we can't access iframe content)

#### 6. Undo/Remove Placed Signatures
- Before confirming, allow users to click a placed signature to select it, then delete or reposition
- Add a small "X" button on hover over each placed signature

### Files to modify
- **Migration SQL**: Add position columns to `easysign_signatures`, create `easysign_saved_signatures` table
- **`SignaturePad.tsx`**: Add upload tab, save-for-reuse checkbox
- **`DocumentViewer.tsx`**: Replace click-to-place with drag-and-drop system, add resize handles, multi-signature support, confirm button, undo/delete
- **`useEasySign.ts`**: Update `signDocument` to accept position data, add saved signatures CRUD
- **`types.ts`**: Add position fields to `EasySignSignature`, add `SavedSignature` type

### No changes to sidebar needed -- EasySign is already correctly positioned in the sidebar navigation.

