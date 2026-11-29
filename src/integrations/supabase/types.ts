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
      appointments: {
        Row: {
          created_at: string
          facility_id: string
          id: string
          status: string
          user_id: string
          visit_date: string
          visit_time: string
        }
        Insert: {
          created_at?: string
          facility_id: string
          id?: string
          status?: string
          user_id: string
          visit_date: string
          visit_time: string
        }
        Update: {
          created_at?: string
          facility_id?: string
          id?: string
          status?: string
          user_id?: string
          visit_date?: string
          visit_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          completed_qty: number
          created_at: string
          id: string
          note: string | null
          order_id: string
          quantity: number
          rate_per_unit: number
          status: string
          updated_at: string
          worker_id: string
        }
        Insert: {
          completed_qty?: number
          created_at?: string
          id?: string
          note?: string | null
          order_id: string
          quantity: number
          rate_per_unit: number
          status?: string
          updated_at?: string
          worker_id: string
        }
        Update: {
          completed_qty?: number
          created_at?: string
          id?: string
          note?: string | null
          order_id?: string
          quantity?: number
          rate_per_unit?: number
          status?: string
          updated_at?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      facilities: {
        Row: {
          area: string
          available: boolean
          distance_km: number
          documents: string
          hours: string
          id: string
          kind: string
          name: string
          postal_code: string | null
          services: string[]
          source: string
          synthetic: boolean
          transport: string | null
          verification_status: string
          verified_at: string | null
        }
        Insert: {
          area: string
          available?: boolean
          distance_km: number
          documents: string
          hours: string
          id: string
          kind: string
          name: string
          postal_code?: string | null
          services: string[]
          source: string
          synthetic?: boolean
          transport?: string | null
          verification_status?: string
          verified_at?: string | null
        }
        Update: {
          area?: string
          available?: boolean
          distance_km?: number
          documents?: string
          hours?: string
          id?: string
          kind?: string
          name?: string
          postal_code?: string | null
          services?: string[]
          source?: string
          synthetic?: boolean
          transport?: string | null
          verification_status?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      language_datasets: {
        Row: {
          created_at: string
          id: string
          language: string
          license: string
          name: string
          records: number
          source_url: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          language: string
          license: string
          name: string
          records: number
          source_url: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string
          license?: string
          name?: string
          records?: number
          source_url?: string
          status?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          appointment_id: string
          created_at: string
          id: string
          message: string
          user_id: string
        }
        Insert: {
          appointment_id: string
          created_at?: string
          id?: string
          message: string
          user_id: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      operations: {
        Row: {
          arguments: Json
          created_at: string
          id: string
          kind: string
          result: Json | null
          status: string
          user_id: string
        }
        Insert: {
          arguments: Json
          created_at?: string
          id?: string
          kind: string
          result?: Json | null
          status?: string
          user_id: string
        }
        Update: {
          arguments?: Json
          created_at?: string
          id?: string
          kind?: string
          result?: Json | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          area: string
          budget_per_unit: number
          completed_qty: number
          created_at: string
          deadline: string
          id: string
          is_demo: boolean
          language: string
          own_capacity_per_day: number
          product: string
          quality_level: number
          quantity: number
          skill: string
          status: string
          user_id: string | null
        }
        Insert: {
          area?: string
          budget_per_unit: number
          completed_qty?: number
          created_at?: string
          deadline: string
          id?: string
          is_demo?: boolean
          language?: string
          own_capacity_per_day?: number
          product: string
          quality_level?: number
          quantity: number
          skill: string
          status?: string
          user_id?: string | null
        }
        Update: {
          area?: string
          budget_per_unit?: number
          completed_qty?: number
          created_at?: string
          deadline?: string
          id?: string
          is_demo?: boolean
          language?: string
          own_capacity_per_day?: number
          product?: string
          quality_level?: number
          quantity?: number
          skill?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          facility_id: string
          role: string
          user_id: string
        }
        Insert: {
          facility_id: string
          role: string
          user_id: string
        }
        Update: {
          facility_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      workers: {
        Row: {
          area: string
          capacity_per_day: number
          current_load: number
          id: string
          languages: string[]
          name: string
          quality_level: number
          rate_per_unit: number
          recent_opportunities: number
          skills: string[]
          synthetic: boolean
          verified: boolean
        }
        Insert: {
          area: string
          capacity_per_day: number
          current_load?: number
          id: string
          languages: string[]
          name: string
          quality_level?: number
          rate_per_unit: number
          recent_opportunities?: number
          skills: string[]
          synthetic?: boolean
          verified?: boolean
        }
        Update: {
          area?: string
          capacity_per_day?: number
          current_load?: number
          id?: string
          languages?: string[]
          name?: string
          quality_level?: number
          rate_per_unit?: number
          recent_opportunities?: number
          skills?: string[]
          synthetic?: boolean
          verified?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_health_operation: {
        Args: { p_operation_id: string }
        Returns: Json
      }
      copy_sample_order: { Args: never; Returns: string }
      prepare_health_operation: {
        Args: { p_arguments: Json; p_kind: string }
        Returns: string
      }
      propose_assignments: {
        Args: { p_items: Json; p_order_id: string }
        Returns: number
      }
      release_assignment: {
        Args: { p_id: string; p_keep: number }
        Returns: number
      }
      report_assignment_progress: {
        Args: {
          p_completed: number
          p_delayed: boolean
          p_id: string
          p_note: string
        }
        Returns: string
      }
      respond_assignment: {
        Args: { p_accept: boolean; p_id: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
