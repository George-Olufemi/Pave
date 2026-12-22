import axiosInstance from "./axiosInstance";

export interface CreateGroupSavingPayload {
  name: string; description?: string; targetAmount: number; contributionAmount: number;
  currency?: string; frequency: "daily" | "weekly" | "monthly" | string; maxMembers: number;
  startDate?: string; endDate?: string; visibility?: "public" | "private" | string; image?: string;
}
export interface JoinGroupPayload { inviteCode: string; }
export const groupSavingsApi = {
  createGroupSaving: async (payload: CreateGroupSavingPayload) => (await axiosInstance.post("/api/v1/group-savings/create", payload)).data,
  getAllGroups: async () => (await axiosInstance.get("/api/v1/group-savings/get-all")).data,
  getPrograms: async () => (await axiosInstance.get("/api/v1/group-savings/get-all")).data,
  getGroupById: async (id: string | number) => (await axiosInstance.get(`/api/v1/group-savings/get-group/${id}`)).data,
  joinGroup: async (payload: JoinGroupPayload) => (await axiosInstance.post("/api/v1/group-saving/join-group-saving", payload)).data,
  leaveGroup: async (id: string | number) => (await axiosInstance.post(`/api/v1/group-savings/leave/${id}`)).data,
};
