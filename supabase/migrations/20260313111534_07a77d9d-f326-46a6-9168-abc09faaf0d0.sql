
-- Alumni Members
CREATE TABLE public.alumni_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  year_of_graduation integer NOT NULL,
  class_set text NOT NULL DEFAULT '',
  gender text NOT NULL DEFAULT 'male',
  status text NOT NULL DEFAULT 'active',
  occupation text DEFAULT '',
  company text DEFAULT '',
  location_state text DEFAULT '',
  location_city text DEFAULT '',
  photo_url text DEFAULT '',
  bio text DEFAULT '',
  date_added date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Class Sets
CREATE TABLE public.alumni_class_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  year text NOT NULL,
  motto text DEFAULT '',
  class_rep_name text DEFAULT '',
  class_rep_phone text DEFAULT '',
  member_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Events
CREATE TABLE public.alumni_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  event_type text NOT NULL DEFAULT 'reunion',
  date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  location text NOT NULL DEFAULT '',
  organizer text NOT NULL DEFAULT '',
  budget numeric DEFAULT 0,
  status text NOT NULL DEFAULT 'upcoming',
  attendee_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Event Attendees
CREATE TABLE public.alumni_event_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES public.alumni_events(id) ON DELETE CASCADE,
  alumni_id uuid NOT NULL REFERENCES public.alumni_members(id) ON DELETE CASCADE,
  rsvp_status text NOT NULL DEFAULT 'attending',
  checked_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Donations
CREATE TABLE public.alumni_donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  project_name text NOT NULL,
  description text NOT NULL DEFAULT '',
  target_amount numeric NOT NULL DEFAULT 0,
  current_amount numeric NOT NULL DEFAULT 0,
  deadline date,
  status text NOT NULL DEFAULT 'active',
  category text NOT NULL DEFAULT 'infrastructure',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Pledges
CREATE TABLE public.alumni_pledges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  donation_id uuid NOT NULL REFERENCES public.alumni_donations(id) ON DELETE CASCADE,
  alumni_id uuid,
  alumni_name text NOT NULL DEFAULT '',
  amount numeric NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pledged',
  payment_reference text DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Alumni Announcements
CREATE TABLE public.alumni_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  recipients text NOT NULL DEFAULT 'all',
  target_class_set text DEFAULT '',
  priority text NOT NULL DEFAULT 'normal',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.alumni_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_class_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_event_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_pledges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_announcements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for alumni_members
CREATE POLICY "alm_select" ON public.alumni_members FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alm_insert" ON public.alumni_members FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alm_update" ON public.alumni_members FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alm_delete" ON public.alumni_members FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alm_super" ON public.alumni_members FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_class_sets
CREATE POLICY "alcs_select" ON public.alumni_class_sets FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alcs_insert" ON public.alumni_class_sets FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alcs_update" ON public.alumni_class_sets FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alcs_delete" ON public.alumni_class_sets FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alcs_super" ON public.alumni_class_sets FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_events
CREATE POLICY "ale_select" ON public.alumni_events FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "ale_insert" ON public.alumni_events FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "ale_update" ON public.alumni_events FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "ale_delete" ON public.alumni_events FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "ale_super" ON public.alumni_events FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_event_attendees
CREATE POLICY "alea_select" ON public.alumni_event_attendees FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alea_insert" ON public.alumni_event_attendees FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alea_update" ON public.alumni_event_attendees FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alea_delete" ON public.alumni_event_attendees FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alea_super" ON public.alumni_event_attendees FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_donations
CREATE POLICY "ald_select" ON public.alumni_donations FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "ald_insert" ON public.alumni_donations FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "ald_update" ON public.alumni_donations FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "ald_delete" ON public.alumni_donations FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "ald_super" ON public.alumni_donations FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_pledges
CREATE POLICY "alp_select" ON public.alumni_pledges FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alp_insert" ON public.alumni_pledges FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alp_update" ON public.alumni_pledges FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alp_delete" ON public.alumni_pledges FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alp_super" ON public.alumni_pledges FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for alumni_announcements
CREATE POLICY "alan_select" ON public.alumni_announcements FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alan_insert" ON public.alumni_announcements FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "alan_update" ON public.alumni_announcements FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alan_delete" ON public.alumni_announcements FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "alan_super" ON public.alumni_announcements FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- Updated_at triggers
CREATE TRIGGER update_alumni_members_updated_at BEFORE UPDATE ON public.alumni_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_alumni_class_sets_updated_at BEFORE UPDATE ON public.alumni_class_sets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_alumni_events_updated_at BEFORE UPDATE ON public.alumni_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_alumni_donations_updated_at BEFORE UPDATE ON public.alumni_donations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
