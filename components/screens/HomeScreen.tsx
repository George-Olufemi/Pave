import React, { useState } from "react";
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
  Bell,
  Eye,
  EyeOff,
  Copy,
  ArrowUpRight,
  ArrowDownLeft,
  Zap,
  Phone,
  Plus,
} from "lucide-react-native";
import { MOCK_SAVINGS, MOCK_TRANSACTIONS, SPEND_DATA, fmt, pct } from "@/constants/pave-data";
import { PaveAvatar, PaveBadge, PaveAreaChart } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function HomeScreen() {
  const [balVisible, setBalVisible] = useState(true);
  const pNav = usePaveRouter();

  const quickActions = [
    { icon: <ArrowUpRight size={20} color="#3730A3" />, label: "Transfer", bg: "#EEF2FF", action: () => pNav.toTransfer() },
    { icon: <Zap size={20} color="#059669" />, label: "Bills", bg: "#ECFDF5", action: () => pNav.toBills() },
    { icon: <Phone size={20} color="#D97706" />, label: "Airtime", bg: "#FFFBEB", action: () => pNav.toAirtime() },
    { icon: <Plus size={20} color="#7C3AED" />, label: "Fund", bg: "#F5F3FF", action: () => pNav.toFundWallet() },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header Banner */}
        <View style={styles.headerGradient}>
          <View style={styles.headerTopRow}>
            <View style={styles.userInfoRow}>
              <PaveAvatar name="Emeka Adeyemi" size={42} color="#6366F1" />
              <View>
                <Text style={styles.greetingText}>Good morning,</Text>
                <Text style={styles.userNameText}>Emeka 👋</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.bellButton}
              onPress={() => pNav.toNotifications()}
            >
              <Bell size={20} color="#FFFFFF" />
              <View style={styles.bellBadge} />
            </TouchableOpacity>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceLabel}>Wallet Balance</Text>
              <TouchableOpacity onPress={() => setBalVisible(!balVisible)}>
                {balVisible ? (
                  <EyeOff size={18} color="rgba(255,255,255,0.7)" />
                ) : (
                  <Eye size={18} color="rgba(255,255,255,0.7)" />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.balanceValue}>
              {balVisible ? "₦247,500" : "₦ ••••••"}
            </Text>

            <View style={styles.accountRow}>
              <View>
                <Text style={styles.accountLabel}>Virtual Account</Text>
                <Text style={styles.accountNum}>9031 204 8871</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert("Copied!", "Account number copied to clipboard")}
              >
                <Copy size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.contentPadding}>
          {/* Quick Actions */}
          <View style={styles.quickActionsCard}>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((a) => (
                <TouchableOpacity
                  key={a.label}
                  activeOpacity={0.8}
                  onPress={a.action}
                  style={styles.actionItem}
                >
                  <View style={[styles.actionIconCircle, { backgroundColor: a.bg }]}>
                    {a.icon}
                  </View>
                  <Text style={styles.actionLabel}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* My Savings Summary */}
          <View style={styles.sectionMargin}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Savings</Text>
              <TouchableOpacity onPress={() => pNav.toSavings()}>
                <Text style={styles.seeAllText}>View all</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12 }}>
              {MOCK_SAVINGS.slice(0, 2).map((s) => (
                <TouchableOpacity
                  key={s.id}
                  activeOpacity={0.8}
                  onPress={() => pNav.toSavingsDetail()}
                  style={styles.savingsCard}
                >
                  <View style={styles.savingsRowTop}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                      <Text style={{ fontSize: 22 }}>{s.icon}</Text>
                      <View>
                        <Text style={styles.savingsGoalName}>{s.name}</Text>
                        <Text style={styles.savingsFreq}>{s.freq}</Text>
                      </View>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.savingsCurrent}>{fmt(s.current)}</Text>
                      <Text style={styles.savingsGoalTotal}>of {fmt(s.goal)}</Text>
                    </View>
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressBar,
                        {
                          width: `${pct(s.current, s.goal)}%`,
                          backgroundColor: s.color,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.savingsRowBottom}>
                    <Text style={styles.progressPctText}>{pct(s.current, s.goal)}% reached</Text>
                    <Text style={styles.daysLeftText}>{s.daysLeft} days left</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Weekly Spending Chart */}
          <View style={[styles.sectionMargin, styles.chartCard]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Weekly Spending</Text>
              <PaveBadge color="indigo">June 2024</PaveBadge>
            </View>
            <View style={{ marginTop: 10 }}>
              <PaveAreaChart data={SPEND_DATA} />
            </View>
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionMargin}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <TouchableOpacity onPress={() => pNav.toTransactions()}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 8 }}>
              {MOCK_TRANSACTIONS.slice(0, 4).map((t) => (
                <View key={t.id} style={styles.transactionRow}>
                  <View
                    style={[
                      styles.txIconCircle,
                      { backgroundColor: t.type === "credit" ? "#ECFDF5" : "#F9FAFB" },
                    ]}
                  >
                    {t.type === "credit" ? (
                      <ArrowDownLeft size={18} color="#059669" />
                    ) : (
                      <ArrowUpRight size={18} color="#6B7280" />
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.txDesc}>{t.desc}</Text>
                    <Text style={styles.txDate}>{t.date}</Text>
                  </View>

                  <Text
                    style={[
                      styles.txAmount,
                      { color: t.type === "credit" ? "#059669" : "#0D0F1C" },
                    ]}
                  >
                    {t.type === "credit" ? "+" : "-"}
                    {fmt(t.amount)}
                  </Text>
                </View>
              ))}
            </View>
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
  headerGradient: {
    backgroundColor: "#3730A3",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  userInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  greetingText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  userNameText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bellBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F59E0B",
  },
  balanceCard: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
  },
  balanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balanceLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    marginVertical: 6,
    letterSpacing: -0.5,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  accountLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.5)",
  },
  accountNum: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.9)",
  },
  contentPadding: {
    paddingHorizontal: 20,
    marginTop: -16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
  },
  quickActionsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  quickActionsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionItem: {
    alignItems: "center",
    gap: 6,
  },
  actionIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },
  sectionMargin: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3730A3",
  },
  savingsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  savingsRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  savingsGoalName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  savingsFreq: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  savingsCurrent: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  savingsGoalTotal: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F1F3FB",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  savingsRowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  progressPctText: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  daysLeftText: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  transactionRow: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  txIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  txDesc: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  txDate: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
});
