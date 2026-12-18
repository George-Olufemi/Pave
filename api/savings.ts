import axiosInstance from "./axiosInstance";

export interface CreateSavingsPayload {
  name: string;
  description?: string;
  amount: number;
  targetAmount: number;
  frequency: "daily" | "weekly" | "monthly" | "bi-weekly" | "yearly" | string;
  startDate?: string;
  endDate?: string;
}

export interface WithdrawSavingsPayload {
  amount: number;
}

export const savingsApi = {
  createSavings: async (payload: CreateSavingsPayload) => {
    const response = await axiosInstance.post("/api/v1/saving/create-saving", payload);
    return response.data;
  },

  createSavingsPlan: async (payload: CreateSavingsPayload) => {
    const response = await axiosInstance.post("/api/v1/saving/create-saving", payload);
    return response.data;
  },

  getAllSavings: async () => {
    const response = await axiosInstance.get("/api/v1/savings/get-savings");
    return response.data;
  },

  getSavingById: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/savings/get-saving/${id}`);
    return response.data;
  },

  getSavingsDetail: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/savings/get-saving/${id}`);
    return response.data;
  },

  withdraw: async (id: string | number, payload: WithdrawSavingsPayload) => {
    const response = await axiosInstance.post(`/api/v1/saving/withdraw-contribution/${id}`, payload);
    return response.data;
  },
};
