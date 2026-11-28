import api from "@/lib/api";
import { PaginatedResponse } from "@/types/api";
import { Appointment, CreateAppointmentPayload } from "@/types/appointment";
import { ApiResponse } from "@/types/auth";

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
};
