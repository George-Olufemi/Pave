import { useRouter } from "expo-router";

export function usePaveRouter() {
  const router = useRouter();

  return {
    router,
    goBack: () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(tabs)" as any);
      }
    },
    toSplash: () => router.replace("/" as any),
    toOnboarding: () => router.push("/(auth)/onboarding" as any),
    toLogin: () => router.push("/(auth)/login" as any),
    toRegister: () => router.push("/(auth)/register" as any),
    toForgotPassword: () => router.push("/(auth)/forgot-password" as any),
    toResetPassword: () => router.push("/(auth)/reset-password" as any),
    toAcceptInvitation: () => router.push("/(auth)/accept-invitation" as any),

    toKycWelcome: () => router.push("/kyc/welcome" as any),
    toKycNin: () => router.push("/kyc/nin" as any),
    toKycIdType: () => router.push("/kyc/id-type" as any),
    toKycIdUpload: () => router.push("/kyc/id-upload" as any),
    toKycSelfie: () => router.push("/kyc/selfie" as any),
    toKycPending: () => router.push("/kyc/pending" as any),
    toKycApproved: () => router.push("/kyc/approved" as any),

    toHome: () => router.replace("/(tabs)" as any),
    toWallet: () => router.push("/(tabs)/wallet" as any),
    toSavings: () => router.push("/(tabs)/savings" as any),
    toMarketplace: () => router.push("/(tabs)/marketplace" as any),
    toMessages: () => router.push("/(tabs)/messages" as any),
    toProfile: () => router.push("/(tabs)/profile" as any),

    toFundWallet: () => router.push("/fund-wallet" as any),
    toTransfer: () => router.push("/transfer" as any),
    toBills: (tab?: string) => router.push(tab ? ({ pathname: "/bills", params: { tab } } as any) : ("/bills" as any)),
    toAirtime: () => router.push("/airtime" as any),
    toCreateSavings: () => router.push("/create-savings" as any),
    toSavingsDetail: (id?: string) => router.push(id ? ({ pathname: "/savings-detail", params: { id } } as any) : ("/savings-detail" as any)),
    toSavingsPrograms: () => router.push("/savings-programs" as any),
    toJoinProgram: () => router.push("/join-program" as any),
    toProductDetail: (id?: string) => router.push(id ? ({ pathname: "/product-detail", params: { id } } as any) : ("/product-detail" as any)),
    toPaymentPlan: (id?: string) => router.push(id ? ({ pathname: "/payment-plan", params: { id } } as any) : ("/payment-plan" as any)),
    toChat: () => router.push("/chat" as any),
    toGroupChat: () => router.push("/group-chat" as any),
    toTransactions: () => router.push("/transactions" as any),
    toNotifications: () => router.push("/notifications" as any),
    toSettings: () => router.push("/settings" as any),
  };
}
