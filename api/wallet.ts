import axiosInstance from "./axiosInstance";

export interface InitializePaymentPayload {
  amount: string | number;
}

export interface TransferPayload {
  recipient: string;
  bankName?: string;
  accountNumber?: string;
  amount: number;
  narration?: string;
}

export interface PayBillPayload {
  billerCategory: string;
  billerId?: string;
  customerRef: string;
  amount: number;
}

export interface WalletBuyAirtimePayload {
  network: string;
  phoneNumber: string;
  amount: number;
}

export const walletApi = {
  getWalletBalance: async () => {
    const response = await axiosInstance.get("/api/v1/transaction/getWalletBalance");
    return response.data;
  },

  getUserAccountDetails: async () => {
    const response = await axiosInstance.get("/api/v1/user/getUserAccountDetails");
    return response.data;
  },

  getWalletData: async () => {
    const response = await axiosInstance.get("/api/v1/transaction/getWalletBalance");
    return response.data;
  },

  initializePayment: async (payload: InitializePaymentPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/transaction/initializePayment",
      payload
    );
    return response.data;
  },

  fundWallet: async (payload: InitializePaymentPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/transaction/initializePayment",
      payload
    );
    return response.data;
  },

  payBill: async (payload: PayBillPayload) => {
    const response = await axiosInstance.post("/api/v1/wallet/pay-bill", payload);
    return response.data;
  },

  buyAirtime: async (payload: WalletBuyAirtimePayload) => {
    const response = await axiosInstance.post("/api/v1/wallet/buy-airtime", payload);
    return response.data;
  },

  transferFunds: async (payload: TransferPayload) => {
    const response = await axiosInstance.post("/api/v1/transaction/transfer", payload);
    return response.data;
  },
};
