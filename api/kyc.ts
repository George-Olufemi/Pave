import { authApi } from "./auth";
import axiosInstance from "./axiosInstance";

export const kycApi = {
  getStatus: async () => (await axiosInstance.get("/api/v1/kyc/status")).data,
  submitNIN: async (payload: { nin: string; ninFrontId: string; ninBackId: string }) => {
    const body = new FormData();
    body.append("nin", payload.nin);
    body.append("ninFrontId", { uri: payload.ninFrontId, name: "nin-front.jpg", type: "image/jpeg" } as unknown as Blob);
    body.append("ninBackId", { uri: payload.ninBackId, name: "nin-back.jpg", type: "image/jpeg" } as unknown as Blob);
    return authApi.validateNIN(body);
  },
  uploadSelfie: async (uri: string) => {
    const body = new FormData();
    body.append("face", { uri, name: "face.jpg", type: "image/jpeg" } as unknown as Blob);
    return authApi.uploadImage(body);
  },
  uploadBillImage: async (uri: string) => {
    const body = new FormData();
    body.append("nepaBill", { uri, name: "proof-of-address.jpg", type: "image/jpeg" } as unknown as Blob);
    return authApi.uploadBillImage(body);
  },
};
