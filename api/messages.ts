import axiosInstance from "./axiosInstance";

export interface SendMessagePayload {
  conversationId?: string | number;
  recipientId?: string | number;
  text: string;
}

export interface SendGroupMessagePayload {
  groupId: string | number;
  text: string;
}

export const messagesApi = {
  getConversations: async () => {
    const response = await axiosInstance.get("/api/v1/messages/conversations");
    return response.data;
  },

  getMessages: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/messages/chat/${id}`);
    return response.data;
  },

  sendMessage: async (payload: SendMessagePayload) => {
    const response = await axiosInstance.post("/api/v1/messages/send", payload);
    return response.data;
  },

  sendGroupMessage: async (payload: SendGroupMessagePayload) => {
    const response = await axiosInstance.post(
      "/api/v1/messages/send-group",
      payload
    );
    return response.data;
  },
};
