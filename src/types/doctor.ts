export interface Doctor {
  id: string;
  userId: string;
  licenseNumber: string;
  bio: string | null;
  departmentId: string | null;
  yearsOfExperience: number;
  isAvailable: boolean;
  user?: { name: string; email: string };
  department?: { id: string; name: string } | null;
  specialisations?: { specialisation: { id: string; name: string } }[];
}

// Exactly the fields the API accepts. The schema is .strict(),
// so anything extra is rejected.
export interface UpadateDoctorPayload {
  bio?: string;
  yearsOfExperience?: number;
  licenseNumber?: string;
}
