import axiosInstance from "./axiosInstance";

export interface BuyAirtimePayload {
  serviceID: string;
  phone: string;
  amount: number;
}

export interface BuyDataPayload {
  serviceID: string;
  phone: string;
  amount: number;
  variation_code: string;
}

export interface VerifyTvAccountPayload {
  serviceID: string;
  smartcardNumber: string;
}

export interface BuyTvPayload {
  serviceID: string;
  smartcardNumber: string;
  phone: string;
  amount: number;
  variation_code: string;
}

export interface VerifyNepaAccountPayload {
  serviceID: string;
  meterNumber: string;
  type?: string;
}

export interface BuyElectricityPayload {
  serviceID: string;
  meterNumber: string;
  phone: string;
  amount: number;
  variation_code: string;
}

export interface BuyWaecPinPayload {
  phone: string;
  amount: number;
  variation_code: string;
  quantity: string;
}

export interface DataVariation {
  variation_code: string;
  name: string;
  variation_amount: string;
  fixedPrice?: string;
}

export interface TvVariation {
  variation_code: string;
  name: string;
  variation_amount: string;
  fixedPrice?: string;
}

export const billsApi = {
  buyAirtime: async (payload: BuyAirtimePayload) => {
    const response = await axiosInstance.post("/api/v1/bills/buy-airtime", payload);
    return response.data;
  },

  getDataDetails: async (serviceID: string) => {
    const response = await axiosInstance.get(
      `/api/v1/bills/data-details?serviceID=${serviceID}`
    );
    return response.data;
  },

  buyData: async (payload: BuyDataPayload) => {
    const response = await axiosInstance.post("/api/v1/bills/buy-data", payload);
    return response.data;
  },

  getTvDetails: async (serviceID: string) => {
    const response = await axiosInstance.get(
      `/api/v1/bills/tv-subscription-details?serviceID=${serviceID}`
    );
    return response.data;
  },

  verifyTvAccount: async (payload: VerifyTvAccountPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/bills/verify-tv-account-number",
      payload
    );
    return response.data;
  },

  buyTvSubscription: async (payload: BuyTvPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/bills/buy-tv-subscription",
      payload
    );
    return response.data;
  },

  verifyNepaAccount: async (payload: VerifyNepaAccountPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/bills/verify-nepa-account-number",
      payload
    );
    return response.data;
  },

  buyElectricity: async (payload: BuyElectricityPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/bills/buy-electric-energy",
      payload
    );
    return response.data;
  },

  getWaecDetails: async () => {
    const response = await axiosInstance.get("/api/v1/bills/waec-details");
    return response.data;
  },

  buyWaecPin: async (payload: BuyWaecPinPayload) => {
    const response = await axiosInstance.post("/api/v1/bills/buy-waec-pin", payload);
    return response.data;
  },
};
