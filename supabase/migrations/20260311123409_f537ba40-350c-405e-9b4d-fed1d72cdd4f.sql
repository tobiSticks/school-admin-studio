
-- Hostel Blocks
CREATE TABLE public.hostel_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  gender TEXT NOT NULL DEFAULT 'male',
  floors INTEGER NOT NULL DEFAULT 1,
  total_rooms INTEGER NOT NULL DEFAULT 0,
  capacity INTEGER NOT NULL DEFAULT 0,
  current_occupancy INTEGER NOT NULL DEFAULT 0,
  matron_name TEXT,
  patron_name TEXT,
  description TEXT,
  facilities JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active',
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Rooms
CREATE TABLE public.hostel_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  block_id UUID NOT NULL REFERENCES public.hostel_blocks(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  floor INTEGER NOT NULL DEFAULT 1,
  capacity INTEGER NOT NULL DEFAULT 4,
  occupancy INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'available',
  type TEXT NOT NULL DEFAULT 'standard',
  facilities JSONB DEFAULT '[]'::jsonb,
  fee_per_term NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Beds
CREATE TABLE public.hostel_beds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES public.hostel_rooms(id) ON DELETE CASCADE,
  bed_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  student_id TEXT,
  student_name TEXT,
  assigned_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Students
CREATE TABLE public.hostel_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id_number TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  class TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT 'male',
  block_id UUID REFERENCES public.hostel_blocks(id) ON DELETE SET NULL,
  room_id UUID REFERENCES public.hostel_rooms(id) ON DELETE SET NULL,
  bed_id UUID REFERENCES public.hostel_beds(id) ON DELETE SET NULL,
  block_name TEXT NOT NULL DEFAULT '',
  room_number TEXT NOT NULL DEFAULT '',
  bed_number TEXT NOT NULL DEFAULT '',
  guardian_name TEXT NOT NULL DEFAULT '',
  guardian_phone TEXT NOT NULL DEFAULT '',
  check_in_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_out_date DATE,
  medical_info TEXT,
  emergency_contact TEXT NOT NULL DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  fee_amount NUMERIC NOT NULL DEFAULT 0,
  amount_paid NUMERIC NOT NULL DEFAULT 0,
  balance NUMERIC NOT NULL DEFAULT 0,
  term TEXT NOT NULL DEFAULT '1st Term',
  academic_session TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Maintenance
CREATE TABLE public.hostel_maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  block_id UUID REFERENCES public.hostel_blocks(id) ON DELETE SET NULL,
  room_id UUID REFERENCES public.hostel_rooms(id) ON DELETE SET NULL,
  block_name TEXT NOT NULL DEFAULT '',
  room_number TEXT,
  category TEXT NOT NULL DEFAULT 'other',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'pending',
  reported_by TEXT NOT NULL DEFAULT '',
  reported_date DATE NOT NULL DEFAULT CURRENT_DATE,
  assigned_to TEXT,
  completed_date DATE,
  estimated_cost NUMERIC,
  actual_cost NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Inventory
CREATE TABLE public.hostel_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  quantity INTEGER NOT NULL DEFAULT 0,
  min_quantity INTEGER NOT NULL DEFAULT 0,
  block_id UUID REFERENCES public.hostel_blocks(id) ON DELETE SET NULL,
  location TEXT,
  condition TEXT NOT NULL DEFAULT 'good',
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Visitor Logs
CREATE TABLE public.hostel_visitor_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.hostel_students(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  relationship TEXT NOT NULL DEFAULT '',
  visitor_phone TEXT NOT NULL DEFAULT '',
  visitor_id_number TEXT,
  check_in_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  check_out_time TIMESTAMPTZ,
  purpose TEXT NOT NULL DEFAULT '',
  items_brought TEXT,
  authorized_by TEXT NOT NULL DEFAULT '',
  block_id UUID REFERENCES public.hostel_blocks(id) ON DELETE SET NULL,
  block_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Leave Requests
CREATE TABLE public.hostel_leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.hostel_students(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_class TEXT NOT NULL DEFAULT '',
  block_name TEXT NOT NULL DEFAULT '',
  leave_type TEXT NOT NULL DEFAULT 'exeat',
  reason TEXT NOT NULL DEFAULT '',
  destination TEXT NOT NULL DEFAULT '',
  departure_date DATE NOT NULL DEFAULT CURRENT_DATE,
  return_date DATE NOT NULL DEFAULT CURRENT_DATE,
  actual_return_date DATE,
  guardian_phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Roll Calls
CREATE TABLE public.hostel_roll_calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  block_id UUID REFERENCES public.hostel_blocks(id) ON DELETE SET NULL,
  block_name TEXT NOT NULL DEFAULT '',
  roll_call_type TEXT NOT NULL DEFAULT 'morning',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  conducted_by TEXT NOT NULL DEFAULT '',
  total_expected INTEGER NOT NULL DEFAULT 0,
  total_present INTEGER NOT NULL DEFAULT 0,
  total_absent INTEGER NOT NULL DEFAULT 0,
  absentees JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hostel Disciplinary
CREATE TABLE public.hostel_disciplinary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.hostel_students(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_class TEXT NOT NULL DEFAULT '',
  block_name TEXT NOT NULL DEFAULT '',
  offence_type TEXT NOT NULL DEFAULT 'minor',
  offence TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  action_taken TEXT NOT NULL DEFAULT '',
  reported_by TEXT NOT NULL DEFAULT '',
  incident_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'open',
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.hostel_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_roll_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_disciplinary ENABLE ROW LEVEL SECURITY;

-- RLS Policies for all hostel tables (same pattern)
-- hostel_blocks
CREATE POLICY "hb_select" ON public.hostel_blocks FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hb_insert" ON public.hostel_blocks FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hb_update" ON public.hostel_blocks FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hb_delete" ON public.hostel_blocks FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hb_super" ON public.hostel_blocks FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_rooms
CREATE POLICY "hr_select" ON public.hostel_rooms FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hr_insert" ON public.hostel_rooms FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hr_update" ON public.hostel_rooms FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hr_delete" ON public.hostel_rooms FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hr_super" ON public.hostel_rooms FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_beds
CREATE POLICY "hbed_select" ON public.hostel_beds FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hbed_insert" ON public.hostel_beds FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hbed_update" ON public.hostel_beds FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hbed_delete" ON public.hostel_beds FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hbed_super" ON public.hostel_beds FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_students
CREATE POLICY "hs_select" ON public.hostel_students FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hs_insert" ON public.hostel_students FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hs_update" ON public.hostel_students FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hs_delete" ON public.hostel_students FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hs_super" ON public.hostel_students FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_maintenance
CREATE POLICY "hm_select" ON public.hostel_maintenance FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hm_insert" ON public.hostel_maintenance FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hm_update" ON public.hostel_maintenance FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hm_delete" ON public.hostel_maintenance FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hm_super" ON public.hostel_maintenance FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_inventory
CREATE POLICY "hi_select" ON public.hostel_inventory FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hi_insert" ON public.hostel_inventory FOR INSERT TO authenticated WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hi_update" ON public.hostel_inventory FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hi_delete" ON public.hostel_inventory FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hi_super" ON public.hostel_inventory FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_visitor_logs
CREATE POLICY "hvl_select" ON public.hostel_visitor_logs FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hvl_insert" ON public.hostel_visitor_logs FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hvl_update" ON public.hostel_visitor_logs FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hvl_delete" ON public.hostel_visitor_logs FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hvl_super" ON public.hostel_visitor_logs FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_leave_requests
CREATE POLICY "hlr_select" ON public.hostel_leave_requests FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hlr_insert" ON public.hostel_leave_requests FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hlr_update" ON public.hostel_leave_requests FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hlr_delete" ON public.hostel_leave_requests FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hlr_super" ON public.hostel_leave_requests FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_roll_calls
CREATE POLICY "hrc_select" ON public.hostel_roll_calls FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hrc_insert" ON public.hostel_roll_calls FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hrc_update" ON public.hostel_roll_calls FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hrc_delete" ON public.hostel_roll_calls FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hrc_super" ON public.hostel_roll_calls FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- hostel_disciplinary
CREATE POLICY "hd_select" ON public.hostel_disciplinary FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hd_insert" ON public.hostel_disciplinary FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "hd_update" ON public.hostel_disciplinary FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hd_delete" ON public.hostel_disciplinary FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "hd_super" ON public.hostel_disciplinary FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- Enable realtime for visitor logs and leave requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.hostel_visitor_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.hostel_leave_requests;

-- Updated_at triggers
CREATE TRIGGER update_hostel_blocks_updated_at BEFORE UPDATE ON public.hostel_blocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hostel_rooms_updated_at BEFORE UPDATE ON public.hostel_rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hostel_students_updated_at BEFORE UPDATE ON public.hostel_students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
