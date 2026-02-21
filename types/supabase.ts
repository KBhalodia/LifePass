export type Database = {
  public: {
    Tables: {
      patients: {
        Row: {
          id: string
          created_at: string
          full_name: string
          dob: string
          phone: string
          address: string
          insurance_provider: string | null
          insurance_member_id: string | null
          emergency_contact_name: string
          emergency_contact_phone: string
          allergies: string | null
          medications: string | null
          conditions: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["patients"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["patients"]["Insert"]>
      }
      access_logs: {
        Row: {
          id: string
          created_at: string
          patient_id: string
          staff_user_id: string
          action: string
          notes: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["access_logs"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["access_logs"]["Insert"]>
      }
    }
  }
}

export type Patient = Database["public"]["Tables"]["patients"]["Row"]
export type AccessLog = Database["public"]["Tables"]["access_logs"]["Row"]
