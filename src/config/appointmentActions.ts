import { AppointmentStatus } from "@/types/appointment";
import { Role } from "@/types/auth";

export type ActionKey = "confirm" | "start" | "complete" | "no-show" | "cancel";

// which Role should perform which action
const rolesFor: Record<ActionKey, Role[]> = {
  confirm: ["DOCTOR", "RECEPTIONIST"],
  start: ["DOCTOR"],
  complete: ["DOCTOR"],
  "no-show": ["DOCTOR", "RECEPTIONIST"],
  cancel: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"],
};

// which action are valid from each status obtain
const actionFor: Record<AppointmentStatus, ActionKey[]> = {
  SCHEDULED: ["confirm", "cancel"],
  CONFIRMED: ["start", "no-show", "cancel"],
  IN_PROGRESS: ["complete"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export const availableActions = (
  status: AppointmentStatus,
  role: Role,
): ActionKey[] => actionFor[status].filter((a) => rolesFor[a].includes(role));
