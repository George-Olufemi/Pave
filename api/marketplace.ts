import axiosInstance from "./axiosInstance";

export interface CreatePurchasePayload {
  quantity: number;
  amountToPay: number;
}

export interface ContinueInstallmentPayload {
  amount?: number;
}

export const marketplaceApi = {
  getAllProducts: async () => {
    const response = await axiosInstance.get("/api/v1/product/get-all-products");
    return response.data;
  },

  getProducts: async () => {
    const response = await axiosInstance.get("/api/v1/product/get-all-products");
    return response.data;
  },

  getProductById: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/product/get-product/${id}`);
    return response.data;
  },

  getProductDetail: async (id: string | number) => {
    const response = await axiosInstance.get(`/api/v1/product/get-product/${id}`);
    return response.data;
  },

  createPurchase: async (productId: string | number, payload: CreatePurchasePayload) => {
    const response = await axiosInstance.post(
      `/api/v1/product/create-purchase/${productId}`,
      payload
    );
    return response.data;
  },

  createPaymentPlan: async (payload: { productId: string | number; initialDeposit: number; months?: number }) => {
    const response = await axiosInstance.post(
      `/api/v1/product/create-purchase/${payload.productId}`,
      {
        quantity: 1,
        amountToPay: payload.initialDeposit,
      }
    );
    return response.data;
  },

  getAllPurchases: async () => {
    const response = await axiosInstance.get("/api/v1/product/get-all-purchase");
    return response.data;
  },

  getPurchaseById: async (purchaseId: string | number) => {
    const response = await axiosInstance.get(`/api/v1/product/get-purchase/${purchaseId}`);
    return response.data;
  },

  continueInstallment: async (purchaseId: string | number, payload?: ContinueInstallmentPayload) => {
    const response = await axiosInstance.post(
      `/api/v1/product/continue-installment-purchased/${purchaseId}`,
      payload || {}
    );
    return response.data;
  },
};
