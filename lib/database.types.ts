export type Database = {
    public: {
      Tables: {
        patients: {
          Row: {
            id: string
            user_id: string
            full_name: string
            dob: string
            phone: string
            address: string
            blood_type: string | null
            insurance_provider: string
            insurance_member_id: string
            emergency_contact_name: string
            emergency_contact_phone: string
            allergies: string
            medications: string
            conditions: string
            created_at: string
          }
          Insert: {
            user_id: string
            full_name: string
            dob: string
            phone: string
            address: string
            blood_type?: string | null
            insurance_provider: string
            insurance_member_id: string
            emergency_contact_name: string
            emergency_contact_phone: string
            allergies?: string
            medications?: string
            conditions?: string
          }
          Update: Partial<Database["public"]["Tables"]["patients"]["Insert"]>
        }
      }
    }
  }