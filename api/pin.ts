import axiosInstance from "./axiosInstance";

export interface PinPair { pin: string; confirmPin: string; }
export const pinApi = {
  createSignupPin: async (id: string, payload: PinPair) => (await axiosInstance.post(`/api/v1/pin/create-signup-pin/${encodeURIComponent(id)}`, payload)).data,
  createPin: async (payload: PinPair) => (await axiosInstance.post("/api/v1/pin/create-pin", payload)).data,
  updatePin: async (payload: PinPair) => (await axiosInstance.put("/api/v1/pin/update-pin", payload)).data,
  resetPin: async (payload: { token: string; newPin: string; confirmPin: string }) => (await axiosInstance.put("/api/v1/pin/reset-pin", payload)).data,
  verifyPin: async (pin: string) => (await axiosInstance.post("/api/v1/pin/verify-pin", { pin })).data,
  forgotPin: async (payload: PinPair) => (await axiosInstance.post("/api/v1/pin/forgot-pin", payload)).data,
};
