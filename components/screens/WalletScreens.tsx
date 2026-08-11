import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Plus,
  Send,
  Zap,
  Phone,
  QrCode,
  Landmark,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  CreditCard,
  Building,
  Smartphone,
  X,
  Lock,
} from "lucide-react-native";
import { MOCK_TRANSACTIONS, fmt } from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

// ─── Wallet Screen ──────────────────────────────────────────────────────────
export function WalletScreen() {
  const pNav = usePaveRouter();

  const actions = [
    { icon: <Plus size={20} color="#3730A3" />, label: "Fund Wallet", action: () => pNav.toFundWallet(), bg: "#EEF2FF" },
    { icon: <Send size={20} color="#059669" />, label: "Transfer", action: () => pNav.toTransfer(), bg: "#ECFDF5" },
    { icon: <Zap size={20} color="#D97706" />, label: "Pay Bills", action: () => pNav.toBills(), bg: "#FFFBEB" },
    { icon: <Phone size={20} color="#7C3AED" />, label: "Airtime & Data", action: () => pNav.toAirtime(), bg: "#F5F3FF" },
    { icon: <QrCode size={20} color="#DB2777" />, label: "QR Pay", action: () => Alert.alert("QR Pay", "Scan QR Code"), bg: "#FDF2F8" },
    { icon: <Landmark size={20} color="#0891B2" />, label: "Virtual Bank", action: () => Alert.alert("Virtual Bank", "Wema Bank 9031 204 8871"), bg: "#ECFEFF" },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Wallet Banner */}
        <View style={styles.walletHeader}>
          <View style={styles.walletTopRow}>
            <Text style={styles.walletTitle}>My Wallet</Text>
          </View>

          <Text style={styles.availText}>Available Balance</Text>
          <Text style={styles.walletVal}>₦247,500.00</Text>

          <TouchableOpacity
            style={styles.virtPill}
            onPress={() => Alert.alert("Copied!", "Virtual Account Number copied")}
          >
            <Landmark size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.virtText}>PAVE / Wema: </Text>
            <Text style={styles.virtNum}>9031 204 8871</Text>
            <Copy size={12} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>

        <View style={styles.contentPadding}>
          {/* Actions Grid */}
          <View style={styles.actionsCard}>
            <View style={styles.gridContainer}>
              {actions.map((a) => (
                <TouchableOpacity
                  key={a.label}
                  activeOpacity={0.8}
                  onPress={a.action}
                  style={styles.gridItem}
                >
                  <View style={[styles.gridIconCircle, { backgroundColor: a.bg }]}>
                    {a.icon}
                  </View>
                  <Text style={styles.gridLabel}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Money In & Money Out Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <View style={[styles.statBadge, { backgroundColor: "#ECFDF5" }]}>
                  <ArrowDownLeft size={14} color="#059669" />
                </View>
                <Text style={styles.statLabel}>Money In</Text>
              </View>
              <Text style={[styles.statVal, { color: "#059669" }]}>₦165,000</Text>
            </View>

            <View style={styles.statCard}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <View style={[styles.statBadge, { backgroundColor: "#FEF2F2" }]}>
                  <ArrowUpRight size={14} color="#DC2626" />
                </View>
                <Text style={styles.statLabel}>Money Out</Text>
              </View>
              <Text style={[styles.statVal, { color: "#DC2626" }]}>₦68,500</Text>
            </View>
          </View>

          {/* Transactions */}
          <View style={{ marginTop: 24 }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Wallet History</Text>
              <TouchableOpacity onPress={() => pNav.toTransactions()}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 8 }}>
              {MOCK_TRANSACTIONS.map((t) => (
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

// ─── Fund Wallet Screen ──────────────────────────────────────────────────────
export function FundWalletScreen() {
  const [method, setMethod] = useState("bank");
  const [amount, setAmount] = useState("20000");
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Fund Wallet" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Method selector */}
        <View style={styles.methodRow}>
          {[
            { id: "bank", label: "Bank Transfer", icon: <Building size={16} color={method === "bank" ? "#FFFFFF" : "#374151"} /> },
            { id: "card", label: "Debit Card", icon: <CreditCard size={16} color={method === "card" ? "#FFFFFF" : "#374151"} /> },
            { id: "ussd", label: "USSD Code", icon: <Smartphone size={16} color={method === "ussd" ? "#FFFFFF" : "#374151"} /> },
          ].map((m) => (
            <TouchableOpacity
              key={m.id}
              activeOpacity={0.8}
              onPress={() => setMethod(m.id)}
              style={[
                styles.methodBtn,
                method === m.id && styles.methodBtnActive,
              ]}
            >
              {m.icon}
              <Text
                style={[
                  styles.methodText,
                  method === m.id && styles.methodTextActive,
                ]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {method === "bank" ? (
          <View style={styles.bankBox}>
            <Text style={styles.bankNotice}>
              Transfer to your unique PAVE virtual account to top up instantly.
            </Text>

            <View style={styles.bankDetailCard}>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Bank Name</Text>
                <Text style={styles.detailVal}>Wema Bank / PAVE</Text>
              </View>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Account Number</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={[styles.detailVal, { fontFamily: "monospace", fontSize: 16 }]}>
                    9031 204 8871
                  </Text>
                  <TouchableOpacity
                    onPress={() => Alert.alert("Copied!", "Account number copied")}
                  >
                    <Copy size={16} color="#3730A3" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Account Name</Text>
                <Text style={styles.detailVal}>Emeka Adeyemi - PAVE</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <PaveInput
              label="Amount to Fund (₦)"
              placeholder="e.g. 10000"
              type="number"
              value={amount}
              onChangeText={setAmount}
            />
            <PaveBtn
              onPress={() => {
                Alert.alert("Success 🎉", `₦${amount} added to your wallet!`);
                pNav.toWallet();
              }}
            >
              Proceed to Pay {fmt(Number(amount) || 0)}
            </PaveBtn>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Transfer Screen ─────────────────────────────────────────────────────────
export function TransferScreen() {
  const [tab, setTab] = useState("bank");
  const [accountNo, setAccountNo] = useState("0123456789");
  const [bank, setBank] = useState("GTBank");
  const [amount, setAmount] = useState("15000");
  const [note, setNote] = useState("Project contribution");
  const [pinModal, setPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const pNav = usePaveRouter();

  const confirmTransfer = () => {
    setPinModal(false);
    Alert.alert("Transfer Successful 🎉", `₦${amount} sent successfully to recipient!`);
    pNav.toWallet();
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Transfer Money" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Toggle PAVE user / Other Bank */}
        <View style={styles.tabToggleRow}>
          <TouchableOpacity
            onPress={() => setTab("bank")}
            style={[styles.toggleTab, tab === "bank" && styles.toggleTabActive]}
          >
            <Text style={[styles.toggleText, tab === "bank" && styles.toggleTextActive]}>
              To Other Bank
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab("pave")}
            style={[styles.toggleTab, tab === "pave" && styles.toggleTabActive]}
          >
            <Text style={[styles.toggleText, tab === "pave" && styles.toggleTextActive]}>
              To PAVE Tag
            </Text>
          </TouchableOpacity>
        </View>

        {tab === "bank" ? (
          <>
            <PaveInput
              label="Account Number"
              placeholder="0123456789"
              type="number"
              value={accountNo}
              onChangeText={setAccountNo}
            />
            <PaveInput
              label="Select Bank"
              placeholder="e.g. GTBank, Zenith, Kuda"
              value={bank}
              onChangeText={setBank}
            />
          </>
        ) : (
          <PaveInput
            label="PAVE Tag / Phone"
            placeholder="@username or phone number"
            value={accountNo}
            onChangeText={setAccountNo}
          />
        )}

        <PaveInput
          label="Amount (₦)"
          placeholder="0.00"
          type="number"
          value={amount}
          onChangeText={setAmount}
        />

        <PaveInput
          label="Note / Remarks (Optional)"
          placeholder="What is this for?"
          value={note}
          onChangeText={setNote}
        />

        <View style={{ marginTop: 20 }}>
          <PaveBtn onPress={() => setPinModal(true)}>
            Continue to Transfer
          </PaveBtn>
        </View>
      </ScrollView>

      {/* PIN Verification Modal */}
      <Modal visible={pinModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.modalTitle}>Confirm Transaction</Text>
              <TouchableOpacity onPress={() => setPinModal(false)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSummaryBox}>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>Transfer Amount</Text>
              <Text style={{ fontSize: 26, fontWeight: "800", color: "#3730A3" }}>
                {fmt(Number(amount) || 0)}
              </Text>
              <Text style={{ fontSize: 13, color: "#374151", marginTop: 4 }}>
                To: {accountNo} ({bank})
              </Text>
            </View>

            <PaveInput
              label="Enter 4-Digit Transaction PIN"
              type="password"
              placeholder="••••"
              value={pin}
              onChangeText={setPin}
              icon={<Lock size={18} color="#9CA3AF" />}
            />

            <PaveBtn onPress={confirmTransfer} disabled={pin.length < 4}>
              Authorize & Send
            </PaveBtn>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Bills Screen ────────────────────────────────────────────────────────────
export function BillsScreen() {
  const [billType, setBillType] = useState("electricity");
  const [provider, setProvider] = useState("IKEDC (Ikeja Electric)");
  const [meterNo, setMeterNo] = useState("4500982312");
  const [amount, setAmount] = useState("8500");
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Pay Utility Bills" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Bill Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
          {[
            { id: "electricity", label: "Electricity ⚡" },
            { id: "cable", label: "Cable TV 📺" },
            { id: "internet", label: "Internet 🌐" },
            { id: "water", label: "Water 💧" },
          ].map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setBillType(c.id)}
              style={[
                styles.pillBtn,
                billType === c.id && styles.pillBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  billType === c.id && styles.pillTextActive,
                ]}
              >
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <PaveInput
          label="Service Provider"
          placeholder="Select Provider"
          value={provider}
          onChangeText={setProvider}
        />

        <PaveInput
          label="Meter / Smartcard Number"
          placeholder="Enter Account Number"
          type="number"
          value={meterNo}
          onChangeText={setMeterNo}
        />

        <PaveInput
          label="Amount (₦)"
          placeholder="0.00"
          type="number"
          value={amount}
          onChangeText={setAmount}
        />

        <View style={{ marginTop: 20 }}>
          <PaveBtn
            onPress={() => {
              Alert.alert("Payment Successful 🎉", `Bill payment of ₦${amount} processed!`);
              pNav.toWallet();
            }}
          >
            Pay {fmt(Number(amount) || 0)} Now
          </PaveBtn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Airtime & Data Screen ──────────────────────────────────────────────────
export function AirtimeScreen() {
  const [telco, setTelco] = useState("MTN");
  const [phone, setPhone] = useState("08012345678");
  const [amount, setAmount] = useState("2000");
  const pNav = usePaveRouter();

  const telcos = ["MTN", "Airtel", "Glo", "9mobile"];
  const quickAmts = [500, 1000, 2000, 5000];

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Airtime & Data" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text style={styles.sectionLabel}>Select Network</Text>
        <View style={styles.telcoRow}>
          {telcos.map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTelco(t)}
              style={[
                styles.telcoBtn,
                telco === t && styles.telcoBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.telcoText,
                  telco === t && styles.telcoTextActive,
                ]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <PaveInput
          label="Phone Number"
          placeholder="08012345678"
          type="tel"
          value={phone}
          onChangeText={setPhone}
          icon={<Phone size={18} color="#9CA3AF" />}
        />

        <View>
          <Text style={styles.sectionLabel}>Select Amount</Text>
          <View style={styles.quickAmtsRow}>
            {quickAmts.map((a) => (
              <TouchableOpacity
                key={a}
                onPress={() => setAmount(a.toString())}
                style={[
                  styles.quickAmtPill,
                  amount === a.toString() && styles.quickAmtPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.quickAmtText,
                    amount === a.toString() && styles.quickAmtTextActive,
                  ]}
                >
                  ₦{a}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <PaveInput
          label="Custom Amount (₦)"
          placeholder="Enter custom amount"
          type="number"
          value={amount}
          onChangeText={setAmount}
        />

        <View style={{ marginTop: 20 }}>
          <PaveBtn
            onPress={() => {
              Alert.alert("Airtime Sent 🎉", `₦${amount} ${telco} airtime recharged to ${phone}!`);
              pNav.toWallet();
            }}
          >
            Buy {telco} Airtime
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
    backgroundColor: "#059669",
  },
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  walletHeader: {
    backgroundColor: "#059669",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  walletTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  walletTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  availText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  walletVal: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    marginVertical: 4,
  },
  virtPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
  },
  virtText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
  virtNum: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  contentPadding: {
    paddingHorizontal: 20,
    marginTop: -16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
  },
  actionsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 16,
  },
  gridItem: {
    width: "33.33%",
    alignItems: "center",
    gap: 6,
  },
  gridIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  statBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  statVal: {
    fontSize: 16,
    fontWeight: "700",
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
  methodRow: {
    flexDirection: "row",
    gap: 8,
  },
  methodBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  methodBtnActive: {
    borderColor: "#3730A3",
    backgroundColor: "#3730A3",
  },
  methodText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },
  methodTextActive: {
    color: "#FFFFFF",
  },
  bankBox: {
    gap: 14,
  },
  bankNotice: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  bankDetailCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  bankDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  detailVal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  tabToggleRow: {
    flexDirection: "row",
    backgroundColor: "#F1F3FB",
    borderRadius: 12,
    padding: 4,
  },
  toggleTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  toggleTabActive: {
    backgroundColor: "#FFFFFF",
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  toggleTextActive: {
    color: "#3730A3",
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
  modalSummaryBox: {
    backgroundColor: "#F1F3FB",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },
  pillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F3FB",
    marginRight: 8,
  },
  pillBtnActive: {
    backgroundColor: "#3730A3",
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  telcoRow: {
    flexDirection: "row",
    gap: 8,
  },
  telcoBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  telcoBtnActive: {
    borderColor: "#3730A3",
    backgroundColor: "#EEF2FF",
  },
  telcoText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  telcoTextActive: {
    color: "#3730A3",
  },
  quickAmtsRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickAmtPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F1F3FB",
    alignItems: "center",
  },
  quickAmtPillActive: {
    backgroundColor: "#3730A3",
  },
  quickAmtText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  quickAmtTextActive: {
    color: "#FFFFFF",
  },
});
