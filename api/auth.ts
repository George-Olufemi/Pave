import axiosInstance from "./axiosInstance";

export interface LoginPayload {
  email: string;
  password?: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phoneNumber: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface AcceptInvitationPayload {
  code: string;
}

export interface UserProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  wallet?: string;
  isKycVerified?: boolean;
  kycStatus?: string;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  isVerified?: boolean;
  isPin?: boolean;
  image?: string | null;
  role?: string;
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    const response = await axiosInstance.post("/api/v1/auth/login", payload);
    return response.data;
  },

  completeRegistration: async (payload: RegisterPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/auth/completeRegistration",
      payload
    );
    return response.data;
  },

  getProfile: async () => {
    const response = await axiosInstance.get("/api/v1/auth/getProfile");
    return response.data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/auth/forgotPassword",
      payload
    );
    return response.data;
  },

  acceptInvitation: async (payload: AcceptInvitationPayload) => {
    const response = await axiosInstance.post(
      "/api/v1/auth/acceptInvitation",
      payload
    );
    return response.data;
  },

  logout: async () => {
    const response = await axiosInstance.post("/api/v1/auth/logout");
    return response.data;
  },
};
