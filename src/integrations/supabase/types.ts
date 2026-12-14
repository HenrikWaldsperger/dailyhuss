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
      coach_messages: {
        Row: {
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      coin_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      design_unlocks: {
        Row: {
          created_at: string
          id: string
          kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "design_unlocks_kind_fkey"
            columns: ["kind"]
            isOneToOne: false
            referencedRelation: "village_catalog"
            referencedColumns: ["kind"]
          },
        ]
      }
      friendships: {
        Row: {
          created_at: string
          id: string
          recipient: string
          requester: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recipient: string
          requester: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient?: string
          requester?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_recipient_fkey"
            columns: ["recipient"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "friendships_requester_fkey"
            columns: ["requester"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      habit_entries: {
        Row: {
          created_at: string
          entry_date: string
          habit_id: string
          id: string
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          habit_id: string
          id?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Update: {
          created_at?: string
          entry_date?: string
          habit_id?: string
          id?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "habit_entries_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived: boolean
          color: string
          created_at: string
          deadline: string | null
          direction: string
          emoji: string
          id: string
          name: string
          period: string
          step: number
          target: number
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          color?: string
          created_at?: string
          deadline?: string | null
          direction?: string
          emoji?: string
          id?: string
          name: string
          period?: string
          step?: number
          target: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived?: boolean
          color?: string
          created_at?: string
          deadline?: string | null
          direction?: string
          emoji?: string
          id?: string
          name?: string
          period?: string
          step?: number
          target?: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          global_visible: boolean
          nickname: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          global_visible?: boolean
          nickname: string
          user_id?: string
        }
        Update: {
          created_at?: string
          global_visible?: boolean
          nickname?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_unlocks: {
        Row: {
          id: string
          reward_key: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          reward_key: string
          unlocked_at?: string
          user_id?: string
        }
        Update: {
          id?: string
          reward_key?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      village_catalog: {
        Row: {
          category: string
          kind: string
          price: number
          sort: number
        }
        ComputedFields: never
        Insert: {
          category: string
          kind: string
          price: number
          sort?: number
        }
        Update: {
          category?: string
          kind?: string
          price?: number
          sort?: number
        }
        Relationships: []
      }
      village_designs: {
        Row: {
          created_at: string
          design: NonNullable<Json>
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          name: string
          user_id?: string
        }
        Update: {
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      village_items: {
        Row: {
          created_at: string
          decorations: string[]
          design: NonNullable<Json>
          id: string
          kind: string
          user_id: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decorations?: string[]
          design?: NonNullable<Json>
          id?: string
          kind: string
          user_id?: string
          x: number
          y: number
        }
        Update: {
          created_at?: string
          decorations?: string[]
          design?: NonNullable<Json>
          id?: string
          kind?: string
          user_id?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "village_items_kind_fkey"
            columns: ["kind"]
            isOneToOne: false
            referencedRelation: "village_catalog"
            referencedColumns: ["kind"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      coin_balance: { Args: Record<PropertyKey, never>; Returns: number }
      coin_value: { Args: { _key: string }; Returns: number }
      friend_player_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          nickname: string
          user_id: string
        }[]
      }
      friend_remove: { Args: { _id: string }; Returns: undefined }
      friend_request: { Args: { _recipient: string }; Returns: undefined }
      friend_respond: {
        Args: { _accept: boolean; _id: string }
        Returns: undefined
      }
      player_xp_internal: {
        Args: { _timezone: string; _today: string; _uid: string }
        Returns: number
      }
      search_player_names: {
        Args: { _term: string }
        Returns: {
          nickname: string
          user_id: string
        }[]
      }
      social_leaderboard: {
        Args: { _offset?: number; _scope?: string; _timezone?: string }
        Returns: {
          nickname: string
          place: number
          total_count: number
          user_id: string
          xp: number
        }[]
      }
      village_buy: {
        Args: { _design?: Json; _kind: string; _x: number; _y: number }
        Returns: string
      }
      village_decorate: {
        Args: { _decoration: string; _item: string }
        Returns: undefined
      }
      village_remove_decoration: {
        Args: { _decoration: string; _item: string }
        Returns: undefined
      }
      village_sell: { Args: { _item: string }; Returns: number }
      village_unlock_design: { Args: { _kind: string }; Returns: undefined }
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
