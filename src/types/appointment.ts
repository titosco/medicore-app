export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

interface PersonRef {
  user?: { name: string; email: string };
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  duration: number;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  createdAt: string;
  updatedAt: string;
  patient?: PersonRef;
  doctor?: PersonRef & { department?: { id: string; name: string } };
}

export interface CreateAppointmentPayload {
  doctorId: string;
  scheduledAt: string;
  duration: number;
  reason: string;
  notes?: string;
}
