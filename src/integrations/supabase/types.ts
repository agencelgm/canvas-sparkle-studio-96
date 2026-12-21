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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ab_events: {
        Row: {
          created_at: string
          event_type: string
          experiment_id: string
          id: string
          variant: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          experiment_id: string
          id?: string
          variant: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          experiment_id?: string
          id?: string
          variant?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ab_events_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "ab_experiments"
            referencedColumns: ["id"]
          },
        ]
      }
      ab_experiments: {
        Row: {
          ai_rationale: string | null
          created_at: string
          decision_reason: string | null
          ended_at: string | null
          final_stats: NonNullable<Json>
          id: string
          name: string
          page_key: string
          started_at: string | null
          status: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          ai_rationale?: string | null
          created_at?: string
          decision_reason?: string | null
          ended_at?: string | null
          final_stats?: NonNullable<Json>
          id?: string
          name: string
          page_key: string
          started_at?: string | null
          status?: string
          winner?: string | null
        }
        Update: {
          ai_rationale?: string | null
          created_at?: string
          decision_reason?: string | null
          ended_at?: string | null
          final_stats?: NonNullable<Json>
          id?: string
          name?: string
          page_key?: string
          started_at?: string | null
          status?: string
          winner?: string | null
        }
        Relationships: []
      }
      ab_variants: {
        Row: {
          change_description: string
          content: NonNullable<Json>
          experiment_id: string
          id: string
          label: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          change_description?: string
          content?: NonNullable<Json>
          experiment_id: string
          id?: string
          label: string
          variant: string
        }
        Update: {
          change_description?: string
          content?: NonNullable<Json>
          experiment_id?: string
          id?: string
          label?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "ab_variants_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "ab_experiments"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category_id: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          service: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          service?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          service?: string | null
        }
        Relationships: []
      }
      demandes_services: {
        Row: {
          created_at: string
          email: string | null
          id: string
          nom: string | null
          pack_selectionne: string | null
          reponses: Json | null
          type: string
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          nom?: string | null
          pack_selectionne?: string | null
          reponses?: Json | null
          type: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          nom?: string | null
          pack_selectionne?: string | null
          reponses?: Json | null
          type?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      lead_agence_submissions: {
        Row: {
          created_at: string
          email: string | null
          form_id: string | null
          id: string
          nom: string | null
          payload: NonNullable<Json>
          source_page: string | null
          telephone: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          form_id?: string | null
          id?: string
          nom?: string | null
          payload?: NonNullable<Json>
          source_page?: string | null
          telephone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          form_id?: string | null
          id?: string
          nom?: string | null
          payload?: NonNullable<Json>
          source_page?: string | null
          telephone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      qualification_submissions: {
        Row: {
          anchor_reaction: string | null
          answers: NonNullable<Json>
          budget_band: string | null
          budget_normalized: number
          budget_raw: string
          can_invest_10000_daily: boolean | null
          can_invest_minimum: boolean
          coherence_flags: string[] | null
          coherence_score: number | null
          company_name: string | null
          created_at: string
          daily_ad_budget_ready_5k: boolean | null
          eligibility_status: string
          email: string
          fb_status: string | null
          ghl_status: string | null
          has_business: boolean
          has_invested_marketing: boolean | null
          hub_task_status: string | null
          id: string
          industry: string
          location: string
          monthly_revenue_band: string | null
          name: string
          objective_90_days: string
          past_marketing_budget_normalized: number | null
          past_marketing_budget_raw: string | null
          past_marketing_result: string | null
          phone: string
          qualified: boolean | null
          score: number | null
          service: string
          source_page: string | null
          team_size_band: string | null
          utm: NonNullable<Json>
          variant: string | null
          website_or_social: string | null
        }
        ComputedFields: never
        Insert: {
          anchor_reaction?: string | null
          answers?: NonNullable<Json>
          budget_band?: string | null
          budget_normalized: number
          budget_raw: string
          can_invest_10000_daily?: boolean | null
          can_invest_minimum?: boolean
          coherence_flags?: string[] | null
          coherence_score?: number | null
          company_name?: string | null
          created_at?: string
          daily_ad_budget_ready_5k?: boolean | null
          eligibility_status?: string
          email: string
          fb_status?: string | null
          ghl_status?: string | null
          has_business: boolean
          has_invested_marketing?: boolean | null
          hub_task_status?: string | null
          id?: string
          industry: string
          location: string
          monthly_revenue_band?: string | null
          name: string
          objective_90_days: string
          past_marketing_budget_normalized?: number | null
          past_marketing_budget_raw?: string | null
          past_marketing_result?: string | null
          phone: string
          qualified?: boolean | null
          score?: number | null
          service: string
          source_page?: string | null
          team_size_band?: string | null
          utm?: NonNullable<Json>
          variant?: string | null
          website_or_social?: string | null
        }
        Update: {
          anchor_reaction?: string | null
          answers?: NonNullable<Json>
          budget_band?: string | null
          budget_normalized?: number
          budget_raw?: string
          can_invest_10000_daily?: boolean | null
          can_invest_minimum?: boolean
          coherence_flags?: string[] | null
          coherence_score?: number | null
          company_name?: string | null
          created_at?: string
          daily_ad_budget_ready_5k?: boolean | null
          eligibility_status?: string
          email?: string
          fb_status?: string | null
          ghl_status?: string | null
          has_business?: boolean
          has_invested_marketing?: boolean | null
          hub_task_status?: string | null
          id?: string
          industry?: string
          location?: string
          monthly_revenue_band?: string | null
          name?: string
          objective_90_days?: string
          past_marketing_budget_normalized?: number | null
          past_marketing_budget_raw?: string | null
          past_marketing_result?: string | null
          phone?: string
          qualified?: boolean | null
          score?: number | null
          service?: string
          source_page?: string | null
          team_size_band?: string | null
          utm?: NonNullable<Json>
          variant?: string | null
          website_or_social?: string | null
        }
        Relationships: []
      }
      systeme_test_submissions: {
        Row: {
          activity: string
          can_pay_salary: string
          company: string
          created_at: string
          decision_maker: string
          email: string
          fb_status: string | null
          first_name: string
          full_name: string
          ghl_status: string | null
          hub_task_status: string | null
          id: string
          last_name: string
          monthly_revenue: string
          others_to_consult: string
          page_url: string | null
          phone: string
          qualified: boolean
          team_size: string
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          activity: string
          can_pay_salary: string
          company: string
          created_at?: string
          decision_maker: string
          email: string
          fb_status?: string | null
          first_name: string
          full_name: string
          ghl_status?: string | null
          hub_task_status?: string | null
          id?: string
          last_name: string
          monthly_revenue: string
          others_to_consult: string
          page_url?: string | null
          phone: string
          qualified?: boolean
          team_size: string
          utm?: NonNullable<Json>
        }
        Update: {
          activity?: string
          can_pay_salary?: string
          company?: string
          created_at?: string
          decision_maker?: string
          email?: string
          fb_status?: string | null
          first_name?: string
          full_name?: string
          ghl_status?: string | null
          hub_task_status?: string | null
          id?: string
          last_name?: string
          monthly_revenue?: string
          others_to_consult?: string
          page_url?: string | null
          phone?: string
          qualified?: boolean
          team_size?: string
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      ab_stats: {
        Args: { _experiment_id: string }
        Returns: {
          event_type: string
          n: number
          variant: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
