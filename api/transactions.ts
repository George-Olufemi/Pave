import axiosInstance from "./axiosInstance";

export const transactionsApi = {
  getAllTransactions: async () => {
    const response = await axiosInstance.get("/api/v1/transaction/getAllTransactions");
    return response.data;
  },

  getTransactions: async () => {
    const response = await axiosInstance.get("/api/v1/transaction/getAllTransactions");
    return response.data;
  },

  getById: async (id: string) => {
    const response = await axiosInstance.get(`/api/v1/transaction/getTransactionById/${id}`);
    return response.data;
  },
};
