export type Patient = {
    id: string
    user_id: string
    full_name: string
    dob: string
    phone: string
    address: string
    blood_type: string | null
    insurance_provider: string | null
    insurance_member_id: string | null
    emergency_contact_name: string
    emergency_contact_phone: string
    emergency_contact_relation: string | null  // ← was "relationship", real name is "relation"
    allergies: string
    medications: string
    conditions: string
    created_at?: string
  }