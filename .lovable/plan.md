

## Rebuild CCTV Monitoring Module

### Current State

The module is entirely **client-side mock** -- hardcoded cameras in an array, localStorage persistence, fake alerts, non-functional playback controls, non-functional PTZ controls, role selector that does nothing, and a timer `setInterval` with an empty callback. No database tables exist. Stream URLs are stored in localStorage only.

### What Changes

Migrate to a database-backed system tied to the school context (`useActiveSchool`), with proper camera management (add/edit/delete cameras), persistent alert logs, functional camera grouping/filtering, and a cleaner tabbed UI replacing the current single-page layout.

### 1. Database Migration -- 3 Tables

**`cctv_cameras`**: id, school_id, camera_name, location, group_name (e.g. "Building A", "Parking"), is_online, is_ptz, stream_url, stream_type (iframe/hls/image), status (active/inactive/maintenance), sort_order, created_at, updated_at

**`cctv_alerts`**: id, school_id, camera_id (FK), alert_type (motion/breach/offline/tamper), message, is_read, created_at

**`cctv_recordings`**: id, school_id, camera_id (FK), title, recording_url, start_time, end_time, file_size_mb, created_at

RLS: All tables use `user_belongs_to_school()` for SELECT and `is_school_admin()` for mutations. Enable realtime on `cctv_alerts`.

### 2. Data Hook: `useCCTVDB.ts`

- Fetch cameras, alerts, recordings for current school via `useActiveSchool`
- Full CRUD for cameras (add/edit/delete)
- Mark alerts as read, dismiss alerts
- Stats computation (online count, alert count, groups)
- Realtime subscription on alerts table

### 3. Redesigned UI -- 4 Tabs on Main Page

**Live View** (default): Camera grid with grid layout selector (2x2, 3x3, 4x4). Filter by group. Each camera tile shows stream (iframe embed or placeholder), status badge, alert indicator. Click to expand fullscreen. Settings gear to edit stream URL inline.

**Camera Management**: Table of all cameras. Add/edit/delete cameras. Columns: name, location, group, status, stream URL, PTZ. Bulk toggle online/offline.

**Alerts**: Scrollable alert log with filters (type, camera, date range). Mark as read. Dismiss. Realtime new alerts appear at top.

**Recordings**: List of saved recording references (URL + metadata). Add recording link. Filter by camera/date.

### 4. Enhanced Components

- **CameraFeed.tsx**: Cleaned up, remove unused states. Better offline/no-stream placeholders. Functional fullscreen dialog.
- **Dashboard.tsx**: Wire stats from DB (total cameras, online, alerts, groups).
- **ControlPanel.tsx**: Remove fake role selector. Add group filter dropdown. Keep grid layout buttons.
- **AlertsPanel.tsx**: Wire to DB alerts with realtime. Show unread count.
- **PlaybackControls.tsx**: Remove (non-functional fake playback). Replace with simple recording link viewer if a camera has recordings.
- **PTZControls.tsx**: Keep as-is (visual-only, no real PTZ backend).
- New **CameraManagement.tsx**: CRUD table for cameras.
- New **AlertsLog.tsx**: Full alerts history tab.
- New **RecordingsTab.tsx**: Recording references tab.

### 5. Cleanup

- Remove localStorage persistence
- Remove fake role selector
- Remove non-functional timer interval
- Remove PlaybackControls (fake playback bar)

### Files to Create
- Database migration SQL (3 tables + RLS + realtime)
- `src/modules/cctv-module/hooks/useCCTVDB.ts`
- `src/modules/cctv-module/components/CameraManagement.tsx`
- `src/modules/cctv-module/components/AlertsLog.tsx`
- `src/modules/cctv-module/components/RecordingsTab.tsx`

### Files to Modify
- `pages/Index.tsx` -- 4-tab layout, wire to DB hook
- `components/Dashboard.tsx` -- Wire to DB stats
- `components/ControlPanel.tsx` -- Remove role selector, add group filter
- `components/CameraFeed.tsx` -- Simplify, wire to DB
- `components/AlertsPanel.tsx` -- Wire to DB realtime alerts

### Files to Delete
- `components/PlaybackControls.tsx`

