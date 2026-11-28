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
