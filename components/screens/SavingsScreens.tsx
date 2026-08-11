import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, Users, ChevronRight } from "lucide-react-native";
import { MOCK_SAVINGS, MOCK_PROGRAMS, fmt, pct } from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

// ─── Savings Dashboard Screen ────────────────────────────────────────────────
export function SavingsScreen() {
  const totalSaved = MOCK_SAVINGS.reduce((acc, curr) => acc + curr.current, 0);
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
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
              onPress={() => pNav.toSavingsPrograms()}
              style={styles.tabItem}
            >
              <Text style={styles.tabText}>Thrift Groups</Text>
            </TouchableOpacity>
          </View>

          {/* Active Personal Goals */}
          <View style={{ gap: 12, marginTop: 16 }}>
            {MOCK_SAVINGS.map((s) => (
              <TouchableOpacity
                key={s.id}
                activeOpacity={0.8}
                onPress={() => pNav.toSavingsDetail()}
                style={styles.savingsCard}
              >
                <View style={styles.savingsRowTop}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View style={[styles.goalIconCircle, { backgroundColor: `${s.color}15` }]}>
                      <Text style={{ fontSize: 22 }}>{s.icon}</Text>
                    </View>
                    <View>
                      <Text style={styles.savingsGoalName}>{s.name}</Text>
                      <Text style={styles.savingsFreq}>{s.freq} deposit</Text>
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
                  <Text style={styles.daysLeftText}>{s.daysLeft} days remaining</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Community Thrifts Promo Box */}
          <TouchableOpacity
            style={styles.thriftPromoBox}
            onPress={() => pNav.toSavingsPrograms()}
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
  const [goal, setGoal] = useState("");
  const [freq, setFreq] = useState("Weekly");
  const [autoDebit, setAutoDebit] = useState(true);
  const pNav = usePaveRouter();

  const createGoal = () => {
    Alert.alert("Goal Created 🎉", `Your savings goal "${name}" was created successfully!`);
    pNav.toSavings();
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Create Savings Goal" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <PaveInput
          label="Goal Name"
          placeholder="e.g. New Laptop, Rent, School Fees"
          value={name}
          onChangeText={setName}
        />

        <PaveInput
          label="Target Amount (₦)"
          placeholder="e.g. 500,000"
          type="number"
          value={goal}
          onChangeText={setGoal}
        />

        <Text style={styles.labelTitle}>Saving Frequency</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Daily", "Weekly", "Monthly"].map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFreq(f)}
              style={[
                styles.freqBtn,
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
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>Automatic Top-Up</Text>
            <Text style={styles.switchSub}>Deduct automatically from your PAVE wallet</Text>
          </View>
          <Switch
            value={autoDebit}
            onValueChange={setAutoDebit}
            trackColor={{ false: "#D1D5DB", true: "#3730A3" }}
          />
        </View>

        <View style={{ marginTop: 24 }}>
          <PaveBtn onPress={createGoal} disabled={!name || !goal}>
            Create Goal Now
          </PaveBtn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Savings Detail Screen ──────────────────────────────────────────────────
export function SavingsDetailScreen() {
  const s = MOCK_SAVINGS[0];
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title={s.name} onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Main Goal Card */}
        <View style={[styles.detailHeroCard, { backgroundColor: s.color }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={{ fontSize: 32 }}>{s.icon}</Text>
            <View>
              <Text style={styles.heroGoalName}>{s.name}</Text>
              <Text style={styles.heroGoalSub}>{s.freq} Deposit Plan</Text>
            </View>
          </View>

          <View style={{ marginTop: 20 }}>
            <Text style={styles.heroLabel}>Saved so far</Text>
            <Text style={styles.heroVal}>{fmt(s.current)}</Text>
            <Text style={styles.heroTarget}>Target Goal: {fmt(s.goal)}</Text>
          </View>

          <View style={styles.heroProgressTrack}>
            <View style={[styles.heroProgressBar, { width: `${pct(s.current, s.goal)}%` }]} />
          </View>
          <Text style={styles.heroProgressText}>{pct(s.current, s.goal)}% Completed</Text>
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <PaveBtn
              onPress={() => Alert.alert("Top Up", "Deposit added to savings!")}
              variant="primary"
            >
              Top Up Savings
            </PaveBtn>
          </View>
          <View style={{ flex: 1 }}>
            <PaveBtn
              onPress={() => Alert.alert("Withdraw", "Withdrawal initiated")}
              variant="outline"
            >
              Withdraw
            </PaveBtn>
          </View>
        </View>

        {/* Goal Rules & Details */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Goal Breakdown</Text>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Frequency</Text>
            <Text style={styles.ruleVal}>{s.freq}</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Days Left</Text>
            <Text style={styles.ruleVal}>{s.daysLeft} Days</Text>
          </View>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Interest Rate</Text>
            <Text style={[styles.ruleVal, { color: "#059669" }]}>12.5% p.a.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Savings Programs Screen ─────────────────────────────────────────────────
export function SavingsProgramsScreen() {
  const pNav = usePaveRouter();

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

            <PaveBtn onPress={() => pNav.toJoinProgram()} small full={false}>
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
  const pNav = usePaveRouter();

  const joinGroup = () => {
    Alert.alert("Joined Group 🎉", `Welcome to ${p.name}!`);
    pNav.toSavingsPrograms();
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

        <View style={{ marginTop: 20 }}>
          <PaveBtn onPress={joinGroup}>Agree & Join Group</PaveBtn>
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
    paddingHorizontal: 20,
    marginTop: 16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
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
});
