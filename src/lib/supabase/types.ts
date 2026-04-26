export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          name: string
          plan: 'free' | 'starter' | 'pro'
          sector: 'construction' | 'property' | 'insurance' | 'other' | null
          stripe_customer_id: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          plan?: 'free' | 'starter' | 'pro'
          sector?: 'construction' | 'property' | 'insurance' | 'other' | null
          stripe_customer_id?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          plan?: 'free' | 'starter' | 'pro'
          sector?: 'construction' | 'property' | 'insurance' | 'other' | null
          stripe_customer_id?: string | null
          metadata?: Json
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          tenant_id: string
          role: 'admin' | 'staff'
          full_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          tenant_id: string
          role?: 'admin' | 'staff'
          full_name?: string | null
          created_at?: string
        }
        Update: {
          tenant_id?: string
          role?: 'admin' | 'staff'
          full_name?: string | null
        }
      }
      pending_invites: {
        Row: {
          id: string
          email: string
          tenant_id: string
          token: string
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          tenant_id: string
          token: string
          expires_at: string
          created_at?: string
        }
        Update: {
          email?: string
          expires_at?: string
        }
      }
      flows: {
        Row: {
          id: string
          tenant_id: string
          name: string
          description: string | null
          status: 'draft' | 'active' | 'paused' | 'archived'
          version: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          description?: string | null
          status?: 'draft' | 'active' | 'paused' | 'archived'
          version?: number
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          status?: 'draft' | 'active' | 'paused' | 'archived'
          version?: number
          updated_at?: string
        }
      }
      flow_cards: {
        Row: {
          id: string
          flow_id: string
          tenant_id: string
          type: 'trigger' | 'input' | 'rule' | 'action'
          card_kind: string
          sort_order: number
          config: Json
          created_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          tenant_id: string
          type: 'trigger' | 'input' | 'rule' | 'action'
          card_kind: string
          sort_order?: number
          config?: Json
          created_at?: string
        }
        Update: {
          type?: 'trigger' | 'input' | 'rule' | 'action'
          card_kind?: string
          sort_order?: number
          config?: Json
        }
      }
      flow_versions: {
        Row: {
          id: string
          flow_id: string
          tenant_id: string
          version: number
          snapshot: Json
          created_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          tenant_id: string
          version: number
          snapshot: Json
          created_at?: string
        }
        Update: never
      }
      job_runs: {
        Row: {
          id: string
          tenant_id: string
          flow_id: string | null
          job_id: string | null
          job_type: string
          status: 'queued' | 'active' | 'completed' | 'failed'
          payload: Json | null
          result: Json | null
          error: string | null
          started_at: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          flow_id?: string | null
          job_id?: string | null
          job_type: string
          status?: 'queued' | 'active' | 'completed' | 'failed'
          payload?: Json | null
          result?: Json | null
          error?: string | null
          started_at?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          status?: 'queued' | 'active' | 'completed' | 'failed'
          result?: Json | null
          error?: string | null
          started_at?: string | null
          completed_at?: string | null
        }
      }
      preview_runs: {
        Row: {
          id: string
          flow_id: string
          tenant_id: string
          version: number | null
          steps: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          tenant_id: string
          version?: number | null
          steps?: Json | null
          created_at?: string
        }
        Update: {
          steps?: Json | null
        }
      }
      health_alerts: {
        Row: {
          id: string
          tenant_id: string
          flow_id: string | null
          error_rate: number | null
          acknowledged: boolean
          acknowledged_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          flow_id?: string | null
          error_rate?: number | null
          acknowledged?: boolean
          created_at?: string
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
        }
      }
      email_preferences: {
        Row: {
          tenant_id: string
          daily_digest: boolean
          weekly_summary: boolean
          monthly_summary: boolean
          updated_at: string
        }
        Insert: {
          tenant_id: string
          daily_digest?: boolean
          weekly_summary?: boolean
          monthly_summary?: boolean
        }
        Update: {
          daily_digest?: boolean
          weekly_summary?: boolean
          monthly_summary?: boolean
          updated_at?: string
        }
      }
      lrc_categories: {
        Row: {
          id: string
          title: string
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          sort_order: number
          created_at?: string
        }
        Update: {
          title?: string
          sort_order?: number
        }
      }
      lrc_tasks: {
        Row: {
          id: string
          category_id: string
          title: string
          description: string | null
          acceptance_criteria: string[] | null
          ai_prompt: string | null
          sort_order: number
          status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE' | 'NEEDS_REWORK'
          reviewed_by_admin: boolean
          last_scan_result: Json | null
          last_scan_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          category_id: string
          title: string
          description?: string | null
          acceptance_criteria?: string[] | null
          ai_prompt?: string | null
          sort_order: number
          status?: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE' | 'NEEDS_REWORK'
          reviewed_by_admin?: boolean
          created_at?: string
        }
        Update: {
          title?: string
          description?: string | null
          acceptance_criteria?: string[] | null
          ai_prompt?: string | null
          sort_order?: number
          status?: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE' | 'NEEDS_REWORK'
          reviewed_by_admin?: boolean
          last_scan_result?: Json | null
          last_scan_at?: string | null
        }
      }
      lrc_task_history: {
        Row: {
          id: string
          task_id: string
          status_from: string | null
          status_to: string | null
          actor: string | null
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          status_from?: string | null
          status_to?: string | null
          actor?: string | null
          reason?: string | null
          created_at?: string
        }
        Update: never
      }
      dead_letter_jobs: {
        Row: {
          id: string
          tenant_id: string
          flow_id: string | null
          original_job_id: string | null
          job_type: string | null
          payload: Json | null
          error: string | null
          dlq_reason: string | null
          failed_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          flow_id?: string | null
          original_job_id?: string | null
          job_type?: string | null
          payload?: Json | null
          error?: string | null
          dlq_reason?: string | null
          failed_at?: string
        }
        Update: {
          error?: string | null
          dlq_reason?: string | null
        }
      }
      subcontractors: {
        Row: {
          id: string
          tenant_id: string
          name: string
          email: string
          phone: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          email: string
          phone?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          email?: string
          phone?: string | null
        }
      }
      coi_requests: {
        Row: {
          id: string
          tenant_id: string
          subcontractor_id: string | null
          project_name: string
          status: 'pending' | 'received' | 'expired'
          requested_at: string
          received_at: string | null
          expiry_date: string | null
          storage_url: string | null
          notes: string | null
        }
        Insert: {
          id?: string
          tenant_id: string
          subcontractor_id?: string | null
          project_name: string
          status?: 'pending' | 'received' | 'expired'
          requested_at?: string
          received_at?: string | null
          expiry_date?: string | null
          storage_url?: string | null
          notes?: string | null
        }
        Update: {
          subcontractor_id?: string | null
          project_name?: string
          status?: 'pending' | 'received' | 'expired'
          received_at?: string | null
          expiry_date?: string | null
          storage_url?: string | null
          notes?: string | null
        }
      }
      coi_reminders: {
        Row: {
          id: string
          coi_request_id: string
          tenant_id: string
          reminder_number: number
          sent_at: string
          response_received: boolean
        }
        Insert: {
          id?: string
          coi_request_id: string
          tenant_id: string
          reminder_number: number
          sent_at?: string
          response_received?: boolean
        }
        Update: {
          reminder_number?: number
          response_received?: boolean
        }
      }
      doc_collection_requests: {
        Row: {
          id: string
          tenant_id: string
          name: string
          required_docs: string[]
          deadline: string | null
          status: 'open' | 'complete' | 'expired'
          bundle_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          required_docs: string[]
          deadline?: string | null
          status?: 'open' | 'complete' | 'expired'
          bundle_url?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          required_docs?: string[]
          deadline?: string | null
          status?: 'open' | 'complete' | 'expired'
          bundle_url?: string | null
        }
      }
      doc_collection_submissions: {
        Row: {
          id: string
          request_id: string
          tenant_id: string
          doc_type: string
          file_name: string
          storage_url: string
          submitted_by_email: string | null
          submitted_at: string
        }
        Insert: {
          id?: string
          request_id: string
          tenant_id: string
          doc_type: string
          file_name: string
          storage_url: string
          submitted_by_email?: string | null
          submitted_at?: string
        }
        Update: {
          doc_type?: string
          file_name?: string
          storage_url?: string
          submitted_by_email?: string | null
        }
      }
      invoices: {
        Row: {
          id: string
          tenant_id: string
          flow_id: string | null
          client_name: string
          client_email: string
          line_items: Json
          subtotal: number
          tax_rate: number
          total: number
          status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue'
          due_date: string | null
          storage_url: string | null
          created_at: string
          paid_at: string | null
        }
        Insert: {
          id?: string
          tenant_id: string
          flow_id?: string | null
          client_name: string
          client_email: string
          line_items?: Json
          subtotal?: number
          tax_rate?: number
          total?: number
          status?: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue'
          due_date?: string | null
          storage_url?: string | null
          created_at?: string
          paid_at?: string | null
        }
        Update: {
          client_name?: string
          client_email?: string
          line_items?: Json
          subtotal?: number
          tax_rate?: number
          total?: number
          status?: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue'
          due_date?: string | null
          storage_url?: string | null
          paid_at?: string | null
        }
      }
      payment_reminders: {
        Row: {
          id: string
          invoice_id: string
          tenant_id: string
          reminder_number: number
          sent_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          tenant_id: string
          reminder_number: number
          sent_at?: string
        }
        Update: {
          reminder_number?: number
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
