import axiosInstance from "./axiosInstance";

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload {
  firstName: string; lastName: string; email: string; password: string; phoneNumber: string;
  address?: string; city?: string; state?: string;
}
export interface UserProfileData {
  id?: string; _id?: string; firstName?: string; lastName?: string; fullName?: string;
  email?: string; phoneNumber?: string; image?: string | null; role?: string;
  isKycVerified?: boolean; kycStatus?: string; isVerified?: boolean; isPin?: boolean;
  [key: string]: unknown;
}
export interface AuthResponse { message?: string; token?: string; accessToken?: string; user?: UserProfileData; }

function multipartConfig() {
  return { headers: { "Content-Type": undefined } };
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => (await axiosInstance.post("/api/v1/auth/login", payload)).data,
  completeRegistration: async (payload: RegisterPayload): Promise<AuthResponse> => (await axiosInstance.post("/api/v1/auth/completeRegistration", payload)).data,
  getProfile: async (): Promise<{ user?: UserProfileData } & Partial<UserProfileData>> => (await axiosInstance.get("/api/v1/auth/getProfile")).data,
  forgotPassword: async (payload: { email: string }) => (await axiosInstance.post("/api/v1/auth/forgotPassword", payload)).data,
  resetPassword: async (payload: { token: string; password: string }) => (await axiosInstance.post("/api/v1/auth/resetPassword", payload)).data,
  updateProfile: async (payload: { phoneNumber: string; address: string; city: string; state: string }) => (await axiosInstance.put("/api/v1/auth/updateProfile", payload)).data,
  verifySecurityAnswer: async (payload: { userId: string; answer: string }): Promise<AuthResponse> => (await axiosInstance.post("/api/v1/auth/verifySecurityAnswer", payload)).data,
  verifyMfaToken: async (payload: { userId: string; token: string }): Promise<AuthResponse> => (await axiosInstance.post("/api/v1/auth/verifyMfaToken", payload)).data,
  uploadImage: async (body: FormData) => (await axiosInstance.post("/api/v1/auth/uploadImage", body, multipartConfig())).data,
  uploadBillImage: async (body: FormData) => (await axiosInstance.post("/api/v1/auth/uploadBillImage", body, multipartConfig())).data,
  validateNIN: async (body: FormData) => (await axiosInstance.post("/api/v1/auth/validateNIN", body, multipartConfig())).data,
  toggleBlockUser: async (email: string) => (await axiosInstance.put("/api/v1/auth/toggleBlockUser", { email })).data,
  getUserAccountDetails: async () => (await axiosInstance.get("/api/v1/auth/getUserAccountDetails")).data,
  // The collection provides no safe client flow for this call. Do not invoke it automatically.
  getDedicationVirtualAccount: async () => (await axiosInstance.get("/api/v1/transaction/getDedicationVirtualAccount")).data,
};
