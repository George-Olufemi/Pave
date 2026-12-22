import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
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
import { useQuery } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import {
  SPEND_DATA,
  fmt,
  pct,
  ApiSavingsGoal,
  ApiTransaction,
  getDaysLeft,
  isCreditTransaction,
  formatTxDate,
} from "@/constants/pave-data";
import { PaveAvatar, PaveBadge, PaveAreaChart } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { walletApi, authApi, savingsApi, transactionsApi } from "@/api";

export function HomeScreen() {
  const [balVisible, setBalVisible] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const pNav = usePaveRouter();

  const { data: profileRes, refetch: refetchProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: authApi.getProfile,
  });

  const { data: balanceRes, refetch: refetchBalance } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: walletApi.getWalletBalance,
  });

  const { data: accountDetailsRes, refetch: refetchAccount } = useQuery({
    queryKey: ["userAccountDetails"],
    queryFn: walletApi.getUserAccountDetails,
  });

  const { data: savingsRes, refetch: refetchSavings } = useQuery({
    queryKey: ["savings"],
    queryFn: savingsApi.getAllSavings,
  });

  const { data: transactionsRes, refetch: refetchTransactions } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionsApi.getAllTransactions,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetchProfile(),
      refetchBalance(),
      refetchAccount(),
      refetchSavings(),
      refetchTransactions(),
    ]);
    setRefreshing(false);
  }, [refetchProfile, refetchBalance, refetchAccount, refetchSavings, refetchTransactions]);

  const user = profileRes?.user;
  const firstName = user?.firstName || user?.fullName?.split(" ")[0] || "";
  const fullName = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Profile details unavailable";
  
  const rawBalance = balanceRes?.balance ?? balanceRes?.data?.balance ?? user?.wallet;
  const balanceDisplay = rawBalance == null ? "Balance unavailable" : fmt(rawBalance);

  const bankAccount = accountDetailsRes?.user || accountDetailsRes?.data?.user || accountDetailsRes?.data;

  const savingsList: ApiSavingsGoal[] = savingsRes?.data?.savings || savingsRes?.savings || [];
  const transactionsList: ApiTransaction[] = transactionsRes?.transactions || transactionsRes?.data?.transactions || transactionsRes?.data || [];

  const quickActions = [
    { icon: <ArrowUpRight size={20} color="#3730A3" />, label: "Transfer", bg: "#EEF2FF", action: () => pNav.toTransfer() },
    { icon: <Zap size={20} color="#059669" />, label: "Bills", bg: "#ECFDF5", action: () => pNav.toBills() },
    { icon: <Phone size={20} color="#D97706" />, label: "Airtime", bg: "#FFFBEB", action: () => pNav.toAirtime() },
    { icon: <Plus size={20} color="#7C3AED" />, label: "Fund", bg: "#F5F3FF", action: () => pNav.toFundWallet() },
  ];

  const getGoalColor = (index: number) => {
    const colors = ["#3730A3", "#059669", "#D97706", "#7C3AED"];
    return colors[index % colors.length];
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFFFFF"
            colors={["#3730A3"]}
          />
        }
      >
        {/* Header Banner */}
        <View style={styles.headerGradient}>
          <View style={styles.headerTopRow}>
            <View style={styles.userInfoRow}>
              <PaveAvatar name={fullName} size={42} color="#6366F1" />
              <View>
                <Text style={styles.greetingText}>Good morning,</Text>
                <Text style={styles.userNameText}>{firstName} 👋</Text>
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
              {balVisible ? balanceDisplay : "₦ ••••••"}
            </Text>

            <View style={styles.accountRow}>
              <View>
                <Text style={styles.accountLabel}>{bankAccount?.bankName || "Account details unavailable"}</Text>
                <Text style={styles.accountNum}>{bankAccount?.accountNumber || "Not provided"}</Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  Toast.show({
                    type: "success",
                    text1: "Copied!",
                    text2: bankAccount?.accountNumber ? `Account Number ${bankAccount.accountNumber} copied to clipboard` : "No account number is available to copy",
                  })
                }
              >
                <Copy size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.contentPadding}>
          {/* My Savings Summary */}
          <View style={styles.sectionMargin}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Savings</Text>
              <TouchableOpacity onPress={() => pNav.toSavings()}>
                <Text style={styles.seeAllText}>View all</Text>
              </TouchableOpacity>
            </View>

            {savingsList.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No active savings goals found.</Text>
                <TouchableOpacity onPress={() => pNav.toCreateSavings()} style={styles.createLink}>
                  <Text style={styles.createLinkText}>+ Create a Goal</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {savingsList.slice(0, 2).map((s, idx) => {
                  const currentNum = Number(s.totalSaved) || 0;
                  const targetNum = Number(s.targetAmount) || 0;
                  const progress = pct(currentNum, targetNum);
                  const daysLeft = getDaysLeft(s.endDate);
                  const cardColor = getGoalColor(idx);

                  return (
                    <TouchableOpacity
                      key={s.id}
                      activeOpacity={0.8}
                      onPress={() => pNav.toSavingsDetail(s.id)}
                      style={styles.savingsCard}
                    >
                      <View style={styles.savingsRowTop}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                          <Text style={{ fontSize: 22 }}>🎯</Text>
                          <View>
                            <Text style={styles.savingsGoalName}>{s.name}</Text>
                            <Text style={styles.savingsFreq}>
                              {s.frequency ? s.frequency.charAt(0).toUpperCase() + s.frequency.slice(1) : "Savings"}
                            </Text>
                          </View>
                        </View>

                        <View style={{ alignItems: "flex-end" }}>
                          <Text style={styles.savingsCurrent}>{fmt(currentNum)}</Text>
                          <Text style={styles.savingsGoalTotal}>of {fmt(targetNum)}</Text>
                        </View>
                      </View>

                      {/* Progress Bar */}
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressBar,
                            {
                              width: `${progress}%`,
                              backgroundColor: cardColor,
                            },
                          ]}
                        />
                      </View>

                      <View style={styles.savingsRowBottom}>
                        <Text style={styles.progressPctText}>{progress}% reached</Text>
                        <Text style={styles.daysLeftText}>{daysLeft} days left</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionMargin}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <TouchableOpacity onPress={() => pNav.toTransactions()}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            {transactionsList.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No recent transactions found.</Text>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                {transactionsList.slice(0, 4).map((t) => {
                  const isCredit = isCreditTransaction(t);
                  const description = t.description || t.transactionType || "Transaction";
                  const dateFormatted = formatTxDate(t.createdAt);
                  const amountVal = Number(t.amount) || 0;

                  return (
                    <View key={t.id} style={styles.transactionRow}>
                      <View
                        style={[
                          styles.txIconCircle,
                          { backgroundColor: isCredit ? "#ECFDF5" : "#F9FAFB" },
                        ]}
                      >
                        {isCredit ? (
                          <ArrowDownLeft size={18} color="#059669" />
                        ) : (
                          <ArrowUpRight size={18} color="#6B7280" />
                        )}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.txDesc} numberOfLines={1}>
                          {description}
                        </Text>
                        <Text style={styles.txDate}>{dateFormatted}</Text>
                      </View>

                      <Text
                        style={[
                          styles.txAmount,
                          { color: isCredit ? "#059669" : "#0D0F1C" },
                        ]}
                      >
                        {isCredit ? "+" : "-"}
                        {fmt(amountVal)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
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
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
    paddingBottom: 40,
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
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
  },
  createLink: {
    marginTop: 8,
  },
  createLinkText: {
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
