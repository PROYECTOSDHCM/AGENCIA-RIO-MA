export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            classes: {
                Row: {
                    created_at: string | null
                    day_of_week: number | null
                    end_time: string
                    id: string
                    max_capacity: number
                    start_time: string
                    title: string
                }
                Insert: {
                    created_at?: string | null
                    day_of_week?: number | null
                    end_time: string
                    id?: string
                    max_capacity: number
                    start_time: string
                    title: string
                }
                Update: {
                    created_at?: string | null
                    day_of_week?: number | null
                    end_time?: string
                    id?: string
                    max_capacity?: number
                    start_time?: string
                    title?: string
                }
                Relationships: []
            }
            members: {
                Row: {
                    created_at: string | null
                    id: string
                    membership_end: string | null
                    membership_start: string
                    membership_status: Database["public"]["Enums"]["membership_status"]
                    user_id: string | null
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    membership_end?: string | null
                    membership_start: string
                    membership_status?: Database["public"]["Enums"]["membership_status"]
                    user_id?: string | null
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    membership_end?: string | null
                    membership_start?: string
                    membership_status?: Database["public"]["Enums"]["membership_status"]
                    user_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "members_user_id_fkey"
                        columns: ["user_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
            }
            reservations: {
                Row: {
                    class_id: string | null
                    created_at: string | null
                    id: string
                    member_id: string | null
                    reservation_date: string
                }
                Insert: {
                    class_id?: string | null
                    created_at?: string | null
                    id?: string
                    member_id?: string | null
                    reservation_date: string
                }
                Update: {
                    class_id?: string | null
                    created_at?: string | null
                    id?: string
                    member_id?: string | null
                    reservation_date?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "reservations_class_id_fkey"
                        columns: ["class_id"]
                        isOneToOne: false
                        referencedRelation: "classes"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "reservations_member_id_fkey"
                        columns: ["member_id"]
                        isOneToOne: false
                        referencedRelation: "members"
                        referencedColumns: ["id"]
                    },
                ]
            }
            users: {
                Row: {
                    created_at: string | null
                    email: string | null
                    id: string
                    name: string
                    role: Database["public"]["Enums"]["user_role"]
                }
                Insert: {
                    created_at?: string | null
                    email?: string | null
                    id: string
                    name: string
                    role?: Database["public"]["Enums"]["user_role"]
                }
                Update: {
                    created_at?: string | null
                    email?: string | null
                    id?: string
                    name?: string
                    role?: Database["public"]["Enums"]["user_role"]
                }
                Relationships: []
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            get_weekly_availability: {
                Args: {
                    start_date: string
                    end_date: string
                }
                Returns: {
                    class_id: string
                    reservation_date: string
                    reserved_count: number
                }[]
            }
            is_admin: {
                Args: Record<PropertyKey, never>
                Returns: boolean
            }
        }
        Enums: {
            membership_status: "active" | "expired" | "suspended"
            user_role: "admin" | "member"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
    PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
            Row: infer R
        }
    ? R
    : never
    : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
            Row: infer R
        }
    ? R
    : never
    : never

export type TablesInsert<
    PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Insert: infer I
    }
    ? I
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
    }
    ? I
    : never
    : never

export type TablesUpdate<
    PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Update: infer U
    }
    ? U
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
    }
    ? U
    : never
    : never

export type Enums<
    PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
    EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
    ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
    : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never
