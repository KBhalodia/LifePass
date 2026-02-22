export type Patient = {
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
    emergency_contact_relationship: string
    allergies: string
    medications: string
    conditions: string
    created_at?: string
  }