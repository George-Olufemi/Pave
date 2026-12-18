import axiosInstance from "./axiosInstance";

export interface SubmitNINPayload {
  nin: string;
}

export interface UploadSelfiePayload {
  selfieUri?: string;
  base64?: string;
}

export interface UploadIDPayload {
  idType: string;
  idNumber?: string;
  frontImageUri?: string;
  backImageUri?: string;
}

export const kycApi = {
  getStatus: async () => {
    const response = await axiosInstance.get("/api/v1/kyc/status");
    return response.data;
  },

  submitNIN: async (payload: SubmitNINPayload) => {
    const response = await axiosInstance.post("/api/v1/user/validateNIN", payload);
    return response.data;
  },

  uploadSelfie: async (payload: UploadSelfiePayload) => {
    const response = await axiosInstance.post("/api/v1/auth/uploadImage", payload);
    return response.data;
  },

  uploadID: async (payload: UploadIDPayload) => {
    const response = await axiosInstance.post("/api/v1/auth/uploadBillImage", payload);
    return response.data;
  },
};
