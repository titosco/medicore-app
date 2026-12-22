import api from "@/lib/api";
import { PaginatedResponse } from "@/types/api";
import { ApiResponse } from "@/types/auth";
import { Doctor, UpdateDoctorPayload } from "@/types/doctor";

export const doctorService = {
  list: async (page = 1, limit = 50): Promise<PaginatedResponse<Doctor>> => {
    const { data } = await api.get("/doctors", { params: { page, limit } });
    return data;
  },

  getMe: async (): Promise<ApiResponse<Doctor>> => {
    const { data } = await api.get("/doctors/me");
    return data;
  },

  updateMe: async (
    payload: UpdateDoctorPayload,
  ): Promise<ApiResponse<Doctor>> => {
    const { data } = await api.patch("/doctors/me", payload);
    return data;
  },

  setAvailability: async (
    isAvailable: boolean,
  ): Promise<ApiResponse<Doctor>> => {
    const { data } = await api.patch("/doctors/me/availability", {
      isAvailable,
    });
    return data;
  },
};
