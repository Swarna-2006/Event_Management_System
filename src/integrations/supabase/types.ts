export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      analytics: {
        Row: {
          event_id: string | null
          id: string
          metric_name: string
          metric_value: number
          recorded_at: string | null
          recorded_by: string | null
        }
        Insert: {
          event_id?: string | null
          id?: string
          metric_name: string
          metric_value: number
          recorded_at?: string | null
          recorded_by?: string | null
        }
        Update: {
          event_id?: string | null
          id?: string
          metric_name?: string
          metric_value?: number
          recorded_at?: string | null
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      budget: {
        Row: {
          amount: number
          category: Database["public"]["Enums"]["budget_category"]
          created_at: string | null
          created_by: string | null
          description: string | null
          event_id: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          category: Database["public"]["Enums"]["budget_category"]
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_id?: string | null
          id?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          category?: Database["public"]["Enums"]["budget_category"]
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_id?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      collaborations: {
        Row: {
          collaboration_type: string
          company_name: string
          created_at: string
          created_by: string | null
          event_name: string
          has_mou: boolean
          id: string
          proof_file_url: string | null
          purpose: string | null
          updated_at: string
        }
        Insert: {
          collaboration_type: string
          company_name: string
          created_at?: string
          created_by?: string | null
          event_name: string
          has_mou?: boolean
          id?: string
          proof_file_url?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Update: {
          collaboration_type?: string
          company_name?: string
          created_at?: string
          created_by?: string | null
          event_name?: string
          has_mou?: boolean
          id?: string
          proof_file_url?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          category: Database["public"]["Enums"]["event_category"]
          created_at: string | null
          created_by: string | null
          date: string
          department: string | null
          description: string | null
          faculty_name: string | null
          id: string
          semester: Database["public"]["Enums"]["semester_type"] | null
          sponsors: string | null
          status: Database["public"]["Enums"]["event_status"] | null
          time: string
          title: string
          type: Database["public"]["Enums"]["event_type"]
          updated_at: string | null
          venue: string
        }
        Insert: {
          category: Database["public"]["Enums"]["event_category"]
          created_at?: string | null
          created_by?: string | null
          date: string
          department?: string | null
          description?: string | null
          faculty_name?: string | null
          id?: string
          semester?: Database["public"]["Enums"]["semester_type"] | null
          sponsors?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          time: string
          title: string
          type?: Database["public"]["Enums"]["event_type"]
          updated_at?: string | null
          venue: string
        }
        Update: {
          category?: Database["public"]["Enums"]["event_category"]
          created_at?: string | null
          created_by?: string | null
          date?: string
          department?: string | null
          description?: string | null
          faculty_name?: string | null
          id?: string
          semester?: Database["public"]["Enums"]["semester_type"] | null
          sponsors?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          time?: string
          title?: string
          type?: Database["public"]["Enums"]["event_type"]
          updated_at?: string | null
          venue?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          department: string | null
          full_name: string | null
          id: string
          role: string | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          created_at?: string | null
          department?: string | null
          full_name?: string | null
          id: string
          role?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      sponsors: {
        Row: {
          amount: number
          company_name: string
          created_at: string | null
          created_by: string | null
          date: string
          department: string | null
          event_sponsored: string
          goodies_count: number | null
          goodies_list: string | null
          id: string
          proof_file_url: string | null
          type: Database["public"]["Enums"]["sponsorship_type"]
          updated_at: string | null
        }
        Insert: {
          amount: number
          company_name: string
          created_at?: string | null
          created_by?: string | null
          date: string
          department?: string | null
          event_sponsored: string
          goodies_count?: number | null
          goodies_list?: string | null
          id?: string
          proof_file_url?: string | null
          type: Database["public"]["Enums"]["sponsorship_type"]
          updated_at?: string | null
        }
        Update: {
          amount?: number
          company_name?: string
          created_at?: string | null
          created_by?: string | null
          date?: string
          department?: string | null
          event_sponsored?: string
          goodies_count?: number | null
          goodies_list?: string | null
          id?: string
          proof_file_url?: string | null
          type?: Database["public"]["Enums"]["sponsorship_type"]
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      budget_category:
        | "kits"
        | "communication"
        | "accessories"
        | "mementos"
        | "refreshments"
        | "others"
      event_category:
        | "technical"
        | "cultural"
        | "sports"
        | "academic"
        | "social"
        | "student"
        | "faculty"
        | "both"
      event_status: "upcoming" | "ongoing" | "completed" | "cancelled"
      event_type: "cultural" | "sports" | "workshop" | "seminar" | "competition"
      semester_type: "even" | "odd"
      sponsorship_type: "platinum" | "gold" | "silver" | "bronze"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "moderator", "user"],
      budget_category: [
        "kits",
        "communication",
        "accessories",
        "mementos",
        "refreshments",
        "others",
      ],
      event_category: [
        "technical",
        "cultural",
        "sports",
        "academic",
        "social",
        "student",
        "faculty",
        "both",
      ],
      event_status: ["upcoming", "ongoing", "completed", "cancelled"],
      event_type: ["cultural", "sports", "workshop", "seminar", "competition"],
      semester_type: ["even", "odd"],
      sponsorship_type: ["platinum", "gold", "silver", "bronze"],
    },
  },
} as const
