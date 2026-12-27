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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      booking_settings: {
        Row: {
          id: boolean
          last_arrival: string
          opens_at: string
          turn_minutes: number
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          last_arrival: string
          opens_at: string
          turn_minutes?: number
        }
        Update: {
          id?: boolean
          last_arrival?: string
          opens_at?: string
          turn_minutes?: number
        }
        Relationships: []
      }
      dining_tables: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          location: string
          name: string
          photo_path: string | null
          seats: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string
          name: string
          photo_path?: string | null
          seats: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string
          name?: string
          photo_path?: string | null
          seats?: number
        }
        Relationships: []
      }
      lucky_fridays: {
        Row: {
          created_at: string
          id: string
          repeats: string
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          repeats?: string
          starts_on: string
        }
        Update: {
          created_at?: string
          id?: string
          repeats?: string
          starts_on?: string
        }
        Relationships: []
      }
      lucky_winners: {
        Row: {
          created_at: string
          draw_date: string
          drawn_by: string
          guest_name: string | null
          id: string
          table_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draw_date: string
          drawn_by: string
          guest_name?: string | null
          id?: string
          table_id: string
          table_name: string
        }
        Update: {
          created_at?: string
          draw_date?: string
          drawn_by?: string
          guest_name?: string | null
          id?: string
          table_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "lucky_winners_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "dining_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          bundled_photo: string | null
          category: string
          created_at: string
          description: string
          dietary: string
          id: string
          is_available: boolean
          name: string
          photo_path: string | null
          price: number
          sort_order: number
          spice: string
        }
        ComputedFields: never
        Insert: {
          bundled_photo?: string | null
          category: string
          created_at?: string
          description?: string
          dietary?: string
          id?: string
          is_available?: boolean
          name: string
          photo_path?: string | null
          price: number
          sort_order?: number
          spice?: string
        }
        Update: {
          bundled_photo?: string | null
          category?: string
          created_at?: string
          description?: string
          dietary?: string
          id?: string
          is_available?: boolean
          name?: string
          photo_path?: string | null
          price?: number
          sort_order?: number
          spice?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          menu_item_id: string
          name: string
          order_id: string
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          menu_item_id: string
          name: string
          order_id: string
          quantity: number
          unit_price: number
        }
        Update: {
          id?: string
          menu_item_id?: string
          name?: string
          order_id?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_payments: {
        Row: {
          created_at: string
          id: string
          mpesa_code: string
          order_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mpesa_code: string
          order_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          mpesa_code?: string
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_settings: {
        Row: {
          delivery_base_fee: number | null
          delivery_per_km: number | null
          id: boolean
          till_number: string | null
        }
        ComputedFields: never
        Insert: {
          delivery_base_fee?: number | null
          delivery_per_km?: number | null
          id?: boolean
          till_number?: string | null
        }
        Update: {
          delivery_base_fee?: number | null
          delivery_per_km?: number | null
          id?: boolean
          till_number?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          access_key: string
          address: string | null
          area: string | null
          closed_at: string | null
          confirmed_by: string | null
          created_at: string
          customer_name: string
          customer_phone: string
          delivery_fee: number | null
          distance_km: number | null
          food_total: number
          fulfilment: string
          id: string
          instructions: string | null
          latitude: number | null
          longitude: number | null
          order_number: number
          paid_at: string | null
          rider_id: string | null
          status: string
          submission_key: string
          total: number | null
        }
        ComputedFields: never
        Insert: {
          access_key?: string
          address?: string | null
          area?: string | null
          closed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_name: string
          customer_phone: string
          delivery_fee?: number | null
          distance_km?: number | null
          food_total: number
          fulfilment: string
          id?: string
          instructions?: string | null
          latitude?: number | null
          longitude?: number | null
          order_number?: never
          paid_at?: string | null
          rider_id?: string | null
          status?: string
          submission_key: string
          total?: never
        }
        Update: {
          access_key?: string
          address?: string | null
          area?: string | null
          closed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_name?: string
          customer_phone?: string
          delivery_fee?: number | null
          distance_km?: number | null
          food_total?: number
          fulfilment?: string
          id?: string
          instructions?: string | null
          latitude?: number | null
          longitude?: number | null
          order_number?: never
          paid_at?: string | null
          rider_id?: string | null
          status?: string
          submission_key?: string
          total?: never
        }
        Relationships: [
          {
            foreignKeyName: "orders_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "riders"
            referencedColumns: ["id"]
          },
        ]
      }
      riders: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          name: string
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      staff_emails: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      table_bookings: {
        Row: {
          closed_at: string | null
          created_at: string
          guest_name: string
          guest_phone: string
          guests: number
          id: string
          occasion: string | null
          starts_at: string
          status: string
          submission_key: string
          table_id: string
          until_at: string | null
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          guest_name: string
          guest_phone: string
          guests: number
          id?: string
          occasion?: string | null
          starts_at: string
          status?: string
          submission_key: string
          table_id: string
          until_at?: string | null
          visit_date?: never
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          guest_name?: string
          guest_phone?: string
          guests?: number
          id?: string
          occasion?: string | null
          starts_at?: string
          status?: string
          submission_key?: string
          table_id?: string
          until_at?: string | null
          visit_date?: never
        }
        Relationships: [
          {
            foreignKeyName: "table_bookings_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "dining_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      table_requests: {
        Row: {
          created_at: string
          guest_name: string
          guest_phone: string
          guests: number
          id: string
          messaged_at: string | null
          starts_at: string
          status: string
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_name: string
          guest_phone: string
          guests: number
          id?: string
          messaged_at?: string | null
          starts_at: string
          status?: string
          visit_date?: never
        }
        Update: {
          created_at?: string
          guest_name?: string
          guest_phone?: string
          guests?: number
          id?: string
          messaged_at?: string | null
          starts_at?: string
          status?: string
          visit_date?: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_order: {
        Args: { p_order_id: string; p_rider_id: string }
        Returns: undefined
      }
      available_tables: {
        Args: { p_guests: number; p_starts_at: string }
        Returns: {
          id: string
          is_free: boolean
          location: string
          name: string
          photo_path: string
          seats: number
          until_at: string
        }[]
      }
      book_table: {
        Args: {
          p_expected_until: string
          p_guests: number
          p_name: string
          p_occasion: string
          p_phone: string
          p_starts_at: string
          p_submission_key: string
          p_table_id: string
        }
        Returns: Json
      }
      booking_problem: { Args: { p_starts_at: string }; Returns: string }
      cafe_today: { Args: Record<PropertyKey, never>; Returns: string }
      cancel_order: { Args: { p_order_id: string }; Returns: undefined }
      confirm_payment: { Args: { p_order_id: string }; Returns: undefined }
      current_rider_id: { Args: Record<PropertyKey, never>; Returns: string }
      distance_from_cafe_km: {
        Args: { p_latitude: number; p_longitude: number }
        Returns: number
      }
      draw_lucky_table: { Args: { p_table_ids: string[] }; Returns: Json }
      finish_order: { Args: { p_order_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_lucky_friday: {
        Args: { p_date: string; p_repeats: string; p_starts_on: string }
        Returns: boolean
      }
      next_free_estimate: {
        Args: { p_guests: number; p_starts_at: string }
        Returns: string
      }
      next_lucky_fridays: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          next_on: string
          repeats: string
        }[]
      }
      place_order: {
        Args: {
          p_address: string
          p_area: string
          p_expected_food: number
          p_fulfilment: string
          p_instructions: string
          p_items: Json
          p_latitude: number
          p_longitude: number
          p_name: string
          p_phone: string
          p_submission_key: string
        }
        Returns: Json
      }
      reject_payment: { Args: { p_order_id: string }; Returns: undefined }
      request_table: {
        Args: {
          p_guests: number
          p_name: string
          p_phone: string
          p_starts_at: string
        }
        Returns: Json
      }
      require_admin: { Args: Record<PropertyKey, never>; Returns: undefined }
      set_order_fee: {
        Args: { p_fee: number; p_order_id: string }
        Returns: undefined
      }
      submit_payment: {
        Args: { p_access_key: string; p_code: string }
        Returns: string
      }
      table_slot: {
        Args: { p_at: string; p_table_id: string }
        Returns: {
          is_free: boolean
          until_at: string
        }[]
      }
      waiting_matches: {
        Args: Record<PropertyKey, never>
        Returns: {
          request_id: string
          table_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "rider"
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
      app_role: ["admin", "rider"],
    },
  },
} as const
