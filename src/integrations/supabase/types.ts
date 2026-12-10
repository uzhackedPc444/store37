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
      audit_logs: {
        Row: {
          action: string
          actor_id: string
          after_data: Json | null
          before_data: Json | null
          created_at: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      cash_transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          debt_payment_id: string | null
          description: string
          id: string
          kind: string
          method: string
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          debt_payment_id?: string | null
          description?: string
          id?: string
          kind: string
          method: string
          sale_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          debt_payment_id?: string | null
          description?: string
          id?: string
          kind?: string
          method?: string
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_transactions_debt_payment_id_fkey"
            columns: ["debt_payment_id"]
            isOneToOne: false
            referencedRelation: "debt_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_transactions_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string
          created_at: string
          id: string
          name: string
          notes: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          id?: string
          name: string
          notes?: string
          phone?: string
        }
        Update: {
          address?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
        }
        Relationships: []
      }
      daily_reports: {
        Row: {
          business_date: string
          confirmed: boolean
          confirmed_by: string
          created_at: string
          id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          business_date: string
          confirmed?: boolean
          confirmed_by: string
          created_at?: string
          id?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          business_date?: string
          confirmed?: boolean
          confirmed_by?: string
          created_at?: string
          id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      debt_payments: {
        Row: {
          amount: number
          created_at: string
          debt_id: string
          id: string
          method: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          debt_id: string
          id?: string
          method: string
        }
        Update: {
          amount?: number
          created_at?: string
          debt_id?: string
          id?: string
          method?: string
        }
        Relationships: [
          {
            foreignKeyName: "debt_payments_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debt_records"
            referencedColumns: ["id"]
          },
        ]
      }
      debt_records: {
        Row: {
          amount: number
          created_at: string
          customer_id: string
          due_date: string | null
          id: string
          notes: string
          paid: number
          sale_id: string
          write_off_reason: string
          written_off: number
          written_off_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          customer_id: string
          due_date?: string | null
          id?: string
          notes?: string
          paid?: number
          sale_id: string
          write_off_reason?: string
          written_off?: number
          written_off_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          customer_id?: string
          due_date?: string | null
          id?: string
          notes?: string
          paid?: number
          sale_id?: string
          write_off_reason?: string
          written_off?: number
          written_off_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "debt_records_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debt_records_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          actor_id: string
          created_at: string
          difference: number
          id: string
          new_quantity: number
          previous_quantity: number
          product_id: string
          purchase_id: string | null
          reason: string
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          difference: number
          id?: string
          new_quantity: number
          previous_quantity: number
          product_id: string
          purchase_id?: string | null
          reason: string
          sale_id?: string | null
        }
        Update: {
          actor_id?: string
          created_at?: string
          difference?: number
          id?: string
          new_quantity?: number
          previous_quantity?: number
          product_id?: string
          purchase_id?: string | null
          reason?: string
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          product_id: string
          read_at: string | null
          severity: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          product_id: string
          read_at?: string | null
          severity: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          product_id?: string
          read_at?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          archived: boolean
          attributes: NonNullable<Json>
          barcode: string
          brand: string
          category_id: string | null
          created_at: string
          description: string
          id: string
          image_path: string | null
          min_stock: number
          name: string
          purchase_price: number
          qr_id: string
          selling_price: number
          sku: string
          stock: number
          supplier_id: string | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          attributes?: NonNullable<Json>
          barcode?: string
          brand?: string
          category_id?: string | null
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          min_stock?: number
          name: string
          purchase_price?: number
          qr_id?: string
          selling_price?: number
          sku?: string
          stock?: number
          supplier_id?: string | null
          unit?: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          attributes?: NonNullable<Json>
          barcode?: string
          brand?: string
          category_id?: string | null
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          min_stock?: number
          name?: string
          purchase_price?: number
          qr_id?: string
          selling_price?: number
          sku?: string
          stock?: number
          supplier_id?: string | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          display_name: string
          id: string
          preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          display_name?: string
          id: string
          preferences?: NonNullable<Json>
        }
        Update: {
          avatar_path?: string | null
          display_name?: string
          id?: string
          preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      purchase_items: {
        Row: {
          id: string
          price: number
          product_id: string
          purchase_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          price: number
          product_id: string
          purchase_id: string
          quantity: number
        }
        Update: {
          id?: string
          price?: number
          product_id?: string
          purchase_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_items_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string
          id: string
          paid: number
          supplier_id: string
          total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          paid?: number
          supplier_id: string
          total: number
        }
        Update: {
          created_at?: string
          id?: string
          paid?: number
          supplier_id?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          cost: number
          id: string
          name: string
          price: number
          product_id: string
          quantity: number
          sale_id: string
          unit: string
        }
        ComputedFields: never
        Insert: {
          cost: number
          id?: string
          name: string
          price: number
          product_id: string
          quantity: number
          sale_id: string
          unit: string
        }
        Update: {
          cost?: number
          id?: string
          name?: string
          price?: number
          product_id?: string
          quantity?: number
          sale_id?: string
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          actor_id: string
          card: number
          cash: number
          cost: number
          created_at: string
          customer_id: string | null
          debt: number
          discount: number
          id: string
          idempotency_key: string
          receipt: string
          refunded_at: string | null
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          card?: number
          cash?: number
          cost?: number
          created_at?: string
          customer_id?: string | null
          debt?: number
          discount?: number
          id?: string
          idempotency_key: string
          receipt?: string
          refunded_at?: string | null
          status?: string
          total: number
        }
        Update: {
          actor_id?: string
          card?: number
          cash?: number
          cost?: number
          created_at?: string
          customer_id?: string | null
          debt?: number
          discount?: number
          id?: string
          idempotency_key?: string
          receipt?: string
          refunded_at?: string | null
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          address: string
          expense_categories: string[]
          id: boolean
          label_size: string
          min_stock: number
          name: string
          phone: string
          units: string[]
        }
        ComputedFields: never
        Insert: {
          address?: string
          expense_categories?: string[]
          id?: boolean
          label_size?: string
          min_stock?: number
          name?: string
          phone?: string
          units?: string[]
        }
        Update: {
          address?: string
          expense_categories?: string[]
          id?: boolean
          label_size?: string
          min_stock?: number
          name?: string
          phone?: string
          units?: string[]
        }
        Relationships: []
      }
      supplier_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          method: string
          purchase_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          method: string
          purchase_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          method?: string
          purchase_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_payments_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string
          created_at: string
          id: string
          name: string
          notes: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          id?: string
          name: string
          notes?: string
          phone?: string
        }
        Update: {
          address?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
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
      assert_store_owner: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      passport_image_visible: { Args: { p_path: string }; Returns: boolean }
      product_passport: { Args: { p_code: string }; Returns: Json }
      stock_status: { Args: { m: number; q: number }; Returns: string }
      store_action: { Args: { p_action: string; p_data: Json }; Returns: Json }
      store_authorized: { Args: Record<PropertyKey, never>; Returns: boolean }
      store_overview: {
        Args: { p_date?: string; p_days?: number }
        Returns: Json
      }
      store_report: { Args: { p_date: string }; Returns: Json }
    }
    Enums: {
      app_role: "superadmin"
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
      app_role: ["superadmin"],
    },
  },
} as const
