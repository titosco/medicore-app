import api from "@/lib/api";
import { PaginatedResponse } from "@/types/api";
import { Appointment, CreateAppointmentPayload } from "@/types/appointment";
import { ApiResponse } from "@/types/auth";
import { ActionKey } from "@/config/appointmentActions";
import { id } from "zod/v4/locales";
import { get } from "react-hook-form";
import { AppointmentStatus } from "@/types/appointment";

// Each button maps to the status it moves the appointment into.
// These values come from the database enum, so they are certain.
const statusFor: Record<Exclude<ActionKey, "cancel">, AppointmentStatus> = {
  confirm: "CONFIRMED",
  start: "IN_PROGRESS",
  complete: "COMPLETED",
  "no-show": "NO_SHOW",
};

export const appointmentService = {
  list: async (
    page = 1,
    limit = 10,
  ): Promise<PaginatedResponse<Appointment>> => {
    const { data } = await api.get("/appointments", {
      params: { page, limit },
    });
    return data;
  },

  create: async (
    payload: CreateAppointmentPayload,
  ): Promise<ApiResponse<Appointment>> => {
    const { data } = await api.post("/appointments", payload);
    return data;
  },
  updateStatus: async (
    id: string,
    action: Exclude<ActionKey, "cancel">,
  ): Promise<ApiResponse<Appointment>> => {
    const { data } = await api.patch(`/appointments/${id}/status`, {
      status: statusFor[action],
    });
    return data;
  },
  cancel: async (
    id: string,
    cancellationReason: string,
  ): Promise<ApiResponse<Appointment>> => {
    const { data } = await api.patch(`/appointments/${id}/cancel`, {
      cancellationReason,
    });
    return data;
  },
};
