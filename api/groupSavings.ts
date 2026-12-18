import axiosInstance from "./axiosInstance";

export interface CreateGroupSavingPayload {
  name: string;
  description?: string;
  targetAmount: number;
  contributionAmount: number;
  currency?: string;
  frequency: "daily" | "weekly" | "monthly" | string;
  maxMembers: number;
  startDate?: string;
  endDate?: string;
  visibility?: "public" | "private" | string;
  image?: string;
}

export interface JoinGroupPayload {
  inviteCode: string;
}

export const groupSavingsApi = {
  createGroupSaving: async (payload: CreateGroupSavingPayload) => {
    const response = await axiosInstance.post("/api/v1/group-savings/create", payload);
    return response.data;
  },

  getAllGroups: async () => {
    const response = await axiosInstance.get("/api/v1/group-savings/get-all");
    return response.data;
  },

  getPrograms: async () => {
    const response = await axiosInstance.get("/api/v1/group-savings/get-all");
    return response.data;
  },

  getGroupById: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/group-savings/get-group/${id}`);
    return response.data;
  },

  joinGroup: async (payload: JoinGroupPayload) => {
    const response = await axiosInstance.post("/api/v1/group-savings/join", payload);
    return response.data;
  },

  leaveGroup: async (id: string | number) => {
    const response = await axiosInstance.post(`/api/v1/group-savings/leave/${id}`);
    return response.data;
  },
};
