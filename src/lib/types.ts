export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          created_at: string
        }
        Insert: {
          id: string
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          created_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'income' | 'expense'
          category: string | null
          description: string | null
          transaction_date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'income' | 'expense'
          category?: string | null
          description?: string | null
          transaction_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'income' | 'expense'
          category?: string | null
          description?: string | null
          transaction_date?: string
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'income' | 'expense'
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: 'income' | 'expense'
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'income' | 'expense'
        }
      }
      assets: {
        Row: {
          id: string
          user_id: string
          name: string
          type: string
          value: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: string
          value: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: string
          value?: number
          created_at?: string
        }
      }
      chat_logs: {
        Row: {
          id: string
          user_id: string
          message: string
          response: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          message: string
          response?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          message?: string
          response?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      monthly_summary: {
        Row: {
          user_id: string
          month: string
          income: number
          expense: number
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Asset = Database['public']['Tables']['assets']['Row']
export type ChatLog = Database['public']['Tables']['chat_logs']['Row']
export type MonthlySummary = Database['public']['Views']['monthly_summary']['Row']

export interface ParsedTransaction {
  type: 'income' | 'expense'
  amount: number
  category: string
  description: string
  date: string
}
