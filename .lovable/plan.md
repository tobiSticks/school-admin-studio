

## Rebuild Alumni Module for Nigerian Schools

### Current State

The entire module is **mock-data only** -- hardcoded alumni, class sets, events, donations, and announcements in `alumni-mock.ts`, stored in React state. No database persistence, no school context, no Events tab (events exist in context but have no UI tab), no Excel export, no Nigerian-school-specific features like "Old Students Association" (OSA) tracking or reunion management.

### What Changes

Migrate to database-backed system tied to `useActiveSchool`, add missing features critical for Nigerian school alumni management, and enhance existing tabs.

### 1. Database Migration -- 7 Tables

**`alumni_members`**: id, school_id, name, email, phone, year_of_graduation, class_set, gender, status (active/inactive/archived), occupation, company, location_state, location_city, photo_url, bio, date_added, created_at, updated_at

**`alumni_class_sets`**: id, school_id, name, year, motto, class_rep_name, class_rep_phone, member_count, created_at, updated_at

**`alumni_events`**: id, school_id, title, description, event_type (reunion/meeting/fundraiser/mentorship/social), date, end_date, location, organizer, budget, status (upcoming/ongoing/completed/cancelled), attendee_count, created_at, updated_at

**`alumni_event_attendees`**: id, school_id, event_id (FK), alumni_id (FK), rsvp_status (attending/maybe/declined), checked_in, created_at

**`alumni_donations`**: id, school_id, project_name, description, target_amount, current_amount, deadline, status (active/completed/cancelled), category (infrastructure/scholarship/equipment/welfare), created_at, updated_at

**`alumni_pledges`**: id, school_id, donation_id (FK), alumni_id, alumni_name, amount, payment_status (pledged/paid/partial), payment_reference, date, created_at

**`alumni_announcements`**: id, school_id, title, content, author, date, recipients (all/alumni/staff/class_set), target_class_set, priority (normal/important/urgent), created_at

RLS: All tables use `user_belongs_to_school()` for SELECT and `is_school_admin()` for mutations.

### 2. Database Hook: `useAlumniDB.ts`

- Fetch all alumni data for current school via `useActiveSchool`
- Full CRUD for all entities
- Statistics computation from DB
- Excel export helpers

### 3. Redesigned UI -- 8 Tabs

**Dashboard**: Stats cards + recent activity + graduation year distribution chart (recharts) + donation progress overview

**Alumni Records**: Current list with added fields (company, location/state, city). Bulk import via Excel. Export to Excel.

**Class Sets**: Enhanced with motto, class rep info, member count auto-computed. Link alumni to class sets.

**Events**: New tab (currently missing from UI). Event types relevant to Nigerian schools: Reunion, AGM, Fundraiser, Mentorship, Social. RSVP tracking. Attendance check-in.

**Donations**: Enhanced with categories (Infrastructure, Scholarship, Equipment, Welfare). Payment status tracking (pledged vs paid). Payment reference field for bank transfer verification.

**Announcements**: Enhanced with priority levels (normal/important/urgent). Target specific class sets. Better visual hierarchy.

**Reports**: New tab. Alumni by graduation year chart, donation analytics, event attendance trends, alumni by state/occupation breakdown. Excel export for all reports.

**Staff Delegation**: Wire to DB. Keep permission system.

### 4. Nigerian-School Enhancements

- **State of residence** field on alumni (using existing Nigerian states data from `nigerian-lgas.ts`)
- **Payment reference** on pledges for bank transfer verification (common in Nigeria)
- **Class rep** tracking on class sets (every set has a coordinator)
- **Event types** matching Nigerian school culture: Annual General Meeting, Reunion/Homecoming, Fundraising Dinner, Career Mentorship Day
- **Donation categories** matching Nigerian school needs: Infrastructure, Scholarship Fund, Equipment, Staff Welfare
- **Announcement priority** with urgent flag for time-sensitive OSA communications

### 5. Excel Export

Using `xlsx`: export alumni directory, donation reports, event attendance, class set membership.

### 6. Cleanup

Delete `src/data/alumni-mock.ts`. Context delegates entirely to `useAlumniDB`.

### Files to Create
- Database migration SQL (7 tables + RLS)
- `src/hooks/useAlumniDB.ts`
- `src/pages/alumni/Events.tsx`
- `src/pages/alumni/Reports.tsx`

### Files to Modify
- `src/types/alumni.ts` -- Update types to match DB schema
- `src/contexts/AlumniContext.tsx` -- Gut mock data, delegate to DB hook
- `src/pages/Alumni.tsx` -- Add Events + Reports tabs (8 total)
- `src/pages/alumni/Dashboard.tsx` -- Add charts, wire to DB
- `src/pages/alumni/AlumniList.tsx` -- Add state filter, Excel import/export, new fields
- `src/pages/alumni/ClassSets.tsx` -- Add motto, class rep, member count
- `src/pages/alumni/Donations.tsx` -- Add categories, payment status, create donation
- `src/pages/alumni/Announcements.tsx` -- Add priority, class set targeting
- `src/pages/alumni/StaffDelegation.tsx` -- Wire to DB
- `src/components/alumni/AlumniForm.tsx` -- Add company, state, city fields
- `src/components/alumni/AlumniCard.tsx` -- Show new fields

### Files to Delete
- `src/data/alumni-mock.ts`

