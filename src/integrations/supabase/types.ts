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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audits: {
        Row: {
          accessibility_score: number | null
          audits_raw: Json | null
          best_practices_score: number | null
          business_opportunities: Json | null
          categories_raw: Json | null
          cls: number | null
          completed_at: string | null
          content_findings: Json | null
          conversion_findings: Json | null
          created_at: string
          design_findings: Json | null
          desktop_raw: Json | null
          desktop_score: number | null
          diagnostics: Json | null
          environment: Json | null
          error_message: string | null
          failed_audits: Json | null
          fcp_ms: number | null
          fetch_time: string | null
          final_screenshot: string | null
          html_excerpt: string | null
          id: string
          is_public: boolean | null
          issues: Json
          lcp_ms: number | null
          lead_id: string
          lighthouse_version: string | null
          meta_description: string | null
          mobile_raw: Json | null
          mobile_score: number | null
          model: string | null
          normalized_url: string | null
          opportunities: Json | null
          owner_id: string
          page_title: string | null
          pagespeed_json: Json | null
          pagespeed_verify_url: string | null
          passed_audits: Json | null
          performance_score: number | null
          public_report_slug: string | null
          raw_html_excerpt: string | null
          recommendations: Json | null
          recommended_services: Json | null
          score: number | null
          seo_findings: Json | null
          seo_score: number | null
          server_response_ms: number | null
          source_trigger: string | null
          speed_index_ms: number | null
          started_at: string | null
          status: string | null
          strategy: string | null
          summary: string | null
          tbt_ms: number | null
          technical_findings: Json | null
          top_issues: Json | null
          top_priority_issues: Json | null
          tti_ms: number | null
          website_url: string | null
        }
        Insert: {
          accessibility_score?: number | null
          audits_raw?: Json | null
          best_practices_score?: number | null
          business_opportunities?: Json | null
          categories_raw?: Json | null
          cls?: number | null
          completed_at?: string | null
          content_findings?: Json | null
          conversion_findings?: Json | null
          created_at?: string
          design_findings?: Json | null
          desktop_raw?: Json | null
          desktop_score?: number | null
          diagnostics?: Json | null
          environment?: Json | null
          error_message?: string | null
          failed_audits?: Json | null
          fcp_ms?: number | null
          fetch_time?: string | null
          final_screenshot?: string | null
          html_excerpt?: string | null
          id?: string
          is_public?: boolean | null
          issues?: Json
          lcp_ms?: number | null
          lead_id: string
          lighthouse_version?: string | null
          meta_description?: string | null
          mobile_raw?: Json | null
          mobile_score?: number | null
          model?: string | null
          normalized_url?: string | null
          opportunities?: Json | null
          owner_id: string
          page_title?: string | null
          pagespeed_json?: Json | null
          pagespeed_verify_url?: string | null
          passed_audits?: Json | null
          performance_score?: number | null
          public_report_slug?: string | null
          raw_html_excerpt?: string | null
          recommendations?: Json | null
          recommended_services?: Json | null
          score?: number | null
          seo_findings?: Json | null
          seo_score?: number | null
          server_response_ms?: number | null
          source_trigger?: string | null
          speed_index_ms?: number | null
          started_at?: string | null
          status?: string | null
          strategy?: string | null
          summary?: string | null
          tbt_ms?: number | null
          technical_findings?: Json | null
          top_issues?: Json | null
          top_priority_issues?: Json | null
          tti_ms?: number | null
          website_url?: string | null
        }
        Update: {
          accessibility_score?: number | null
          audits_raw?: Json | null
          best_practices_score?: number | null
          business_opportunities?: Json | null
          categories_raw?: Json | null
          cls?: number | null
          completed_at?: string | null
          content_findings?: Json | null
          conversion_findings?: Json | null
          created_at?: string
          design_findings?: Json | null
          desktop_raw?: Json | null
          desktop_score?: number | null
          diagnostics?: Json | null
          environment?: Json | null
          error_message?: string | null
          failed_audits?: Json | null
          fcp_ms?: number | null
          fetch_time?: string | null
          final_screenshot?: string | null
          html_excerpt?: string | null
          id?: string
          is_public?: boolean | null
          issues?: Json
          lcp_ms?: number | null
          lead_id?: string
          lighthouse_version?: string | null
          meta_description?: string | null
          mobile_raw?: Json | null
          mobile_score?: number | null
          model?: string | null
          normalized_url?: string | null
          opportunities?: Json | null
          owner_id?: string
          page_title?: string | null
          pagespeed_json?: Json | null
          pagespeed_verify_url?: string | null
          passed_audits?: Json | null
          performance_score?: number | null
          public_report_slug?: string | null
          raw_html_excerpt?: string | null
          recommendations?: Json | null
          recommended_services?: Json | null
          score?: number | null
          seo_findings?: Json | null
          seo_score?: number | null
          server_response_ms?: number | null
          source_trigger?: string | null
          speed_index_ms?: number | null
          started_at?: string | null
          status?: string | null
          strategy?: string | null
          summary?: string | null
          tbt_ms?: number | null
          technical_findings?: Json | null
          top_issues?: Json | null
          top_priority_issues?: Json | null
          tti_ms?: number | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audits_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      email_events: {
        Row: {
          id: string
          lead_id: string | null
          occurred_at: string
          owner_id: string
          payload: Json | null
          proposal_id: string | null
          type: Database["public"]["Enums"]["email_event_type"]
        }
        Insert: {
          id?: string
          lead_id?: string | null
          occurred_at?: string
          owner_id: string
          payload?: Json | null
          proposal_id?: string | null
          type: Database["public"]["Enums"]["email_event_type"]
        }
        Update: {
          id?: string
          lead_id?: string | null
          occurred_at?: string
          owner_id?: string
          payload?: Json | null
          proposal_id?: string | null
          type?: Database["public"]["Enums"]["email_event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          audit_status: string
          company: string | null
          created_at: string
          email: string
          id: string
          last_audit_completed_at: string | null
          last_audit_started_at: string | null
          last_audited_at: string | null
          last_contacted_at: string | null
          latest_audit_id: string | null
          name: string | null
          notes: string | null
          owner_id: string
          phone: string | null
          score: number | null
          status: Database["public"]["Enums"]["lead_status"]
          unsubscribe_token: string
          updated_at: string
          website: string | null
        }
        Insert: {
          audit_status?: string
          company?: string | null
          created_at?: string
          email: string
          id?: string
          last_audit_completed_at?: string | null
          last_audit_started_at?: string | null
          last_audited_at?: string | null
          last_contacted_at?: string | null
          latest_audit_id?: string | null
          name?: string | null
          notes?: string | null
          owner_id: string
          phone?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["lead_status"]
          unsubscribe_token?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          audit_status?: string
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          last_audit_completed_at?: string | null
          last_audit_started_at?: string | null
          last_audited_at?: string | null
          last_contacted_at?: string | null
          latest_audit_id?: string | null
          name?: string | null
          notes?: string | null
          owner_id?: string
          phone?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["lead_status"]
          unsubscribe_token?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_latest_audit_fk"
            columns: ["latest_audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company: string | null
          created_at: string
          full_name: string | null
          id: string
          sender_email: string | null
          sender_name: string | null
          signature: string | null
          timezone: string | null
          updated_at: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          sender_email?: string | null
          sender_name?: string | null
          signature?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          sender_email?: string | null
          sender_name?: string | null
          signature?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      proposals: {
        Row: {
          approved_at: string | null
          audit_id: string | null
          body_html: string
          body_md: string
          created_at: string
          error: string | null
          follow_up_step: number | null
          followup_stage: number
          id: string
          is_follow_up: boolean
          lead_id: string
          owner_id: string
          parent_proposal_id: string | null
          quality_breakdown: Json | null
          quality_score: number | null
          resend_id: string | null
          scheduled_for: string | null
          selected_subject: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["proposal_status"]
          subject: string
          subject_options: Json | null
          subject_score_reason: string | null
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          audit_id?: string | null
          body_html: string
          body_md: string
          created_at?: string
          error?: string | null
          follow_up_step?: number | null
          followup_stage?: number
          id?: string
          is_follow_up?: boolean
          lead_id: string
          owner_id: string
          parent_proposal_id?: string | null
          quality_breakdown?: Json | null
          quality_score?: number | null
          resend_id?: string | null
          scheduled_for?: string | null
          selected_subject?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["proposal_status"]
          subject: string
          subject_options?: Json | null
          subject_score_reason?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          audit_id?: string | null
          body_html?: string
          body_md?: string
          created_at?: string
          error?: string | null
          follow_up_step?: number | null
          followup_stage?: number
          id?: string
          is_follow_up?: boolean
          lead_id?: string
          owner_id?: string
          parent_proposal_id?: string | null
          quality_breakdown?: Json | null
          quality_score?: number | null
          resend_id?: string | null
          scheduled_for?: string | null
          selected_subject?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["proposal_status"]
          subject?: string
          subject_options?: Json | null
          subject_score_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposals_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_parent_proposal_id_fkey"
            columns: ["parent_proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          brand_color: string | null
          created_at: string
          daily_send_cap: number
          follow_up_days: number[]
          owner_id: string
          send_window_end: number
          send_window_start: number
          signature: string | null
          updated_at: string
          weekends_enabled: boolean
        }
        Insert: {
          brand_color?: string | null
          created_at?: string
          daily_send_cap?: number
          follow_up_days?: number[]
          owner_id: string
          send_window_end?: number
          send_window_start?: number
          signature?: string | null
          updated_at?: string
          weekends_enabled?: boolean
        }
        Update: {
          brand_color?: string | null
          created_at?: string
          daily_send_cap?: number
          follow_up_days?: number[]
          owner_id?: string
          send_window_end?: number
          send_window_start?: number
          signature?: string | null
          updated_at?: string
          weekends_enabled?: boolean
        }
        Relationships: []
      }
      templates: {
        Row: {
          body_md: string
          created_at: string
          id: string
          is_default: boolean
          name: string
          owner_id: string
          subject: string
          updated_at: string
          variables: Json
        }
        Insert: {
          body_md: string
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          owner_id: string
          subject: string
          updated_at?: string
          variables?: Json
        }
        Update: {
          body_md?: string
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          owner_id?: string
          subject?: string
          updated_at?: string
          variables?: Json
        }
        Relationships: []
      }
      unsubscribes: {
        Row: {
          created_at: string
          email: string
          id: string
          lead_id: string | null
          owner_id: string | null
          reason: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          lead_id?: string | null
          owner_id?: string | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          lead_id?: string | null
          owner_id?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "unsubscribes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      app_role: "admin" | "user"
      email_event_type:
        | "queued"
        | "sent"
        | "delivered"
        | "bounced"
        | "opened"
        | "clicked"
        | "replied"
        | "unsubscribed"
        | "failed"
      follow_up_status: "pending" | "sent" | "cancelled" | "failed"
      lead_status:
        | "new"
        | "audited"
        | "proposed"
        | "contacted"
        | "replied"
        | "won"
        | "lost"
        | "unsubscribed"
      proposal_status:
        | "draft"
        | "approved"
        | "scheduled"
        | "sent"
        | "failed"
        | "cancelled"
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
      app_role: ["admin", "user"],
      email_event_type: [
        "queued",
        "sent",
        "delivered",
        "bounced",
        "opened",
        "clicked",
        "replied",
        "unsubscribed",
        "failed",
      ],
      follow_up_status: ["pending", "sent", "cancelled", "failed"],
      lead_status: [
        "new",
        "audited",
        "proposed",
        "contacted",
        "replied",
        "won",
        "lost",
        "unsubscribed",
      ],
      proposal_status: [
        "draft",
        "approved",
        "scheduled",
        "sent",
        "failed",
        "cancelled",
      ],
    },
  },
} as const
