import axiosInstance from "./axiosInstance";

export interface UpdateSettingsPayload {
  notificationsEnabled?: boolean;
  biometricsEnabled?: boolean;
  darkMode?: boolean;
}

export const userApi = {
  getProfile: async () => {
    const response = await axiosInstance.get("/api/v1/auth/getProfile");
    return response.data;
  },

  getSettings: async () => {
    const response = await axiosInstance.get("/api/v1/user/settings");
    return response.data;
  },

  updateSettings: async (payload: UpdateSettingsPayload) => {
    const response = await axiosInstance.put("/api/v1/user/settings", payload);
    return response.data;
  },
};
