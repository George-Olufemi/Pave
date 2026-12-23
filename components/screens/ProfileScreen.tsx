import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ShieldCheck,
  Settings,
  HelpCircle,
  ChevronRight,
  Landmark,
  Bell,
  Share2,
} from "lucide-react-native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PaveAvatar, PaveBadge, PaveBtn } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { userApi, authApi } from "@/api";
import { clearAuthSession } from "@/api/session";
import Toast from "react-native-toast-message";

export function ProfileScreen() {
  const pNav = usePaveRouter();

  const { data: profileData } = useQuery({
    queryKey: ["userProfile"],
    queryFn: userApi.getProfile,
  });

  const user = profileData?.user;
  const fullName = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Profile details unavailable";
  const email = user?.email || "";
  const phone = user?.phoneNumber || "";
  const isKycVerified = user?.isKycVerified || user?.kycStatus === "approved";

  const logoutMutation = useMutation({ mutationFn: clearAuthSession, onSuccess: () => { Toast.show({ type: "success", text1: "Logged Out", text2: "You have been logged out of PAVE." }); pNav.router.replace("/(auth)/login" as any); } });
  const handleLogout = () => logoutMutation.mutate();
  const deleteAccountMutation = useMutation({ mutationFn: (emailAddress: string) => authApi.toggleBlockUser(emailAddress), onSuccess: async () => { await clearAuthSession(); Toast.show({ type: "success", text1: "Account deactivated" }); pNav.router.replace("/(auth)/login" as any); }, onError: (error: any) => Toast.show({ type: "error", text1: "Unable to deactivate account", text2: error?.response?.data?.message || error?.response?.data?.error || "Please try again later." }) });
  const confirmDeleteAccount = () => { if (!user?.email) return; Alert.alert("Deactivate account?", "This changes your account status. Continue only if you intend to deactivate it.", [{ text: "Cancel", style: "cancel" }, { text: "Deactivate", style: "destructive", onPress: () => deleteAccountMutation.mutate(user.email!) }]); };

  const options = [
    { icon: <Settings size={20} color="#3730A3" />, label: "Edit Profile", sub: "Update contact and address details", action: () => pNav.router.push("/profile-edit" as any) },
    {
      icon: <ShieldCheck size={20} color={isKycVerified ? "#059669" : "#D97706"} />,
      label: "KYC Identity Status",
      sub: isKycVerified ? "Verified" : `Status: ${user?.kycStatus || "pending"}`,
      action: () => (isKycVerified ? pNav.toKycApproved() : pNav.toKycWelcome()),
    },
    { icon: <ShieldCheck size={20} color="#3730A3" />, label: "PIN security", sub: "Create, update or reset your PIN", action: () => pNav.router.push("/pin" as any) },
    { icon: <Settings size={20} color="#3730A3" />, label: "App Settings", sub: "Biometrics, Notifications, Privacy", action: () => pNav.toSettings() },
    { icon: <Bell size={20} color="#7C3AED" />, label: "Notifications & Alerts", sub: "Preferences", action: () => pNav.toNotifications() },
    { icon: <Share2 size={20} color="#DB2777" />, label: "Join a group", sub: "Join a savings group with your friends", action: () => pNav.toAcceptInvitation() },
    // { icon: <HelpCircle size={20} color="#0891B2" />, label: "Help & Support", sub: "24/7 Live Chat & FAQs", action: () => pNav.toMessages() },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header Banner */}
        <View style={styles.profileHeader}>
          <Text style={styles.headerTitle}>Account Profile</Text>

          <View style={styles.avatarCard}>
            <PaveAvatar name={fullName} size={64} color="#3730A3" />
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>{fullName}</Text>
              <Text style={styles.profileEmail}>{email} • {phone}</Text>
              <View style={{ marginTop: 6 }}>
                <PaveBadge color={isKycVerified ? "green" : "gold"}>
                  {isKycVerified ? "Verified User" : `KYC: ${user?.kycStatus || "pending"}`}
                </PaveBadge>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.contentPadding}>
          <View style={styles.menuCard}>
            {options.map((o, index) => (
              <TouchableOpacity
                key={o.label}
                activeOpacity={0.8}
                onPress={o.action}
                style={[
                  styles.menuItem,
                  index < options.length - 1 && styles.menuBorder,
                ]}
              >
                <View style={styles.menuIconCircle}>{o.icon}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuLabel}>{o.label}</Text>
                  <Text style={styles.menuSub}>{o.sub}</Text>
                </View>
                <ChevronRight size={18} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ marginTop: 24 }}>
            <PaveBtn
              variant="danger"
              onPress={handleLogout}
              disabled={logoutMutation.isPending}
              loading={logoutMutation.isPending}
            >
              Log Out
            </PaveBtn>
            <PaveBtn variant="ghost" onPress={confirmDeleteAccount} disabled={!user?.email || deleteAccountMutation.isPending} loading={deleteAccountMutation.isPending}>Deactivate Account</PaveBtn>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#3730A3",
  },
  profileHeader: {
    backgroundColor: "#3730A3",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  avatarCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  profileName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  profileEmail: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 2,
  },
  contentPadding: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 20,
    backgroundColor: "#F9FAFB",
    paddingTop: 20,
    paddingBottom: 40,
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F1F3FB",
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  menuIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F3FB",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  menuSub: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 1,
  },
});
