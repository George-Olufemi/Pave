import axiosInstance from "./axiosInstance";

export interface ApiNotificationItem {
  id: string;
  userId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export const notificationsApi = {
  getNotifications: async () => {
    const response = await axiosInstance.get("/api/v1/notifications/getUserNotifications");
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await axiosInstance.patch("/api/v1/notifications/mark-all-as-read");
    return response.data;
  },
};
