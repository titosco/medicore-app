import api from "@/lib/api";
import { PaginatedResponse } from "@/types/api";
import { Doctor } from "@/types/doctor";

export const doctorService = {
  list: async (page = 1, limit = 50): Promise<PaginatedResponse<Doctor>> => {
    const { data } = await api.get("/doctors", { params: { page, limit } });
    return data;
  },
};
