export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      accounting_bank_accounts: {
        Row: {
          account_name: string
          account_number: string
          balance: number | null
          bank_name: string
          created_at: string
          id: string
          last_reconciled: string | null
          school_id: string
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          balance?: number | null
          bank_name: string
          created_at?: string
          id?: string
          last_reconciled?: string | null
          school_id: string
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          account_name?: string
          account_number?: string
          balance?: number | null
          bank_name?: string
          created_at?: string
          id?: string
          last_reconciled?: string | null
          school_id?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_bank_accounts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_budget_items: {
        Row: {
          academic_session: string
          allocated_amount: number
          category: string
          created_at: string
          created_by: string
          department: string
          id: string
          school_id: string
          spent_amount: number
          status: string
          term: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string
          allocated_amount?: number
          category?: string
          created_at?: string
          created_by: string
          department?: string
          id?: string
          school_id: string
          spent_amount?: number
          status?: string
          term?: string | null
          updated_at?: string
        }
        Update: {
          academic_session?: string
          allocated_amount?: number
          category?: string
          created_at?: string
          created_by?: string
          department?: string
          id?: string
          school_id?: string
          spent_amount?: number
          status?: string
          term?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_budget_items_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_chart_of_accounts: {
        Row: {
          balance: number | null
          code: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          school_id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          code: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          school_id: string
          type: string
          updated_at?: string
        }
        Update: {
          balance?: number | null
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          school_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_chart_of_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "accounting_chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_chart_of_accounts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_fixed_assets: {
        Row: {
          accumulated_depreciation: number
          acquisition_cost: number
          acquisition_date: string
          category: string
          created_at: string
          created_by: string
          current_value: number
          depreciation_method: string
          depreciation_rate: number
          id: string
          location: string | null
          name: string
          school_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accumulated_depreciation?: number
          acquisition_cost?: number
          acquisition_date?: string
          category?: string
          created_at?: string
          created_by: string
          current_value?: number
          depreciation_method?: string
          depreciation_rate?: number
          id?: string
          location?: string | null
          name: string
          school_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          accumulated_depreciation?: number
          acquisition_cost?: number
          acquisition_date?: string
          category?: string
          created_at?: string
          created_by?: string
          current_value?: number
          depreciation_method?: string
          depreciation_rate?: number
          id?: string
          location?: string | null
          name?: string
          school_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_fixed_assets_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_journal_entries: {
        Row: {
          academic_session: string | null
          approved_by: string | null
          created_at: string
          created_by: string
          date: string
          description: string
          id: string
          reference: string
          school_id: string
          status: string
          term: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string | null
          approved_by?: string | null
          created_at?: string
          created_by: string
          date?: string
          description?: string
          id?: string
          reference: string
          school_id: string
          status?: string
          term?: string | null
          updated_at?: string
        }
        Update: {
          academic_session?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          date?: string
          description?: string
          id?: string
          reference?: string
          school_id?: string
          status?: string
          term?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_journal_entries_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_journal_lines: {
        Row: {
          account_id: string
          created_at: string
          credit: number
          debit: number
          id: string
          journal_entry_id: string
          memo: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          credit?: number
          debit?: number
          id?: string
          journal_entry_id: string
          memo?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          credit?: number
          debit?: number
          id?: string
          journal_entry_id?: string
          memo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounting_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounting_chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_journal_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "accounting_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_transactions: {
        Row: {
          academic_session: string | null
          account_id: string | null
          amount: number
          approved_by: string | null
          bank_account_id: string | null
          category: string
          created_at: string
          created_by: string
          date: string
          description: string
          id: string
          payment_method: string | null
          reference: string | null
          school_id: string
          status: string
          subcategory: string | null
          term: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string | null
          account_id?: string | null
          amount?: number
          approved_by?: string | null
          bank_account_id?: string | null
          category?: string
          created_at?: string
          created_by: string
          date?: string
          description?: string
          id?: string
          payment_method?: string | null
          reference?: string | null
          school_id: string
          status?: string
          subcategory?: string | null
          term?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          academic_session?: string | null
          account_id?: string | null
          amount?: number
          approved_by?: string | null
          bank_account_id?: string | null
          category?: string
          created_at?: string
          created_by?: string
          date?: string
          description?: string
          id?: string
          payment_method?: string | null
          reference?: string | null
          school_id?: string
          status?: string
          subcategory?: string | null
          term?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounting_chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "accounting_bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_transactions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_announcements: {
        Row: {
          author: string
          content: string
          created_at: string
          date: string
          id: string
          priority: string
          recipients: string
          school_id: string
          target_class_set: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          content?: string
          created_at?: string
          date?: string
          id?: string
          priority?: string
          recipients?: string
          school_id: string
          target_class_set?: string | null
          title: string
        }
        Update: {
          author?: string
          content?: string
          created_at?: string
          date?: string
          id?: string
          priority?: string
          recipients?: string
          school_id?: string
          target_class_set?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_announcements_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_class_sets: {
        Row: {
          class_rep_name: string | null
          class_rep_phone: string | null
          created_at: string
          id: string
          member_count: number
          motto: string | null
          name: string
          school_id: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          class_rep_name?: string | null
          class_rep_phone?: string | null
          created_at?: string
          id?: string
          member_count?: number
          motto?: string | null
          name: string
          school_id: string
          updated_at?: string
          year: string
        }
        Update: {
          class_rep_name?: string | null
          class_rep_phone?: string | null
          created_at?: string
          id?: string
          member_count?: number
          motto?: string | null
          name?: string
          school_id?: string
          updated_at?: string
          year?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_class_sets_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_donations: {
        Row: {
          category: string
          created_at: string
          current_amount: number
          deadline: string | null
          description: string
          id: string
          project_name: string
          school_id: string
          status: string
          target_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          current_amount?: number
          deadline?: string | null
          description?: string
          id?: string
          project_name: string
          school_id: string
          status?: string
          target_amount?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          current_amount?: number
          deadline?: string | null
          description?: string
          id?: string
          project_name?: string
          school_id?: string
          status?: string
          target_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_donations_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_event_attendees: {
        Row: {
          alumni_id: string
          checked_in: boolean
          created_at: string
          event_id: string
          id: string
          rsvp_status: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          alumni_id: string
          checked_in?: boolean
          created_at?: string
          event_id: string
          id?: string
          rsvp_status?: string
          school_id: string
        }
        Update: {
          alumni_id?: string
          checked_in?: boolean
          created_at?: string
          event_id?: string
          id?: string
          rsvp_status?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_event_attendees_alumni_id_fkey"
            columns: ["alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumni_event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "alumni_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumni_event_attendees_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_events: {
        Row: {
          attendee_count: number
          budget: number | null
          created_at: string
          date: string
          description: string
          end_date: string | null
          event_type: string
          id: string
          location: string
          organizer: string
          school_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendee_count?: number
          budget?: number | null
          created_at?: string
          date?: string
          description?: string
          end_date?: string | null
          event_type?: string
          id?: string
          location?: string
          organizer?: string
          school_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          attendee_count?: number
          budget?: number | null
          created_at?: string
          date?: string
          description?: string
          end_date?: string | null
          event_type?: string
          id?: string
          location?: string
          organizer?: string
          school_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_events_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_members: {
        Row: {
          bio: string | null
          class_set: string
          company: string | null
          created_at: string
          date_added: string
          email: string
          gender: string
          id: string
          location_city: string | null
          location_state: string | null
          name: string
          occupation: string | null
          phone: string
          photo_url: string | null
          school_id: string
          status: string
          updated_at: string
          year_of_graduation: number
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          class_set?: string
          company?: string | null
          created_at?: string
          date_added?: string
          email?: string
          gender?: string
          id?: string
          location_city?: string | null
          location_state?: string | null
          name: string
          occupation?: string | null
          phone?: string
          photo_url?: string | null
          school_id: string
          status?: string
          updated_at?: string
          year_of_graduation: number
        }
        Update: {
          bio?: string | null
          class_set?: string
          company?: string | null
          created_at?: string
          date_added?: string
          email?: string
          gender?: string
          id?: string
          location_city?: string | null
          location_state?: string | null
          name?: string
          occupation?: string | null
          phone?: string
          photo_url?: string | null
          school_id?: string
          status?: string
          updated_at?: string
          year_of_graduation?: number
        }
        Relationships: [
          {
            foreignKeyName: "alumni_members_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_pledges: {
        Row: {
          alumni_id: string | null
          alumni_name: string
          amount: number
          created_at: string
          date: string
          donation_id: string
          id: string
          payment_reference: string | null
          payment_status: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          alumni_id?: string | null
          alumni_name?: string
          amount?: number
          created_at?: string
          date?: string
          donation_id: string
          id?: string
          payment_reference?: string | null
          payment_status?: string
          school_id: string
        }
        Update: {
          alumni_id?: string | null
          alumni_name?: string
          amount?: number
          created_at?: string
          date?: string
          donation_id?: string
          id?: string
          payment_reference?: string | null
          payment_status?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_pledges_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "alumni_donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumni_pledges_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_questions: {
        Row: {
          assignment_id: string
          correct_answer: string | null
          created_at: string
          id: string
          marks: number
          option_a: string | null
          option_b: string | null
          option_c: string | null
          option_d: string | null
          option_e: string | null
          question_number: number
          question_text: string
          question_type: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          correct_answer?: string | null
          created_at?: string
          id?: string
          marks?: number
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          option_e?: string | null
          question_number?: number
          question_text: string
          question_type?: string
          school_id: string
        }
        Update: {
          assignment_id?: string
          correct_answer?: string | null
          created_at?: string
          id?: string
          marks?: number
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          option_e?: string | null
          question_number?: number
          question_text?: string
          question_type?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_questions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_questions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_submissions: {
        Row: {
          answers: NonNullable<Json>
          assignment_id: string
          attachment_urls: Json | null
          auto_score: number | null
          created_at: string
          feedback: string | null
          graded_at: string | null
          graded_by: string | null
          graded_by_name: string | null
          id: string
          is_late: boolean
          manual_score: number | null
          school_id: string
          started_at: string
          status: string
          student_class: string
          student_id: string
          student_name: string
          submitted_at: string | null
          total_score: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          assignment_id: string
          attachment_urls?: Json | null
          auto_score?: number | null
          created_at?: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          graded_by_name?: string | null
          id?: string
          is_late?: boolean
          manual_score?: number | null
          school_id: string
          started_at?: string
          status?: string
          student_class?: string
          student_id: string
          student_name?: string
          submitted_at?: string | null
          total_score?: number | null
        }
        Update: {
          answers?: NonNullable<Json>
          assignment_id?: string
          attachment_urls?: Json | null
          auto_score?: number | null
          created_at?: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          graded_by_name?: string | null
          id?: string
          is_late?: boolean
          manual_score?: number | null
          school_id?: string
          started_at?: string
          status?: string
          student_class?: string
          student_id?: string
          student_name?: string
          submitted_at?: string | null
          total_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_submissions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          academic_session: string
          allow_late_submission: boolean
          attachment_urls: Json | null
          category: string
          class_arm: string | null
          class_level: string
          created_at: string
          created_by: string
          description: string
          due_date: string
          duration_minutes: number
          id: string
          instructions: string | null
          late_penalty_percent: number
          school_id: string
          status: string
          subject: string
          teacher_id: string
          teacher_name: string
          term: string
          title: string
          total_marks: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string
          allow_late_submission?: boolean
          attachment_urls?: Json | null
          category?: string
          class_arm?: string | null
          class_level?: string
          created_at?: string
          created_by: string
          description?: string
          due_date?: string
          duration_minutes?: number
          id?: string
          instructions?: string | null
          late_penalty_percent?: number
          school_id: string
          status?: string
          subject?: string
          teacher_id: string
          teacher_name?: string
          term?: string
          title: string
          total_marks?: number
          updated_at?: string
        }
        Update: {
          academic_session?: string
          allow_late_submission?: boolean
          attachment_urls?: Json | null
          category?: string
          class_arm?: string | null
          class_level?: string
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string
          duration_minutes?: number
          id?: string
          instructions?: string | null
          late_penalty_percent?: number
          school_id?: string
          status?: string
          subject?: string
          teacher_id?: string
          teacher_name?: string
          term?: string
          title?: string
          total_marks?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      braingenie_question_banks: {
        Row: {
          academic_session: string | null
          class_level: string
          created_at: string
          created_by: string
          exam_board: string
          exam_type: string | null
          id: string
          instructions: string | null
          school_id: string
          school_name: string | null
          source_document_name: string | null
          subject: string
          term: string | null
          time_allowed: string | null
          title: string
          total_questions: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string | null
          class_level?: string
          created_at?: string
          created_by: string
          exam_board?: string
          exam_type?: string | null
          id?: string
          instructions?: string | null
          school_id: string
          school_name?: string | null
          source_document_name?: string | null
          subject?: string
          term?: string | null
          time_allowed?: string | null
          title: string
          total_questions?: number
          updated_at?: string
        }
        Update: {
          academic_session?: string | null
          class_level?: string
          created_at?: string
          created_by?: string
          exam_board?: string
          exam_type?: string | null
          id?: string
          instructions?: string | null
          school_id?: string
          school_name?: string | null
          source_document_name?: string | null
          subject?: string
          term?: string | null
          time_allowed?: string | null
          title?: string
          total_questions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "braingenie_question_banks_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      braingenie_questions: {
        Row: {
          bank_id: string
          cognitive_level: string | null
          correct_answer: string | null
          created_at: string
          id: string
          marks: number | null
          model_answer: string | null
          option_a: string | null
          option_b: string | null
          option_c: string | null
          option_d: string | null
          option_e: string | null
          passage_text: string | null
          question_number: number
          question_text: string
          question_type: string
          school_id: string
          section: string | null
          sub_questions: Json | null
        }
        ComputedFields: never
        Insert: {
          bank_id: string
          cognitive_level?: string | null
          correct_answer?: string | null
          created_at?: string
          id?: string
          marks?: number | null
          model_answer?: string | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          option_e?: string | null
          passage_text?: string | null
          question_number?: number
          question_text: string
          question_type?: string
          school_id: string
          section?: string | null
          sub_questions?: Json | null
        }
        Update: {
          bank_id?: string
          cognitive_level?: string | null
          correct_answer?: string | null
          created_at?: string
          id?: string
          marks?: number | null
          model_answer?: string | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          option_e?: string | null
          passage_text?: string | null
          question_number?: number
          question_text?: string
          question_type?: string
          school_id?: string
          section?: string | null
          sub_questions?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "braingenie_questions_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "braingenie_question_banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "braingenie_questions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      cctv_alerts: {
        Row: {
          alert_type: string
          camera_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type?: string
          camera_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          school_id: string
        }
        Update: {
          alert_type?: string
          camera_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cctv_alerts_camera_id_fkey"
            columns: ["camera_id"]
            isOneToOne: false
            referencedRelation: "cctv_cameras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cctv_alerts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      cctv_cameras: {
        Row: {
          camera_name: string
          created_at: string
          group_name: string
          id: string
          is_online: boolean
          is_ptz: boolean
          location: string
          school_id: string
          sort_order: number
          status: string
          stream_type: string
          stream_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          camera_name?: string
          created_at?: string
          group_name?: string
          id?: string
          is_online?: boolean
          is_ptz?: boolean
          location?: string
          school_id: string
          sort_order?: number
          status?: string
          stream_type?: string
          stream_url?: string | null
          updated_at?: string
        }
        Update: {
          camera_name?: string
          created_at?: string
          group_name?: string
          id?: string
          is_online?: boolean
          is_ptz?: boolean
          location?: string
          school_id?: string
          sort_order?: number
          status?: string
          stream_type?: string
          stream_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cctv_cameras_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      cctv_recordings: {
        Row: {
          camera_id: string | null
          created_at: string
          end_time: string | null
          file_size_mb: number | null
          id: string
          recording_url: string
          school_id: string
          start_time: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          camera_id?: string | null
          created_at?: string
          end_time?: string | null
          file_size_mb?: number | null
          id?: string
          recording_url?: string
          school_id: string
          start_time?: string | null
          title?: string
        }
        Update: {
          camera_id?: string | null
          created_at?: string
          end_time?: string | null
          file_size_mb?: number | null
          id?: string
          recording_url?: string
          school_id?: string
          start_time?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "cctv_recordings_camera_id_fkey"
            columns: ["camera_id"]
            isOneToOne: false
            referencedRelation: "cctv_cameras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cctv_recordings_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          last_read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          school_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          school_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_deleted: boolean
          is_edited: boolean
          sender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          sender_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      class_promotion_map: {
        Row: {
          created_at: string
          from_class: string
          id: string
          order_index: number
          school_id: string
          to_class: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_class: string
          id?: string
          order_index?: number
          school_id: string
          to_class: string
        }
        Update: {
          created_at?: string
          from_class?: string
          id?: string
          order_index?: number
          school_id?: string
          to_class?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_promotion_map_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_topics: {
        Row: {
          assessment_methods: string[]
          class_level: string
          completed_at: string | null
          created_at: string
          created_by: string
          id: string
          is_completed: boolean
          learning_activities: string[]
          learning_objectives: string[]
          periods_required: number
          school_id: string
          sub_topic: string
          subject: string
          teaching_resources: string[]
          term: string
          topic: string
          updated_at: string
          week_number: number
        }
        ComputedFields: never
        Insert: {
          assessment_methods?: string[]
          class_level?: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          is_completed?: boolean
          learning_activities?: string[]
          learning_objectives?: string[]
          periods_required?: number
          school_id: string
          sub_topic?: string
          subject?: string
          teaching_resources?: string[]
          term?: string
          topic?: string
          updated_at?: string
          week_number?: number
        }
        Update: {
          assessment_methods?: string[]
          class_level?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          is_completed?: boolean
          learning_activities?: string[]
          learning_objectives?: string[]
          periods_required?: number
          school_id?: string
          sub_topic?: string
          subject?: string
          teaching_resources?: string[]
          term?: string
          topic?: string
          updated_at?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_topics_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      department_members: {
        Row: {
          department_id: string
          designation: string | null
          id: string
          joined_at: string
          role_in_department: string | null
          school_id: string
          staff_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          department_id: string
          designation?: string | null
          id?: string
          joined_at?: string
          role_in_department?: string | null
          school_id: string
          staff_name: string
          user_id: string
        }
        Update: {
          department_id?: string
          designation?: string | null
          id?: string
          joined_at?: string
          role_in_department?: string | null
          school_id?: string
          staff_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "department_members_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "department_members_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          color: string | null
          created_at: string
          created_by: string
          description: string | null
          hod_name: string | null
          hod_user_id: string | null
          id: string
          is_active: boolean
          name: string
          school_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          hod_name?: string | null
          hod_user_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          school_id: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          hod_name?: string | null
          hod_user_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      document_audit_logs: {
        Row: {
          action: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          performed_at: string
          performed_by: string
          performer_name: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          performed_at?: string
          performed_by: string
          performer_name: string
          school_id: string
        }
        Update: {
          action?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          performed_at?: string
          performed_by?: string
          performer_name?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_audit_logs_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      easysign_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id: string
          school_id: string
          status: string
          updated_at: string
          uploaded_by: string
          uploader_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id?: string
          school_id: string
          status?: string
          updated_at?: string
          uploaded_by: string
          uploader_name: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          file_type?: string
          file_url?: string
          id?: string
          school_id?: string
          status?: string
          updated_at?: string
          uploaded_by?: string
          uploader_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "easysign_documents_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      easysign_saved_signatures: {
        Row: {
          created_at: string
          id: string
          label: string
          signature_data: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label?: string
          signature_data: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          signature_data?: string
          user_id?: string
        }
        Relationships: []
      }
      easysign_signatures: {
        Row: {
          document_id: string
          height: number | null
          id: string
          ip_address: string | null
          position_page: number | null
          position_x: number | null
          position_y: number | null
          signature_data: string
          signed_at: string
          signer_email: string | null
          signer_id: string
          signer_name: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          document_id: string
          height?: number | null
          id?: string
          ip_address?: string | null
          position_page?: number | null
          position_x?: number | null
          position_y?: number | null
          signature_data: string
          signed_at?: string
          signer_email?: string | null
          signer_id: string
          signer_name: string
          width?: number | null
        }
        Update: {
          document_id?: string
          height?: number | null
          id?: string
          ip_address?: string | null
          position_page?: number | null
          position_x?: number | null
          position_y?: number | null
          signature_data?: string
          signed_at?: string
          signer_email?: string | null
          signer_id?: string
          signer_name?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "easysign_signatures_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "easysign_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      enrolled_students: {
        Row: {
          age: number
          auto_admission_number: string
          class_completed: string
          class_sought: string
          created_at: string
          dob: string
          enrolled_by: string
          enrollment_date: string
          father_email: string
          father_name: string
          father_nationality: string
          father_occupation: string
          father_phone: string
          father_residence: string
          father_state: string
          father_workplace: string
          first_name: string
          has_disability: string
          has_learning_disability: string
          id: string
          language: string
          lga: string
          manual_admission_number: string
          middle_name: string
          mother_email: string
          mother_name: string
          mother_nationality: string
          mother_occupation: string
          mother_phone: string
          mother_state: string
          mother_workplace: string
          nationality: string
          pickup_other_name: string | null
          pickup_other_phone: string | null
          pickup_other_relationship: string | null
          pickup_person: string | null
          picture: string | null
          place_of_birth: string
          previous_class: string | null
          previous_schools: string
          religion: string
          school_id: string
          sex: string
          state_of_origin: string
          surname: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number
          auto_admission_number?: string
          class_completed?: string
          class_sought?: string
          created_at?: string
          dob?: string
          enrolled_by: string
          enrollment_date?: string
          father_email?: string
          father_name?: string
          father_nationality?: string
          father_occupation?: string
          father_phone?: string
          father_residence?: string
          father_state?: string
          father_workplace?: string
          first_name: string
          has_disability?: string
          has_learning_disability?: string
          id?: string
          language?: string
          lga?: string
          manual_admission_number?: string
          middle_name?: string
          mother_email?: string
          mother_name?: string
          mother_nationality?: string
          mother_occupation?: string
          mother_phone?: string
          mother_state?: string
          mother_workplace?: string
          nationality?: string
          pickup_other_name?: string | null
          pickup_other_phone?: string | null
          pickup_other_relationship?: string | null
          pickup_person?: string | null
          picture?: string | null
          place_of_birth?: string
          previous_class?: string | null
          previous_schools?: string
          religion?: string
          school_id: string
          sex?: string
          state_of_origin?: string
          surname: string
          updated_at?: string
        }
        Update: {
          age?: number
          auto_admission_number?: string
          class_completed?: string
          class_sought?: string
          created_at?: string
          dob?: string
          enrolled_by?: string
          enrollment_date?: string
          father_email?: string
          father_name?: string
          father_nationality?: string
          father_occupation?: string
          father_phone?: string
          father_residence?: string
          father_state?: string
          father_workplace?: string
          first_name?: string
          has_disability?: string
          has_learning_disability?: string
          id?: string
          language?: string
          lga?: string
          manual_admission_number?: string
          middle_name?: string
          mother_email?: string
          mother_name?: string
          mother_nationality?: string
          mother_occupation?: string
          mother_phone?: string
          mother_state?: string
          mother_workplace?: string
          nationality?: string
          pickup_other_name?: string | null
          pickup_other_phone?: string | null
          pickup_other_relationship?: string | null
          pickup_person?: string | null
          picture?: string | null
          place_of_birth?: string
          previous_class?: string | null
          previous_schools?: string
          religion?: string
          school_id?: string
          sex?: string
          state_of_origin?: string
          surname?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrolled_students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_announcements: {
        Row: {
          course_id: string
          created_at: string
          creator_name: string
          creator_user_id: string
          id: string
          school_id: string
          state: string
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          creator_name?: string
          creator_user_id: string
          id?: string
          school_id: string
          state?: string
          text?: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          creator_name?: string
          creator_user_id?: string
          id?: string
          school_id?: string
          state?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_announcements_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "gc_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_announcements_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_courses: {
        Row: {
          course_state: string
          created_at: string
          created_by: string
          description: string | null
          enrollment_code: string | null
          id: string
          name: string
          room: string | null
          school_id: string
          section: string | null
          student_count: number
          teacher_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_state?: string
          created_at?: string
          created_by: string
          description?: string | null
          enrollment_code?: string | null
          id?: string
          name: string
          room?: string | null
          school_id: string
          section?: string | null
          student_count?: number
          teacher_count?: number
          updated_at?: string
        }
        Update: {
          course_state?: string
          created_at?: string
          created_by?: string
          description?: string | null
          enrollment_code?: string | null
          id?: string
          name?: string
          room?: string | null
          school_id?: string
          section?: string | null
          student_count?: number
          teacher_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_courses_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_coursework: {
        Row: {
          course_id: string
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          due_time: string | null
          id: string
          max_points: number | null
          school_id: string
          state: string
          title: string
          updated_at: string
          work_type: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          due_time?: string | null
          id?: string
          max_points?: number | null
          school_id: string
          state?: string
          title: string
          updated_at?: string
          work_type?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          due_time?: string | null
          id?: string
          max_points?: number | null
          school_id?: string
          state?: string
          title?: string
          updated_at?: string
          work_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_coursework_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "gc_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_coursework_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_materials: {
        Row: {
          course_id: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          material_type: string
          material_url: string | null
          school_id: string
          state: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          material_type?: string
          material_url?: string | null
          school_id: string
          state?: string
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          material_type?: string
          material_url?: string | null
          school_id?: string
          state?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_materials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "gc_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_materials_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_students: {
        Row: {
          course_id: string
          created_at: string
          id: string
          school_id: string
          student_email: string | null
          student_name: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          school_id: string
          student_email?: string | null
          student_name: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          school_id?: string
          student_email?: string | null
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_students_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "gc_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      gc_submissions: {
        Row: {
          assigned_grade: number | null
          course_id: string
          coursework_id: string
          created_at: string
          feedback: string | null
          graded_at: string | null
          id: string
          is_late: boolean
          school_id: string
          state: string
          student_id: string
          submitted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_grade?: number | null
          course_id: string
          coursework_id: string
          created_at?: string
          feedback?: string | null
          graded_at?: string | null
          id?: string
          is_late?: boolean
          school_id: string
          state?: string
          student_id: string
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          assigned_grade?: number | null
          course_id?: string
          coursework_id?: string
          created_at?: string
          feedback?: string | null
          graded_at?: string | null
          id?: string
          is_late?: boolean
          school_id?: string
          state?: string
          student_id?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gc_submissions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "gc_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_submissions_coursework_id_fkey"
            columns: ["coursework_id"]
            isOneToOne: false
            referencedRelation: "gc_coursework"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_submissions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gc_submissions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "gc_students"
            referencedColumns: ["id"]
          },
        ]
      }
      holidays: {
        Row: {
          created_at: string
          created_by: string
          date: string
          description: string | null
          end_date: string | null
          id: string
          is_active: boolean
          name: string
          school_id: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          date: string
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          name: string
          school_id?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          date?: string
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          name?: string
          school_id?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "holidays_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_beds: {
        Row: {
          assigned_date: string | null
          bed_number: string
          created_at: string
          id: string
          room_id: string
          school_id: string
          status: string
          student_id: string | null
          student_name: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_date?: string | null
          bed_number: string
          created_at?: string
          id?: string
          room_id: string
          school_id: string
          status?: string
          student_id?: string | null
          student_name?: string | null
        }
        Update: {
          assigned_date?: string | null
          bed_number?: string
          created_at?: string
          id?: string
          room_id?: string
          school_id?: string
          status?: string
          student_id?: string | null
          student_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hostel_beds_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "hostel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_beds_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_blocks: {
        Row: {
          capacity: number
          code: string
          created_at: string
          created_by: string
          current_occupancy: number
          description: string | null
          facilities: Json | null
          floors: number
          gender: string
          id: string
          matron_name: string | null
          name: string
          patron_name: string | null
          school_id: string
          status: string
          total_rooms: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          code: string
          created_at?: string
          created_by: string
          current_occupancy?: number
          description?: string | null
          facilities?: Json | null
          floors?: number
          gender?: string
          id?: string
          matron_name?: string | null
          name: string
          patron_name?: string | null
          school_id: string
          status?: string
          total_rooms?: number
          updated_at?: string
        }
        Update: {
          capacity?: number
          code?: string
          created_at?: string
          created_by?: string
          current_occupancy?: number
          description?: string | null
          facilities?: Json | null
          floors?: number
          gender?: string
          id?: string
          matron_name?: string | null
          name?: string
          patron_name?: string | null
          school_id?: string
          status?: string
          total_rooms?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_blocks_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_disciplinary: {
        Row: {
          action_taken: string
          block_name: string
          created_at: string
          description: string
          id: string
          incident_date: string
          offence: string
          offence_type: string
          reported_by: string
          resolved_at: string | null
          resolved_by: string | null
          school_id: string
          status: string
          student_class: string
          student_id: string | null
          student_name: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string
          block_name?: string
          created_at?: string
          description?: string
          id?: string
          incident_date?: string
          offence: string
          offence_type?: string
          reported_by?: string
          resolved_at?: string | null
          resolved_by?: string | null
          school_id: string
          status?: string
          student_class?: string
          student_id?: string | null
          student_name: string
        }
        Update: {
          action_taken?: string
          block_name?: string
          created_at?: string
          description?: string
          id?: string
          incident_date?: string
          offence?: string
          offence_type?: string
          reported_by?: string
          resolved_at?: string | null
          resolved_by?: string | null
          school_id?: string
          status?: string
          student_class?: string
          student_id?: string | null
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_disciplinary_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_disciplinary_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "hostel_students"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_inventory: {
        Row: {
          block_id: string | null
          category: string
          condition: string
          created_at: string
          id: string
          item_name: string
          last_updated: string
          location: string | null
          min_quantity: number
          quantity: number
          school_id: string
        }
        ComputedFields: never
        Insert: {
          block_id?: string | null
          category?: string
          condition?: string
          created_at?: string
          id?: string
          item_name: string
          last_updated?: string
          location?: string | null
          min_quantity?: number
          quantity?: number
          school_id: string
        }
        Update: {
          block_id?: string | null
          category?: string
          condition?: string
          created_at?: string
          id?: string
          item_name?: string
          last_updated?: string
          location?: string | null
          min_quantity?: number
          quantity?: number
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_inventory_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_inventory_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_leave_requests: {
        Row: {
          actual_return_date: string | null
          approved_at: string | null
          approved_by: string | null
          block_name: string
          created_at: string
          departure_date: string
          destination: string
          guardian_phone: string
          id: string
          leave_type: string
          reason: string
          rejection_reason: string | null
          return_date: string
          school_id: string
          status: string
          student_class: string
          student_id: string | null
          student_name: string
        }
        ComputedFields: never
        Insert: {
          actual_return_date?: string | null
          approved_at?: string | null
          approved_by?: string | null
          block_name?: string
          created_at?: string
          departure_date?: string
          destination?: string
          guardian_phone?: string
          id?: string
          leave_type?: string
          reason?: string
          rejection_reason?: string | null
          return_date?: string
          school_id: string
          status?: string
          student_class?: string
          student_id?: string | null
          student_name: string
        }
        Update: {
          actual_return_date?: string | null
          approved_at?: string | null
          approved_by?: string | null
          block_name?: string
          created_at?: string
          departure_date?: string
          destination?: string
          guardian_phone?: string
          id?: string
          leave_type?: string
          reason?: string
          rejection_reason?: string | null
          return_date?: string
          school_id?: string
          status?: string
          student_class?: string
          student_id?: string | null
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_leave_requests_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_leave_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "hostel_students"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_maintenance: {
        Row: {
          actual_cost: number | null
          assigned_to: string | null
          block_id: string | null
          block_name: string
          category: string
          completed_date: string | null
          created_at: string
          description: string
          estimated_cost: number | null
          id: string
          notes: string | null
          priority: string
          reported_by: string
          reported_date: string
          room_id: string | null
          room_number: string | null
          school_id: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number | null
          assigned_to?: string | null
          block_id?: string | null
          block_name?: string
          category?: string
          completed_date?: string | null
          created_at?: string
          description?: string
          estimated_cost?: number | null
          id?: string
          notes?: string | null
          priority?: string
          reported_by?: string
          reported_date?: string
          room_id?: string | null
          room_number?: string | null
          school_id: string
          status?: string
          title: string
        }
        Update: {
          actual_cost?: number | null
          assigned_to?: string | null
          block_id?: string | null
          block_name?: string
          category?: string
          completed_date?: string | null
          created_at?: string
          description?: string
          estimated_cost?: number | null
          id?: string
          notes?: string | null
          priority?: string
          reported_by?: string
          reported_date?: string
          room_id?: string | null
          room_number?: string | null
          school_id?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_maintenance_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_maintenance_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "hostel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_maintenance_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_roll_calls: {
        Row: {
          absentees: Json | null
          block_id: string | null
          block_name: string
          conducted_by: string
          created_at: string
          date: string
          id: string
          notes: string | null
          roll_call_type: string
          school_id: string
          total_absent: number
          total_expected: number
          total_present: number
        }
        ComputedFields: never
        Insert: {
          absentees?: Json | null
          block_id?: string | null
          block_name?: string
          conducted_by?: string
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          roll_call_type?: string
          school_id: string
          total_absent?: number
          total_expected?: number
          total_present?: number
        }
        Update: {
          absentees?: Json | null
          block_id?: string | null
          block_name?: string
          conducted_by?: string
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          roll_call_type?: string
          school_id?: string
          total_absent?: number
          total_expected?: number
          total_present?: number
        }
        Relationships: [
          {
            foreignKeyName: "hostel_roll_calls_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_roll_calls_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_rooms: {
        Row: {
          block_id: string
          capacity: number
          created_at: string
          facilities: Json | null
          fee_per_term: number
          floor: number
          id: string
          occupancy: number
          room_number: string
          school_id: string
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          block_id: string
          capacity?: number
          created_at?: string
          facilities?: Json | null
          fee_per_term?: number
          floor?: number
          id?: string
          occupancy?: number
          room_number: string
          school_id: string
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          block_id?: string
          capacity?: number
          created_at?: string
          facilities?: Json | null
          fee_per_term?: number
          floor?: number
          id?: string
          occupancy?: number
          room_number?: string
          school_id?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_rooms_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_rooms_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_students: {
        Row: {
          academic_session: string
          amount_paid: number
          balance: number
          bed_id: string | null
          bed_number: string
          block_id: string | null
          block_name: string
          check_in_date: string
          check_out_date: string | null
          class: string
          created_at: string
          emergency_contact: string
          fee_amount: number
          gender: string
          guardian_name: string
          guardian_phone: string
          id: string
          medical_info: string | null
          name: string
          payment_status: string
          room_id: string | null
          room_number: string
          school_id: string
          status: string
          student_id_number: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_session?: string
          amount_paid?: number
          balance?: number
          bed_id?: string | null
          bed_number?: string
          block_id?: string | null
          block_name?: string
          check_in_date?: string
          check_out_date?: string | null
          class?: string
          created_at?: string
          emergency_contact?: string
          fee_amount?: number
          gender?: string
          guardian_name?: string
          guardian_phone?: string
          id?: string
          medical_info?: string | null
          name: string
          payment_status?: string
          room_id?: string | null
          room_number?: string
          school_id: string
          status?: string
          student_id_number?: string
          term?: string
          updated_at?: string
        }
        Update: {
          academic_session?: string
          amount_paid?: number
          balance?: number
          bed_id?: string | null
          bed_number?: string
          block_id?: string | null
          block_name?: string
          check_in_date?: string
          check_out_date?: string | null
          class?: string
          created_at?: string
          emergency_contact?: string
          fee_amount?: number
          gender?: string
          guardian_name?: string
          guardian_phone?: string
          id?: string
          medical_info?: string | null
          name?: string
          payment_status?: string
          room_id?: string | null
          room_number?: string
          school_id?: string
          status?: string
          student_id_number?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_students_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "hostel_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_students_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_students_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "hostel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_visitor_logs: {
        Row: {
          authorized_by: string
          block_id: string | null
          block_name: string
          check_in_time: string
          check_out_time: string | null
          created_at: string
          id: string
          items_brought: string | null
          purpose: string
          relationship: string
          school_id: string
          student_id: string | null
          student_name: string
          visitor_id_number: string | null
          visitor_name: string
          visitor_phone: string
        }
        ComputedFields: never
        Insert: {
          authorized_by?: string
          block_id?: string | null
          block_name?: string
          check_in_time?: string
          check_out_time?: string | null
          created_at?: string
          id?: string
          items_brought?: string | null
          purpose?: string
          relationship?: string
          school_id: string
          student_id?: string | null
          student_name: string
          visitor_id_number?: string | null
          visitor_name: string
          visitor_phone?: string
        }
        Update: {
          authorized_by?: string
          block_id?: string | null
          block_name?: string
          check_in_time?: string
          check_out_time?: string | null
          created_at?: string
          id?: string
          items_brought?: string | null
          purpose?: string
          relationship?: string
          school_id?: string
          student_id?: string | null
          student_name?: string
          visitor_id_number?: string | null
          visitor_name?: string
          visitor_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_visitor_logs_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "hostel_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_visitor_logs_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_visitor_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "hostel_students"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          created_at: string
          days_requested: number
          employee_id: string | null
          end_date: string
          id: string
          leave_type: string
          reason: string | null
          review_comment: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewed_by_name: string | null
          school_id: string
          staff_name: string
          start_date: string
          status: string
          supporting_document_url: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_requested?: number
          employee_id?: string | null
          end_date: string
          id?: string
          leave_type?: string
          reason?: string | null
          review_comment?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewed_by_name?: string | null
          school_id: string
          staff_name: string
          start_date: string
          status?: string
          supporting_document_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_requested?: number
          employee_id?: string | null
          end_date?: string
          id?: string
          leave_type?: string
          reason?: string | null
          review_comment?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewed_by_name?: string | null
          school_id?: string
          staff_name?: string
          start_date?: string
          status?: string
          supporting_document_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_plans: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          approved_by_name: string | null
          assignment: string
          class_level: string
          conclusion: string
          created_at: string
          created_by: string
          created_by_name: string
          duration_minutes: number
          evaluation: string
          id: string
          lesson_date: string | null
          objectives: string[]
          presentation_steps: NonNullable<Json>
          previous_knowledge: string
          rejection_reason: string | null
          school_id: string
          status: string
          sub_topic: string
          subject: string
          teaching_aids: string
          teaching_methods: string[]
          term: string
          title: string
          topic: string
          updated_at: string
          week_number: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          approved_by_name?: string | null
          assignment?: string
          class_level?: string
          conclusion?: string
          created_at?: string
          created_by: string
          created_by_name?: string
          duration_minutes?: number
          evaluation?: string
          id?: string
          lesson_date?: string | null
          objectives?: string[]
          presentation_steps?: NonNullable<Json>
          previous_knowledge?: string
          rejection_reason?: string | null
          school_id: string
          status?: string
          sub_topic?: string
          subject?: string
          teaching_aids?: string
          teaching_methods?: string[]
          term?: string
          title: string
          topic?: string
          updated_at?: string
          week_number?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          approved_by_name?: string | null
          assignment?: string
          class_level?: string
          conclusion?: string
          created_at?: string
          created_by?: string
          created_by_name?: string
          duration_minutes?: number
          evaluation?: string
          id?: string
          lesson_date?: string | null
          objectives?: string[]
          presentation_steps?: NonNullable<Json>
          previous_knowledge?: string
          rejection_reason?: string | null
          school_id?: string
          status?: string
          sub_topic?: string
          subject?: string
          teaching_aids?: string
          teaching_methods?: string[]
          term?: string
          title?: string
          topic?: string
          updated_at?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_plans_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      logo_audit_logs: {
        Row: {
          action: string
          details: Json | null
          id: string
          performed_at: string
          performed_by: string
          school_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          details?: Json | null
          id?: string
          performed_at?: string
          performed_by: string
          school_id?: string | null
        }
        Update: {
          action?: string
          details?: Json | null
          id?: string
          performed_at?: string
          performed_by?: string
          school_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logo_audit_logs_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      logo_versions: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          file_url: string
          height: number | null
          id: string
          is_active: boolean
          is_favicon: boolean
          is_print_logo: boolean
          mime_type: string
          notes: string | null
          school_id: string | null
          uploaded_by: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          file_url: string
          height?: number | null
          id?: string
          is_active?: boolean
          is_favicon?: boolean
          is_print_logo?: boolean
          mime_type: string
          notes?: string | null
          school_id?: string | null
          uploaded_by: string
          width?: number | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          file_url?: string
          height?: number | null
          id?: string
          is_active?: boolean
          is_favicon?: boolean
          is_print_logo?: boolean
          mime_type?: string
          notes?: string | null
          school_id?: string | null
          uploaded_by?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "logo_versions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      password_change_logs: {
        Row: {
          change_type: string
          changed_at: string
          changed_by: string
          id: string
          school_id: string | null
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          change_type?: string
          changed_at?: string
          changed_by: string
          id?: string
          school_id?: string | null
          target_user_id: string
        }
        Update: {
          change_type?: string
          changed_at?: string
          changed_by?: string
          id?: string
          school_id?: string | null
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_change_logs_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_records: {
        Row: {
          account_number: string | null
          bank_name: string | null
          basic_salary: number
          created_at: string
          created_by: string
          department: string | null
          designation: string | null
          gross_salary: number
          housing_allowance: number
          id: string
          loan_deduction: number
          meal_allowance: number
          month: number
          net_salary: number
          other_allowances: number
          other_deductions: number
          payment_date: string | null
          pension_deduction: number
          portal_role: string
          school_id: string
          staff_name: string
          status: string
          tax_deduction: number
          total_deductions: number
          transport_allowance: number
          updated_at: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          bank_name?: string | null
          basic_salary?: number
          created_at?: string
          created_by: string
          department?: string | null
          designation?: string | null
          gross_salary?: number
          housing_allowance?: number
          id?: string
          loan_deduction?: number
          meal_allowance?: number
          month: number
          net_salary?: number
          other_allowances?: number
          other_deductions?: number
          payment_date?: string | null
          pension_deduction?: number
          portal_role: string
          school_id: string
          staff_name: string
          status?: string
          tax_deduction?: number
          total_deductions?: number
          transport_allowance?: number
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          account_number?: string | null
          bank_name?: string | null
          basic_salary?: number
          created_at?: string
          created_by?: string
          department?: string | null
          designation?: string | null
          gross_salary?: number
          housing_allowance?: number
          id?: string
          loan_deduction?: number
          meal_allowance?: number
          month?: number
          net_salary?: number
          other_allowances?: number
          other_deductions?: number
          payment_date?: string | null
          pension_deduction?: number
          portal_role?: string
          school_id?: string
          staff_name?: string
          status?: string
          tax_deduction?: number
          total_deductions?: number
          transport_allowance?: number
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "payroll_records_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          role: string | null
          school_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          school_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          school_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_records: {
        Row: {
          academic_score: number
          attendance_percentage: number
          behavioral_score: number
          created_at: string
          current_class: string
          id: string
          promoted_at: string | null
          promoted_by: string | null
          promoted_by_name: string | null
          promoted_to_class: string | null
          promotion_method: string
          promotion_status: string
          reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reversed_by_name: string | null
          school_id: string
          session_id: string
          student_id: string
          student_name: string
          teacher_recommendation: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_score?: number
          attendance_percentage?: number
          behavioral_score?: number
          created_at?: string
          current_class: string
          id?: string
          promoted_at?: string | null
          promoted_by?: string | null
          promoted_by_name?: string | null
          promoted_to_class?: string | null
          promotion_method?: string
          promotion_status?: string
          reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          reversed_by_name?: string | null
          school_id: string
          session_id: string
          student_id: string
          student_name: string
          teacher_recommendation?: string | null
          updated_at?: string
        }
        Update: {
          academic_score?: number
          attendance_percentage?: number
          behavioral_score?: number
          created_at?: string
          current_class?: string
          id?: string
          promoted_at?: string | null
          promoted_by?: string | null
          promoted_by_name?: string | null
          promoted_to_class?: string | null
          promotion_method?: string
          promotion_status?: string
          reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          reversed_by_name?: string | null
          school_id?: string
          session_id?: string
          student_id?: string
          student_name?: string
          teacher_recommendation?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_records_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_records_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "promotion_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_records_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "enrolled_students"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_sessions: {
        Row: {
          academic_year: string
          created_at: string
          created_by: string
          id: string
          min_academic_score: number
          min_attendance_percentage: number
          min_behavioral_score: number
          school_id: string
          status: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          created_at?: string
          created_by: string
          id?: string
          min_academic_score?: number
          min_attendance_percentage?: number
          min_behavioral_score?: number
          school_id: string
          status?: string
          term?: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          created_at?: string
          created_by?: string
          id?: string
          min_academic_score?: number
          min_attendance_percentage?: number
          min_behavioral_score?: number
          school_id?: string
          status?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_sessions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          address: string | null
          created_at: string
          domain: string | null
          email: string | null
          id: string
          logo_url: string | null
          max_staff: number | null
          max_students: number | null
          name: string
          phone: string | null
          settings: Json | null
          slug: string
          subscription_plan: string | null
          subscription_status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          domain?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          max_staff?: number | null
          max_students?: number | null
          name: string
          phone?: string | null
          settings?: Json | null
          slug: string
          subscription_plan?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          domain?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          max_staff?: number | null
          max_students?: number | null
          name?: string
          phone?: string | null
          settings?: Json | null
          slug?: string
          subscription_plan?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Relationships: []
      }
      staff_documents: {
        Row: {
          created_at: string
          created_by: string
          document_number: string | null
          document_title: string
          document_type: string
          expiry_date: string | null
          file_name: string | null
          file_size: number | null
          file_url: string | null
          id: string
          is_latest: boolean | null
          issue_date: string | null
          issuing_authority: string | null
          notes: string | null
          parent_document_id: string | null
          school_id: string
          status: string
          updated_at: string
          user_id: string
          version: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          document_number?: string | null
          document_title: string
          document_type: string
          expiry_date?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_latest?: boolean | null
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          parent_document_id?: string | null
          school_id: string
          status?: string
          updated_at?: string
          user_id: string
          version?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string
          document_number?: string | null
          document_title?: string
          document_type?: string
          expiry_date?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_latest?: boolean | null
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          parent_document_id?: string | null
          school_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_documents_parent_document_id_fkey"
            columns: ["parent_document_id"]
            isOneToOne: false
            referencedRelation: "staff_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_documents_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_profiles: {
        Row: {
          alternate_phone: string | null
          bank_account_number: string | null
          bank_name: string | null
          blood_group: string | null
          course_of_study: string | null
          created_at: string
          created_by: string
          date_of_birth: string | null
          date_of_confirmation: string | null
          date_of_employment: string | null
          department: string | null
          designation: string | null
          employment_type: string | null
          first_name: string
          gender: string | null
          genotype: string | null
          highest_qualification: string | null
          id: string
          institution: string | null
          lga: string | null
          marital_status: string | null
          middle_name: string | null
          nationality: string | null
          nhf_id: string | null
          nok_address: string | null
          nok_email: string | null
          nok_name: string | null
          nok_phone: string | null
          nok_relationship: string | null
          pension_id: string | null
          personal_email: string | null
          phone: string | null
          photo_url: string | null
          professional_body: string | null
          religion: string | null
          residential_address: string | null
          salary_grade: string | null
          school_id: string
          staff_id_number: string | null
          state_of_origin: string | null
          surname: string
          tax_id: string | null
          updated_at: string
          user_id: string
          year_of_graduation: string | null
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          blood_group?: string | null
          course_of_study?: string | null
          created_at?: string
          created_by: string
          date_of_birth?: string | null
          date_of_confirmation?: string | null
          date_of_employment?: string | null
          department?: string | null
          designation?: string | null
          employment_type?: string | null
          first_name: string
          gender?: string | null
          genotype?: string | null
          highest_qualification?: string | null
          id?: string
          institution?: string | null
          lga?: string | null
          marital_status?: string | null
          middle_name?: string | null
          nationality?: string | null
          nhf_id?: string | null
          nok_address?: string | null
          nok_email?: string | null
          nok_name?: string | null
          nok_phone?: string | null
          nok_relationship?: string | null
          pension_id?: string | null
          personal_email?: string | null
          phone?: string | null
          photo_url?: string | null
          professional_body?: string | null
          religion?: string | null
          residential_address?: string | null
          salary_grade?: string | null
          school_id: string
          staff_id_number?: string | null
          state_of_origin?: string | null
          surname: string
          tax_id?: string | null
          updated_at?: string
          user_id: string
          year_of_graduation?: string | null
        }
        Update: {
          alternate_phone?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          blood_group?: string | null
          course_of_study?: string | null
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          date_of_confirmation?: string | null
          date_of_employment?: string | null
          department?: string | null
          designation?: string | null
          employment_type?: string | null
          first_name?: string
          gender?: string | null
          genotype?: string | null
          highest_qualification?: string | null
          id?: string
          institution?: string | null
          lga?: string | null
          marital_status?: string | null
          middle_name?: string | null
          nationality?: string | null
          nhf_id?: string | null
          nok_address?: string | null
          nok_email?: string | null
          nok_name?: string | null
          nok_phone?: string | null
          nok_relationship?: string | null
          pension_id?: string | null
          personal_email?: string | null
          phone?: string | null
          photo_url?: string | null
          professional_body?: string | null
          religion?: string | null
          residential_address?: string | null
          salary_grade?: string | null
          school_id?: string
          staff_id_number?: string | null
          state_of_origin?: string | null
          surname?: string
          tax_id?: string | null
          updated_at?: string
          user_id?: string
          year_of_graduation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_profiles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      super_admins: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      timetable_change_log: {
        Row: {
          change_type: string
          changed_by: string | null
          changed_by_name: string | null
          created_at: string
          entry_id: string | null
          id: string
          new_data: Json | null
          previous_data: Json | null
          school_id: string
        }
        ComputedFields: never
        Insert: {
          change_type: string
          changed_by?: string | null
          changed_by_name?: string | null
          created_at?: string
          entry_id?: string | null
          id?: string
          new_data?: Json | null
          previous_data?: Json | null
          school_id: string
        }
        Update: {
          change_type?: string
          changed_by?: string | null
          changed_by_name?: string | null
          created_at?: string
          entry_id?: string | null
          id?: string
          new_data?: Json | null
          previous_data?: Json | null
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "timetable_change_log_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "timetable_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_change_log_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_entries: {
        Row: {
          academic_year: string
          arm: string
          break_label: string | null
          class_name: string
          classroom: string | null
          created_at: string
          created_by: string | null
          day_of_week: string
          end_time: string
          id: string
          is_break: boolean
          level: string
          period_number: number
          school_id: string
          start_time: string
          subject: string | null
          teacher_name: string | null
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          arm?: string
          break_label?: string | null
          class_name: string
          classroom?: string | null
          created_at?: string
          created_by?: string | null
          day_of_week: string
          end_time: string
          id?: string
          is_break?: boolean
          level: string
          period_number: number
          school_id: string
          start_time: string
          subject?: string | null
          teacher_name?: string | null
          term?: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          arm?: string
          break_label?: string | null
          class_name?: string
          classroom?: string | null
          created_at?: string
          created_by?: string | null
          day_of_week?: string
          end_time?: string
          id?: string
          is_break?: boolean
          level?: string
          period_number?: number
          school_id?: string
          start_time?: string
          subject?: string | null
          teacher_name?: string | null
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timetable_entries_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_templates: {
        Row: {
          break_config: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          level: string
          periods_per_day: number
          school_id: string
          subjects_list: NonNullable<Json>
          template_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          break_config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          level: string
          periods_per_day?: number
          school_id: string
          subjects_list?: NonNullable<Json>
          template_name: string
          updated_at?: string
        }
        Update: {
          break_config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          level?: string
          periods_per_day?: number
          school_id?: string
          subjects_list?: NonNullable<Json>
          template_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timetable_templates_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity_logs: {
        Row: {
          action: string
          action_category: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          page_url: string | null
          performed_at: string
          portal: string | null
          school_id: string
          session_id: string | null
          user_agent: string | null
          user_id: string
          user_name: string
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          action_category?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          page_url?: string | null
          performed_at?: string
          portal?: string | null
          school_id: string
          session_id?: string | null
          user_agent?: string | null
          user_id: string
          user_name: string
          user_role?: string | null
        }
        Update: {
          action?: string
          action_category?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          page_url?: string | null
          performed_at?: string
          portal?: string | null
          school_id?: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string
          user_name?: string
          user_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      user_portal_roles: {
        Row: {
          created_at: string
          id: string
          portal_role: Database["public"]["Enums"]["portal_role"]
          school_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          portal_role: Database["public"]["Enums"]["portal_role"]
          school_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          portal_role?: Database["public"]["Enums"]["portal_role"]
          school_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_portal_roles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      user_school_assignments: {
        Row: {
          created_at: string
          id: string
          is_admin: boolean
          role: string
          school_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_admin?: boolean
          role?: string
          school_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_admin?: boolean
          role?: string
          school_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_school_assignments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_bank_accounts: {
        Row: {
          account_name: string
          account_number: string
          bank_name: string
          created_at: string
          id: string
          is_primary: boolean
          school_id: string
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          bank_name: string
          created_at?: string
          id?: string
          is_primary?: boolean
          school_id: string
          user_id: string
          wallet_id: string
        }
        Update: {
          account_name?: string
          account_number?: string
          bank_name?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          school_id?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_bank_accounts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_bank_accounts_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_savings_goals: {
        Row: {
          auto_debit: boolean
          auto_debit_amount: number | null
          auto_debit_frequency: string | null
          child_class: string
          child_name: string
          created_at: string
          current_amount: number
          deadline: string | null
          id: string
          name: string
          school_id: string
          status: string
          target_amount: number
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          auto_debit?: boolean
          auto_debit_amount?: number | null
          auto_debit_frequency?: string | null
          child_class?: string
          child_name?: string
          created_at?: string
          current_amount?: number
          deadline?: string | null
          id?: string
          name: string
          school_id: string
          status?: string
          target_amount?: number
          user_id: string
          wallet_id: string
        }
        Update: {
          auto_debit?: boolean
          auto_debit_amount?: number | null
          auto_debit_frequency?: string | null
          child_class?: string
          child_name?: string
          created_at?: string
          current_amount?: number
          deadline?: string | null
          id?: string
          name?: string
          school_id?: string
          status?: string
          target_amount?: number
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_savings_goals_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_savings_goals_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          category: string
          created_at: string
          description: string
          id: string
          metadata: Json | null
          reference: string
          school_id: string
          status: string
          type: string
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          balance_after?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          metadata?: Json | null
          reference: string
          school_id: string
          status?: string
          type: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          metadata?: Json | null
          reference?: string
          school_id?: string
          status?: string
          type?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          available_balance: number
          created_at: string
          id: string
          locked_balance: number
          pending_balance: number
          school_id: string
          status: string
          updated_at: string
          user_id: string
          wallet_pin_hash: string | null
        }
        ComputedFields: never
        Insert: {
          available_balance?: number
          created_at?: string
          id?: string
          locked_balance?: number
          pending_balance?: number
          school_id: string
          status?: string
          updated_at?: string
          user_id: string
          wallet_pin_hash?: string | null
        }
        Update: {
          available_balance?: number
          created_at?: string
          id?: string
          locked_balance?: number
          pending_balance?: number
          school_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          wallet_pin_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallets_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_submit_expired_assignments: {
        Args: { p_school_id: string }
        Returns: number
      }
      get_user_portal_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["portal_role"][]
      }
      get_user_school_id: { Args: { _user_id: string }; Returns: string }
      get_user_schools: {
        Args: { _user_id: string }
        Returns: {
          is_admin: boolean
          role: string
          school_id: string
          school_logo: string
          school_name: string
          school_slug: string
          subscription_status: Database["public"]["Enums"]["subscription_status"]
        }[]
      }
      has_portal_role: {
        Args: {
          _role: Database["public"]["Enums"]["portal_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_school_admin: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      register_super_admin: {
        Args: { _email: string; _name: string; _user_id: string }
        Returns: boolean
      }
      user_belongs_to_school: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_chat_participant: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_chat_school_admin: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      user_shares_school_with: {
        Args: { _target_user_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      portal_role:
        | "parent"
        | "student"
        | "teacher"
        | "librarian"
        | "bursar"
        | "accountant"
        | "hod"
        | "principal"
        | "admin"
        | "hr"
        | "examination_officer"
        | "vice_principal"
        | "ministry_of_education"
      subscription_status: "trial" | "active" | "suspended" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      portal_role: [
        "parent",
        "student",
        "teacher",
        "librarian",
        "bursar",
        "accountant",
        "hod",
        "principal",
        "admin",
        "hr",
        "examination_officer",
        "vice_principal",
        "ministry_of_education",
      ],
      subscription_status: ["trial", "active", "suspended", "cancelled"],
    },
  },
} as const
