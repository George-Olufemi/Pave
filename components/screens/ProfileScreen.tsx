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
import { PaveAvatar, PaveBadge, PaveBtn } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function ProfileScreen() {
  const pNav = usePaveRouter();

  const options = [
    { icon: <ShieldCheck size={20} color="#059669" />, label: "KYC Identity Status", sub: "Verified • Tier 3", action: () => pNav.toKycApproved() },
    { icon: <Settings size={20} color="#3730A3" />, label: "App Settings", sub: "Biometrics, Notifications, Privacy", action: () => pNav.toSettings() },
    { icon: <Landmark size={20} color="#D97706" />, label: "Linked Bank Accounts", sub: "GTBank, Wema Bank", action: () => pNav.toSettings() },
    { icon: <Bell size={20} color="#7C3AED" />, label: "Notifications & Alerts", sub: "Preferences", action: () => pNav.toNotifications() },
    { icon: <Share2 size={20} color="#DB2777" />, label: "Invite Friends & Earn", sub: "Get ₦1,000 per referral", action: () => pNav.toAcceptInvitation() },
    { icon: <HelpCircle size={20} color="#0891B2" />, label: "Help & Support", sub: "24/7 Live Chat & FAQs", action: () => pNav.toMessages() },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header Banner */}
        <View style={styles.profileHeader}>
          <Text style={styles.headerTitle}>Account Profile</Text>

          <View style={styles.avatarCard}>
            <PaveAvatar name="Emeka Adeyemi" size={64} color="#3730A3" />
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>Emeka Adeyemi</Text>
              <Text style={styles.profileEmail}>emeka@email.com • +234 801 234 5678</Text>
              <View style={{ marginTop: 6 }}>
                <PaveBadge color="green">Tier 3 Verified</PaveBadge>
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
              onPress={() => {
                Alert.alert("Logged Out", "You have been logged out of PAVE.");
                pNav.toLogin();
              }}
            >
              Log Out
            </PaveBtn>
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
    paddingHorizontal: 20,
    marginTop: 20,
    backgroundColor: "#F9FAFB",
    paddingTop: 20,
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
