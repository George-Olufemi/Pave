import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  RefreshControl,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, Users, ChevronRight, X } from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import {
  MOCK_PROGRAMS,
  fmt,
  pct,
  ApiSavingsGoal,
  getDaysLeft,
} from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { savingsApi, groupSavingsApi, authApi } from "@/api";

// Helper function to check KYC status and gate group savings features
const useKycCheck = () => {
  const pNav = usePaveRouter();
  const { data: userProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: authApi.getProfile,
  });

  const checkKycAndProceed = (onSuccessAction: () => void) => {
    const user = userProfile?.user || userProfile;
    const isVerified = user?.isKycVerified === true || user?.kycStatus === "approved";

    if (!isVerified) {
      Toast.show({
        type: "info",
        text1: "KYC Verification Required",
        text2: "Please complete identity verification to access group savings.",
      });
      pNav.toKycWelcome();
      return false;
    }

    onSuccessAction();
    return true;
  };

  return { checkKycAndProceed, userProfile };
};

// ─── Savings Dashboard Screen ────────────────────────────────────────────────
export function SavingsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const pNav = usePaveRouter();
  const { checkKycAndProceed } = useKycCheck();

  const { data: summaryData, refetch: refetchSavings } = useQuery({
    queryKey: ["savingsSummary"],
    queryFn: savingsApi.getAllSavings,
  });

  const savingsList: ApiSavingsGoal[] = summaryData?.data?.savings || summaryData?.savings || [];
  const totalSaved = savingsList.reduce((acc, curr) => acc + (Number(curr.totalSaved) || 0), 0);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetchSavings();
    setRefreshing(false);
  }, [refetchSavings]);

  const handleThriftGroupsTab = () => {
    checkKycAndProceed(() => {
      pNav.toSavingsPrograms();
    });
  };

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
        <View style={styles.savingsHeader}>
          <View style={styles.headerTopRow}>
            <Text style={styles.headerTitleText}>My Savings</Text>
            <TouchableOpacity
              style={styles.createSmallBtn}
              onPress={() => pNav.toCreateSavings()}
            >
              <Plus size={16} color="#FFFFFF" />
              <Text style={styles.createSmallText}>New Goal</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.totalLabel}>Total Savings Balance</Text>
          <Text style={styles.totalVal}>{fmt(totalSaved)}</Text>
        </View>

        <View style={styles.contentPadding}>
          {/* Navigation Tabs */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              onPress={() => pNav.toSavings()}
              style={[styles.tabItem, styles.tabItemActive]}
            >
              <Text style={[styles.tabText, styles.tabTextActive]}>Personal Goals</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleThriftGroupsTab}
              style={styles.tabItem}
            >
              <Text style={styles.tabText}>Thrift Groups</Text>
            </TouchableOpacity>
          </View>

          {/* Active Personal Goals */}
          {savingsList.length === 0 ? (
            <View style={[styles.emptyCard, { marginTop: 16 }]}>
              <Text style={styles.emptyText}>No savings goals yet. Create your first goal!</Text>
            </View>
          ) : (
            <View style={{ gap: 12, marginTop: 16 }}>
              {savingsList.map((s, idx) => {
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
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                        <View style={[styles.goalIconCircle, { backgroundColor: `${cardColor}15` }]}>
                          <Text style={{ fontSize: 22 }}>🎯</Text>
                        </View>
                        <View>
                          <Text style={styles.savingsGoalName}>{s.name}</Text>
                          <Text style={styles.savingsFreq}>
                            {s.frequency ? s.frequency.charAt(0).toUpperCase() + s.frequency.slice(1) : "Savings"} deposit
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
                      <Text style={styles.daysLeftText}>{daysLeft} days remaining</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Community Thrifts Promo Box */}
          <TouchableOpacity
            style={styles.thriftPromoBox}
            onPress={handleThriftGroupsTab}
          >
            <View style={styles.thriftIconCircle}>
              <Users size={24} color="#3730A3" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.thriftPromoTitle}>Join Community Thrift</Text>
              <Text style={styles.thriftPromoSub}>Save in groups with friends & trusted admins</Text>
            </View>
            <ChevronRight size={18} color="#3730A3" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Create Savings Goal Screen ──────────────────────────────────────────────
export function CreateSavingsScreen() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [goal, setGoal] = useState("");
  const [freq, setFreq] = useState("Weekly");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState("");
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload: any) => savingsApi.createSavings(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "Goal Created",
        text2: res?.message || `Your savings goal "${name}" was created successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ["savingsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["savings"] });
      pNav.toSavings();
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || `Failed to create savings goal.`;
      Toast.show({
        type: "error",
        text1: "Goal Creation Failed",
        text2: errMsg,
      });
    },
  });

  const createGoal = () => {
    createMutation.mutate({
      name,
      description: description || `Savings for ${name}`,
      amount: Number(amount) || 0,
      targetAmount: Number(goal) || 0,
      frequency: freq.toLowerCase(),
      startDate: startDate || new Date().toISOString().split("T")[0],
      endDate: endDate || undefined,
    });
  };

  const frequencies = ["Daily", "Weekly", "Monthly", "Bi-weekly", "Yearly"];

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Create Savings Goal" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <PaveInput
          label="Goal Name"
          placeholder="e.g. House Rent, School Fees"
          value={name}
          onChangeText={setName}
        />

        <PaveInput
          label="Description"
          placeholder="e.g. it's for my rent"
          value={description}
          onChangeText={setDescription}
        />

        <PaveInput
          label="Contribution Amount (₦)"
          placeholder="e.g. 2000"
          type="number"
          value={amount}
          onChangeText={setAmount}
        />

        <PaveInput
          label="Target Goal Amount (₦)"
          placeholder="e.g. 120000"
          type="number"
          value={goal}
          onChangeText={setGoal}
        />

        <Text style={styles.labelTitle}>Saving Frequency</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
          {frequencies.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFreq(f)}
              style={[
                styles.freqBtn,
                { marginRight: 8, paddingHorizontal: 16 },
                freq === f && styles.freqBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.freqText,
                  freq === f && styles.freqTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <PaveInput
          label="Start Date (YYYY-MM-DD)"
          placeholder="2026-07-19"
          value={startDate}
          onChangeText={setStartDate}
        />

        <PaveInput
          label="End Date (YYYY-MM-DD)"
          placeholder="2026-09-30"
          value={endDate}
          onChangeText={setEndDate}
        />

        <View style={{ marginTop: 24 }}>
          <PaveBtn
            onPress={createGoal}
            disabled={!name || !goal || !amount || createMutation.isPending}
            loading={createMutation.isPending}
          >
            Create Goal Now
          </PaveBtn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Savings Detail Screen ──────────────────────────────────────────────────
export function SavingsDetailScreen({ savingId }: { savingId?: string }) {
  const routerParams = useLocalSearchParams<{ id?: string }>();
  const id = savingId || routerParams.id;
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();

  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawRemarks, setWithdrawRemarks] = useState("");

  const { data: summaryData } = useQuery({
    queryKey: ["savings"],
    queryFn: savingsApi.getAllSavings,
    enabled: !id,
  });

  const fallbackSavings: ApiSavingsGoal[] = summaryData?.data?.savings || summaryData?.savings || [];
  const targetId = id || fallbackSavings[0]?.id;

  const { data: detailData } = useQuery({
    queryKey: ["savingsDetail", targetId],
    queryFn: () => savingsApi.getSavingById(targetId!),
    enabled: !!targetId,
  });

  const saving: ApiSavingsGoal | null =
    detailData?.data || detailData?.saving || fallbackSavings.find((x) => x.id === targetId) || null;

  const withdrawMutation = useMutation({
    mutationFn: (payload: { amount: number; remarks?: string }) =>
      savingsApi.withdraw(targetId!, payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "Withdrawal Successful",
        text2: res?.message || "Withdrawal completed successfully.",
      });
      setIsWithdrawModalOpen(false);
      setWithdrawAmount("");
      setWithdrawRemarks("");
      queryClient.invalidateQueries({ queryKey: ["savingsDetail", targetId] });
      queryClient.invalidateQueries({ queryKey: ["savingsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["savings"] });
      queryClient.invalidateQueries({ queryKey: ["walletBalance"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || "Withdrawal failed. Please try again.";
      Toast.show({
        type: "error",
        text1: "Withdrawal Failed",
        text2: errMsg,
      });
    },
  });

  const currentSaved = Number(saving?.totalSaved) || 0;
  const targetAmount = Number(saving?.targetAmount) || 0;
  const progressPct = pct(currentSaved, targetAmount);
  const daysRemaining = getDaysLeft(saving?.endDate);

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title={saving?.name || "Savings Detail"} onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Main Goal Card */}
        <View style={[styles.detailHeroCard, { backgroundColor: "#3730A3" }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={{ fontSize: 32 }}>🎯</Text>
            <View>
              <Text style={styles.heroGoalName}>{saving?.name || "Savings Goal"}</Text>
              <Text style={styles.heroGoalSub}>
                {saving?.frequency ? saving.frequency.charAt(0).toUpperCase() + saving.frequency.slice(1) : "Savings"} Plan
              </Text>
            </View>
          </View>

        <View style={{ marginTop: 20 }}>
            <Text style={styles.heroLabel}>Saved so far</Text>
            <Text style={styles.heroVal}>{fmt(currentSaved)}</Text>
            <Text style={styles.heroTarget}>Target Goal: {fmt(targetAmount)}</Text>
          </View>

          <View style={styles.heroProgressTrack}>
            <View style={[styles.heroProgressBar, { width: `${progressPct}%` }]} />
          </View>
          <Text style={styles.heroProgressText}>{progressPct}% Completed</Text>
        </View>

        {/* Goal Rules & Details */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Goal Breakdown</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Frequency</Text>
            <Text style={styles.ruleVal}>
              {saving?.frequency ? saving.frequency.charAt(0).toUpperCase() + saving.frequency.slice(1) : "N/A"}
            </Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Description</Text>
            <Text style={styles.ruleVal}>{saving?.description || "N/A"}</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Days Left</Text>
            <Text style={styles.ruleVal}>{daysRemaining} Days</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Status</Text>
            <Text style={[styles.ruleVal, { color: saving?.status === "active" ? "#059669" : "#6B7280" }]}>
              {saving?.status ? saving.status.toUpperCase() : "ACTIVE"}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <PaveBtn
              onPress={() => setIsWithdrawModalOpen(true)}
              variant="outline"
              disabled={withdrawMutation.isPending}
            >
              Withdraw
            </PaveBtn>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sheet Modal for Withdrawal */}
      <Modal visible={isWithdrawModalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.modalTitle}>Withdraw Funds</Text>
              <TouchableOpacity onPress={() => setIsWithdrawModalOpen(false)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 16 }}>
              <PaveInput
                label="Amount (₦)"
                placeholder="e.g. 200000"
                type="number"
                value={withdrawAmount}
                onChangeText={setWithdrawAmount}
              />

              <PaveInput
                label="Remarks"
                placeholder="e.g. it's for my rent"
                value={withdrawRemarks}
                onChangeText={setWithdrawRemarks}
              />

              <PaveBtn
                onPress={() => {
                  const amt = Number(withdrawAmount);
                  if (!amt || amt <= 0) {
                    Toast.show({
                      type: "error",
                      text1: "Invalid Amount",
                      text2: "Please enter a valid amount to withdraw.",
                    });
                    return;
                  }
                  withdrawMutation.mutate({ amount: amt, remarks: withdrawRemarks });
                }}
                disabled={withdrawMutation.isPending || !withdrawAmount}
                loading={withdrawMutation.isPending}
              >
                Confirm Withdrawal
              </PaveBtn>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Savings Programs Screen ─────────────────────────────────────────────────
export function SavingsProgramsScreen() {
  const pNav = usePaveRouter();
  const { checkKycAndProceed } = useKycCheck();

  const { data: programsData } = useQuery({
    queryKey: ["groupSavings"],
    queryFn: groupSavingsApi.getAllGroups,
  });

  const handleJoinPress = () => {
    checkKycAndProceed(() => {
      pNav.toJoinProgram();
    });
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Community Thrift Groups" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text style={styles.sectionSubText}>
          Join trusted thrift & cooperative savings circles managed by vetted administrators.
        </Text>

        {MOCK_PROGRAMS.map((p) => (
          <View key={p.id} style={styles.programCard}>
            <View style={styles.programHeader}>
              <View style={styles.programIconCircle}>
                <Users size={20} color="#3730A3" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.programName}>{p.name}</Text>
                <Text style={styles.programAdmin}>Admin: {p.admin}</Text>
              </View>
              <PaveBadge color="indigo">{p.members} Members</PaveBadge>
            </View>

            <View style={styles.programDetailsGrid}>
              <View>
                <Text style={styles.progDetailLabel}>Group Target</Text>
                <Text style={styles.progDetailVal}>{fmt(p.target)}</Text>
              </View>
              <View>
                <Text style={styles.progDetailLabel}>Next Due</Text>
                <Text style={styles.progDetailVal}>{p.nextDue}</Text>
              </View>
              <View>
                <Text style={styles.progDetailLabel}>Frequency</Text>
                <Text style={styles.progDetailVal}>{p.freq}</Text>
              </View>
            </View>

            <PaveBtn onPress={handleJoinPress} small full={false}>
              View & Join Group
            </PaveBtn>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Join Program Screen ────────────────────────────────────────────────────
export function JoinProgramScreen() {
  const p = MOCK_PROGRAMS[0];
  const [inviteCode, setInviteCode] = useState("");
  const pNav = usePaveRouter();
  const { checkKycAndProceed } = useKycCheck();

  const joinMutation = useMutation({
    mutationFn: (payload: any) => groupSavingsApi.joinGroup(payload),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Joined Group",
        text2: `Welcome to ${p.name}!`,
      });
      pNav.toSavingsPrograms();
    },
    onError: (error: any) => { Toast.show({ type: "error", text1: "Could not join group", text2: error?.response?.data?.message || "Please check the invite code and try again." }); },
  });

  const handleConfirmJoin = () => {
    checkKycAndProceed(() => {
      if (!inviteCode.trim()) {
        Toast.show({ type: "error", text1: "Invite code required", text2: "Enter the group invite code to continue." });
        return;
      }
      joinMutation.mutate({ inviteCode: inviteCode.trim() });
    });
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Group Details" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={styles.joinHeroBox}>
          <View style={styles.joinHeroIcon}>
            <Users size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.joinHeroTitle}>{p.name}</Text>
          <Text style={styles.joinHeroSub}>Managed by {p.admin}</Text>
        </View>

        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Group Terms & Rules</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Contribution Target</Text>
            <Text style={styles.ruleVal}>₦45,000 / month</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Total Members</Text>
            <Text style={styles.ruleVal}>{p.members} Members</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Payout System</Text>
            <Text style={styles.ruleVal}>Rotational Monthly</Text>
          </View>
        </View>

        <PaveInput label="Invite code" placeholder="Enter invite code" value={inviteCode} onChangeText={setInviteCode} />
        <View style={{ marginTop: 20 }}>
          <PaveBtn onPress={handleConfirmJoin} disabled={joinMutation.isPending} loading={joinMutation.isPending}>
            Agree & Join Group
          </PaveBtn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#3730A3",
  },
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  savingsHeader: {
    backgroundColor: "#3730A3",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  createSmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  createSmallText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  totalLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  totalVal: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 4,
  },
  contentPadding: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
    paddingBottom: 40,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#F1F3FB",
    borderRadius: 14,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: "#FFFFFF",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  tabTextActive: {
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
  goalIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  savingsGoalName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  savingsFreq: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  savingsCurrent: {
    fontSize: 15,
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
  thriftPromoBox: {
    marginTop: 20,
    backgroundColor: "#EEF2FF",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  thriftIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  thriftPromoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  thriftPromoSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  labelTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  freqBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  freqBtnActive: {
    borderColor: "#3730A3",
    backgroundColor: "#EEF2FF",
  },
  freqText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  freqTextActive: {
    color: "#3730A3",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  switchSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  detailHeroCard: {
    borderRadius: 22,
    padding: 20,
  },
  heroGoalName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  heroGoalSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  heroLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  heroVal: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    marginVertical: 4,
  },
  heroTarget: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
  },
  heroProgressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginTop: 16,
    overflow: "hidden",
  },
  heroProgressBar: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
  },
  heroProgressText: {
    fontSize: 12,
    color: "#FFFFFF",
    marginTop: 6,
    fontWeight: "600",
  },
  rulesCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  rulesTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  ruleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ruleLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  ruleVal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  sectionSubText: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  programCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F3FB",
    gap: 14,
  },
  programHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  programIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  programName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  programAdmin: {
    fontSize: 12,
    color: "#6B7280",
  },
  programDetailsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
  },
  progDetailLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  progDetailVal: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0D0F1C",
    marginTop: 2,
  },
  joinHeroBox: {
    backgroundColor: "#3730A3",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
  },
  joinHeroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  joinHeroTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  joinHeroSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D0F1C",
  },
});
