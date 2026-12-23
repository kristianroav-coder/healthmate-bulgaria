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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      clinical_record_versions: {
        Row: {
          changed_at: string
          changed_by: string
          id: string
          reason: string
          record_id: string
          revision: number
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by: string
          id?: string
          reason?: string
          record_id: string
          revision: number
          snapshot: NonNullable<Json>
        }
        Update: {
          changed_at?: string
          changed_by?: string
          id?: string
          reason?: string
          record_id?: string
          revision?: number
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "clinical_record_versions_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "clinical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_records: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          finalized_at: string | null
          id: string
          kind: string
          owner_id: string
          patient_id: string | null
          related_id: string | null
          revision: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          finalized_at?: string | null
          id?: string
          kind: string
          owner_id: string
          patient_id?: string | null
          related_id?: string | null
          revision?: number
          status: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          finalized_at?: string | null
          id?: string
          kind?: string
          owner_id?: string
          patient_id?: string | null
          related_id?: string | null
          revision?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinical_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_records_related_id_fkey"
            columns: ["related_id"]
            isOneToOne: false
            referencedRelation: "clinical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      module_records: {
        Row: {
          created_at: string
          created_by: string
          data: NonNullable<Json>
          id: string
          module: string
          patient_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          data?: NonNullable<Json>
          id?: string
          module: string
          patient_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          data?: NonNullable<Json>
          id?: string
          module?: string
          patient_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address: string
          age_override: number | null
          age_recorded_on: string | null
          allergies: string
          birth_date: string
          blood_type: string
          city: string
          code: string
          created_at: string
          egn: string
          email: string
          first_name: string
          gp: string
          grade: string | null
          id: string
          insured: boolean
          insurer: string
          is_student: boolean
          last_name: string
          middle_name: string
          phone: string
          school_location: string | null
          school_name: string | null
          sex: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          age_override?: number | null
          age_recorded_on?: string | null
          allergies?: string
          birth_date: string
          blood_type?: string
          city?: string
          code?: string
          created_at?: string
          egn: string
          email?: string
          first_name: string
          gp?: string
          grade?: string | null
          id?: string
          insured?: boolean
          insurer?: string
          is_student?: boolean
          last_name: string
          middle_name?: string
          phone?: string
          school_location?: string | null
          school_name?: string | null
          sex?: string
        }
        Update: {
          address?: string
          age_override?: number | null
          age_recorded_on?: string | null
          allergies?: string
          birth_date?: string
          blood_type?: string
          city?: string
          code?: string
          created_at?: string
          egn?: string
          email?: string
          first_name?: string
          gp?: string
          grade?: string | null
          id?: string
          insured?: boolean
          insurer?: string
          is_student?: boolean
          last_name?: string
          middle_name?: string
          phone?: string
          school_location?: string | null
          school_name?: string | null
          sex?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          position: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          full_name: string
          id: string
          position?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          position?: string
        }
        Relationships: []
      }
      school_notes: {
        Row: {
          absence_from: string | null
          absence_to: string | null
          allergies: string
          conclusion: string
          created_at: string
          created_by: string | null
          diseases: string
          doctor: string
          grade: string
          height_cm: number | null
          id: string
          note_date: string
          note_type: string
          patient_id: string
          pe_group: string
          school_location: string
          school_name: string
          vaccinations: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          absence_from?: string | null
          absence_to?: string | null
          allergies?: string
          conclusion?: string
          created_at?: string
          created_by?: string | null
          diseases?: string
          doctor?: string
          grade?: string
          height_cm?: number | null
          id?: string
          note_date?: string
          note_type?: string
          patient_id: string
          pe_group?: string
          school_location?: string
          school_name?: string
          vaccinations?: string
          weight_kg?: number | null
        }
        Update: {
          absence_from?: string | null
          absence_to?: string | null
          allergies?: string
          conclusion?: string
          created_at?: string
          created_by?: string | null
          diseases?: string
          doctor?: string
          grade?: string
          height_cm?: number | null
          id?: string
          note_date?: string
          note_type?: string
          patient_id?: string
          pe_group?: string
          school_location?: string
          school_name?: string
          vaccinations?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "school_notes_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          institution_type: string
          mon_id: string
          name: string
          region: string
          town: string
        }
        ComputedFields: never
        Insert: {
          institution_type?: string
          mon_id: string
          name: string
          region?: string
          town?: string
        }
        Update: {
          institution_type?: string
          mon_id?: string
          name?: string
          region?: string
          town?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visits: {
        Row: {
          blood_pressure: string
          complaints: string
          created_at: string
          created_by: string | null
          department: string
          diagnosis: string
          doctor: string
          final_notes: string
          height_cm: number | null
          icd: string
          id: string
          notes: string
          patient_id: string
          pulse: number | null
          temperature: number | null
          visit_date: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          blood_pressure?: string
          complaints?: string
          created_at?: string
          created_by?: string | null
          department?: string
          diagnosis?: string
          doctor?: string
          final_notes?: string
          height_cm?: number | null
          icd?: string
          id?: string
          notes?: string
          patient_id: string
          pulse?: number | null
          temperature?: number | null
          visit_date?: string
          weight_kg?: number | null
        }
        Update: {
          blood_pressure?: string
          complaints?: string
          created_at?: string
          created_by?: string | null
          department?: string
          diagnosis?: string
          doctor?: string
          final_notes?: string
          height_cm?: number | null
          icd?: string
          id?: string
          notes?: string
          patient_id?: string
          pulse?: number | null
          temperature?: number | null
          visit_date?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "doctor" | "nurse" | "registrar"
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
      app_role: ["admin", "doctor", "nurse", "registrar"],
    },
  },
} as const
