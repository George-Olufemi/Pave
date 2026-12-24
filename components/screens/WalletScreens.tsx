import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  BackHandler,
  TouchableOpacity,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  Linking,
  ActivityIndicator,
  FlatList,
  Platform,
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
  Key,
  Tv,
  DollarSign,
  ChevronDown,
  CheckCircle,
} from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { useLocalSearchParams } from "expo-router";
import { fmt, ApiTransaction, isCreditTransaction, formatTxDate } from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { walletApi, transactionsApi, billsApi, pinApi, DataVariation, TvVariation } from "@/api";

// ─── Wallet Screen ──────────────────────────────────────────────────────────
export function WalletScreen() {
  const pNav = usePaveRouter();

  const { data: balanceData, isLoading: balanceLoading, isError: balanceError } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: walletApi.getWalletBalance,
  });

  const { data: accountData } = useQuery({
    queryKey: ["userAccountDetails"],
    queryFn: walletApi.getUserAccountDetails,
  });

  const { data: txData } = useQuery({
    queryKey: ["recentTransactions"],
    queryFn: transactionsApi.getAllTransactions,
  });

  const currentBalance = balanceData?.balance ?? balanceData?.data?.balance;
  const userAccount = accountData?.user || accountData?.data?.user || accountData?.data;
  const accountNumber = userAccount?.accountNumber;
  const bankName = userAccount?.bankName;

  const transactionsList: ApiTransaction[] = txData?.transactions || txData?.data?.transactions || txData?.data || [];

  const actions = [
    { icon: <Plus size={20} color="#3730A3" />, label: "Fund Wallet", action: () => pNav.toFundWallet(), bg: "#EEF2FF" },
    { icon: <Phone size={20} color="#059669" />, label: "Buy Airtime", action: () => pNav.toBills("airtime"), bg: "#ECFDF5" },
    { icon: <Smartphone size={20} color="#7C3AED" />, label: "Buy Data", action: () => pNav.toBills("data"), bg: "#F5F3FF" },
    { icon: <Tv size={20} color="#D97706" />, label: "TV", action: () => pNav.toBills("tv"), bg: "#FFFBEB" },
    { icon: <Zap size={20} color="#DB2777" />, label: "Electricity", action: () => pNav.toBills("electricity"), bg: "#FDF2F8" },
    { icon: <Key size={20} color="#0891B2" />, label: "WAEC Pin", action: () => pNav.toBills("waec"), bg: "#ECFEFF" },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Wallet Banner */}
        <View style={styles.walletHeader}>
          <View style={styles.walletTopRow}>
            <Text style={styles.walletTitle}>My Wallet</Text>
          </View>

          <Text style={styles.availText}>Available Balance</Text>
          <Text style={styles.walletVal}>
            {balanceLoading ? "Loading..." : balanceError || currentBalance == null ? "Balance unavailable" : fmt(currentBalance)}
          </Text>

          <TouchableOpacity
            style={styles.virtPill}

          >
            <Landmark size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.virtText}>{bankName || "Account details unavailable"} </Text>
            <Text style={styles.virtNum}>{accountNumber || "Not provided"}</Text>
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

          {/* Transactions */}
          <View style={{ marginTop: 24 }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Transaction History</Text>
              <TouchableOpacity onPress={() => pNav.toTransactions()}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            {transactionsList.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No transaction history found.</Text>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                {transactionsList.slice(0, 6).map((t) => {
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

// ─── Fund Wallet Screen ──────────────────────────────────────────────────────
export function FundWalletScreen() {
  const [method, setMethod] = useState("bank");
  const [amount, setAmount] = useState("");
  const pNav = usePaveRouter();

  const { data: accountDetailsRes, isLoading: accountLoading, isError: accountError } = useQuery({
    queryKey: ["userAccountDetails"],
    queryFn: walletApi.getUserAccountDetails,
  });

  const userAccount =
    accountDetailsRes?.user ||
    accountDetailsRes?.data?.user ||
    accountDetailsRes?.data ||
    accountDetailsRes;
  const bankName = userAccount?.bankName;
  const accountNumber = userAccount?.accountNumber;
  const accountName = userAccount?.accountName;

  const fundMutation = useMutation({
    mutationFn: (payload: { amount: number }) => walletApi.initializePayment(payload),
    onSuccess: async (res) => {
      const link =
        res?.paystackLink ||
        res?.data?.paystackLink ||
        res?.authorization_url ||
        res?.data?.authorization_url;

      Toast.show({
        type: "success",
        text1: "Payment Initialized",
        text2: `₦${amount} top-up link created successfully.`,
      });

      if (link) {
        try {
          await Linking.openURL(link);
        } catch (e) {
          console.error("Failed to open Paystack link", e);
        }
      }
      pNav.toWallet();
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Payment Initialization Failed",
        text2: error?.response?.data?.message || "Failed to initialize payment.",
      });
      pNav.toWallet();
    },
  });

  const handleFund = () => {
    const numAmt = Number(amount);
    if (!numAmt || numAmt <= 0) {
      Toast.show({
        type: "error",
        text1: "Invalid Amount",
        text2: "Please enter a valid amount to fund.",
      });
      return;
    }
    fundMutation.mutate({ amount: numAmt });
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Fund Wallet" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Method selector */}
        <View style={styles.methodRow}>
          {[
            { id: "bank", label: "Bank Transfer", icon: <Building size={16} color={method === "bank" ? "#FFFFFF" : "#374151"} /> },
            { id: "card", label: "Paystack", icon: <DollarSign size={16} color={method === "card" ? "#FFFFFF" : "#374151"} /> },
            // { id: "ussd", label: "USSD Code", icon: <Smartphone size={16} color={method === "ussd" ? "#FFFFFF" : "#374151"} /> },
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
                <Text style={styles.detailVal}>
                  {bankName || (accountLoading ? "Loading account details..." : accountError ? "Account details unavailable" : "Not provided")}
                </Text>
              </View>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Account Number</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={[styles.detailVal, { fontFamily: "monospace", fontSize: 16 }]}>
                    {accountNumber || "Not provided"}
                  </Text>
                </View>
              </View>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Account Name</Text>
                <Text style={styles.detailVal}>{accountName || "Not provided"}</Text>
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
              onPress={handleFund}
              disabled={fundMutation.isPending}
              loading={fundMutation.isPending}
            >
              <Text style={styles.methodTextActive}>Proceed to Pay {fmt(Number(amount) || 0)}</Text>
            </PaveBtn>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Transfer Screen ─────────────────────────────────────────────────────────
export function TransferScreen() {
  const [accountNo, setAccountNo] = useState("");
  const [bank, setBank] = useState<{ name: string; code: string } | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [verifiedName, setVerifiedName] = useState("");
  const [verifiedFor, setVerifiedFor] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pin, setPin] = useState("");
  const [statusUnknown, setStatusUnknown] = useState(false);
  const [checkedTransactions, setCheckedTransactions] = useState(false);
  const submitLock = useRef(false);
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();
  const { data: balanceData, isLoading: balanceLoading, isError: balanceError } = useQuery({ queryKey: ["walletBalance"], queryFn: walletApi.getWalletBalance });
  const { data: banksResult, isLoading: banksLoading, isError: banksError } = useQuery({ queryKey: ["transferBanks"], queryFn: walletApi.getBanks });
  const rawBanks = banksResult?.data?.banks || banksResult?.banks || banksResult?.data || banksResult || [];
  const banks: { name: string; code: string }[] = Array.isArray(rawBanks) ? rawBanks : [];
  const currentBalance = Number(balanceData?.balance ?? balanceData?.data?.balance);
  const balanceUnavailable = balanceLoading || balanceError || !Number.isFinite(currentBalance);
  const verifiedKey = bank ? `${bank.code}:${accountNo}` : "";
  const verifyMutation = useMutation({
    mutationFn: (target: { accountNumber: string; bankCode: string }) => walletApi.verifyAccountName(target.accountNumber, target.bankCode),
    onSuccess: (res, target) => {
      if (`${target.bankCode}:${target.accountNumber}` !== verifiedKey) return;
      const name = res?.data?.account_name || res?.account_name || res?.data?.accountName || res?.accountName || "";
      if (!name) {
        setVerifiedName("");
        setVerifiedFor("");
        Toast.show({ type: "error", text1: "Account name unavailable", text2: "The bank did not return a verified account name." });
        return;
      }
      setVerifiedName(name);
      setVerifiedFor(`${target.bankCode}:${target.accountNumber}`);
    },
  });
  const refreshTransferQueries = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["walletBalance"] }),
    queryClient.invalidateQueries({ queryKey: ["recentTransactions"] }),
    queryClient.invalidateQueries({ queryKey: ["transactions"] }),
  ]);
  const sendTransfer = useMutation({ retry: false, mutationFn: walletApi.transferFunds });
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => submitLock.current);
    return () => subscription.remove();
  }, []);
  const handleReview = async () => {
    const value = Number(amount);
    if (!bank || !accountNo || !amount || !Number.isFinite(value) || value <= 0) {
      Toast.show({ type: "error", text1: "Invalid transfer", text2: "Select a bank and enter an account number and amount greater than zero." }); return;
    }
    if (balanceUnavailable) {
      Toast.show({ type: "error", text1: "Balance unavailable", text2: "Try again after your balance loads." }); return;
    }
    if (value > currentBalance) {
      Toast.show({ type: "error", text1: "Insufficient balance", text2: "The amount must not exceed your available balance." }); return;
    }
    if (verifiedFor !== verifiedKey || !verifiedName) {
      try { await verifyMutation.mutateAsync({ accountNumber: accountNo, bankCode: bank.code }); }
      catch (error: any) { Toast.show({ type: "error", text1: "Account verification failed", text2: error?.response?.data?.message || "Could not verify this account." }); }
      return;
    }
    setConfirming(true);
  };
  const submitTransfer = async () => {
    if (submitLock.current || sendTransfer.isPending || verifiedFor !== verifiedKey || !verifiedName) return;
    if (statusUnknown && !checkedTransactions) {
      Toast.show({ type: "error", text1: "Check transactions first", text2: "Review transaction history before trying again." }); return;
    }
    if (!pin) { Toast.show({ type: "error", text1: "PIN required", text2: "Enter your PIN to verify this transfer." }); return; }
    submitLock.current = true;
    setIsSubmitting(true);
    setStatusUnknown(false); setCheckedTransactions(false);
    try {
      const pinResult = await pinApi.verifyPin(pin);
      if (pinResult?.success === false || pinResult?.valid === false || pinResult?.isValid === false) {
        Toast.show({ type: "error", text1: "PIN verification failed", text2: pinResult?.message || "The server did not accept this PIN." });
        submitLock.current = false;
        setIsSubmitting(false);
        return;
      }
    } catch (error: any) {
      Toast.show({ type: "error", text1: "PIN verification failed", text2: error?.response?.data?.message || error?.response?.data?.error || error?.message || "PIN is missing or expired. Verify it and try again." });
      submitLock.current = false;
      setIsSubmitting(false);
      return;
    }
    try {
      const result = await sendTransfer.mutateAsync({ amount, accountNumber: accountNo, bankCode: bank!.code, reason: note });
      await refreshTransferQueries();
      const status = String(result?.transaction?.status || result?.data?.transaction?.status || result?.status || "").toLowerCase();
      if (status === "failed") Toast.show({ type: "error", text1: "Transfer failed", text2: result?.message || result?.transaction?.message || "The server reported that the transfer failed." });
      else {
        if (status === "pending") Toast.show({ type: "info", text1: "Transfer pending", text2: result?.message || "Check transactions for its final status." });
        else Toast.show({ type: "success", text1: "Transfer submitted", text2: result?.message || "The server accepted the transfer request." });
        setPin("");
        setAmount("");
        setNote("");
        setAccountNo("");
        setBank(null);
        setSearch("");
        setVerifiedName("");
        setVerifiedFor("");
        setConfirming(false);
        pNav.toTransactions();
      }
    } catch (error: any) {
      const status = error?.response?.status;
      const unknown = !error?.response || status >= 500 || error?.code === "ECONNABORTED" || error?.message?.toLowerCase?.().includes("timeout");
      if (unknown) {
        setStatusUnknown(true); setCheckedTransactions(false);
        await refreshTransferQueries();
        Toast.show({ type: "error", text1: "Transfer status unknown", text2: "Check transactions before retrying." });
      } else Toast.show({ type: "error", text1: "Transfer failed", text2: error?.response?.data?.message || "The server did not accept the transfer." });
    } finally { submitLock.current = false; setIsSubmitting(false); }
  };
  const chooseBank = (item: { name: string; code: string }) => { setBank(item); setVerifiedName(""); setVerifiedFor(""); setPickerOpen(false); setSearch(""); };

  return <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
    <PaveHeader title="Transfer Money" onBack={() => { if (!submitLock.current) pNav.goBack(); }} disabled={isSubmitting} />
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      {confirming ? <View style={{ gap: 12, padding: 18, backgroundColor: "#F9FAFB", borderRadius: 16 }}>
        <Text style={{ fontWeight: "700", fontSize: 18, color: "#0D0F1C" }}>Confirm transfer</Text>
        <Text>Recipient: {verifiedName}</Text><Text>Bank: {bank?.name}</Text><Text>Account: {accountNo}</Text><Text>Amount: {fmt(Number(amount) || 0)}</Text>
        <PaveInput label="PIN" type="pin" value={pin} onChangeText={setPin} disabled={isSubmitting} />
        {statusUnknown && <View style={{ gap: 8 }}><Text style={{ color: "#B91C1C" }}>The last attempt has an unknown status. Check transaction history before retrying.</Text><PaveBtn variant="outline" onPress={() => pNav.toTransactions()}>Open transactions</PaveBtn><PaveBtn variant="outline" onPress={() => setCheckedTransactions(true)}>I checked transactions</PaveBtn></View>}
        <PaveBtn onPress={submitTransfer} disabled={isSubmitting} loading={isSubmitting}>Verify PIN and send</PaveBtn>
        <PaveBtn variant="outline" onPress={() => { if (submitLock.current) return; setConfirming(false); setPin(""); }} disabled={isSubmitting}>Go back</PaveBtn>
      </View> : <>
        <PaveInput label="Account Number" placeholder="Account number" type="number" value={accountNo} onChangeText={(value) => { setAccountNo(value); setVerifiedName(""); setVerifiedFor(""); }} />
        <TouchableOpacity style={{ padding: 16, borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 12 }} onPress={() => setPickerOpen(true)}><Text style={{ color: "#6B7280", fontSize: 12 }}>Bank</Text><Text>{bank?.name || (banksLoading ? "Loading banks..." : "Select bank")}</Text></TouchableOpacity>
        {banksError && <Text style={{ color: "#B91C1C" }}>Could not load banks. Please try again.</Text>}
        {verifiedName && verifiedFor === verifiedKey ? <Text style={{ color: "#047857", fontWeight: "600" }}>Verified account name: {verifiedName}</Text> : null}
        <PaveInput label="Amount" placeholder="0.00" type="number" value={amount} onChangeText={setAmount} />
        {balanceUnavailable && <Text style={{ color: "#B91C1C" }}>Balance unavailable</Text>}
        <PaveInput label="Reason" placeholder="Reason for transfer" value={note} onChangeText={setNote} />
        <PaveBtn onPress={handleReview} disabled={verifyMutation.isPending || !bank} loading={verifyMutation.isPending}>{verifiedFor === verifiedKey && verifiedName ? `Review ${fmt(Number(amount) || 0)}` : "Verify account"}</PaveBtn>
      </>}
      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}><SafeAreaView style={{ flex: 1, padding: 20, backgroundColor: "#FFF" }}><PaveHeader title="Select bank" onBack={() => setPickerOpen(false)} /><PaveInput placeholder="Search banks" value={search} onChangeText={setSearch} /><FlatList data={banks.filter((item) => item.name?.toLowerCase().includes(search.toLowerCase()))} keyExtractor={(item, index) => `${item.code}-${index}`} renderItem={({ item }) => <TouchableOpacity onPress={() => chooseBank(item)} style={{ padding: 16, borderBottomWidth: 1, borderColor: "#EEE" }}><Text>{item.name}</Text></TouchableOpacity>} ListEmptyComponent={<Text>{banksLoading ? "Loading banks..." : "No banks found"}</Text>} /></SafeAreaView></Modal>
    </ScrollView>
  </SafeAreaView>;
}
export function BillsScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState<"airtime" | "data" | "tv" | "electricity" | "waec">("airtime");
  const pNav = usePaveRouter();

  useEffect(() => {
    if (params?.tab && ["airtime", "data", "tv", "electricity", "waec"].includes(params.tab as string)) {
      setActiveTab(params.tab as any);
    }
  }, [params?.tab]);

  // Shared Phone Input
  const [phone, setPhone] = useState("");

  // ───────────────────────────────────────────────────────────────────────────
  // 1. AIRTIME
  // ───────────────────────────────────────────────────────────────────────────
  const [airtimeNetwork, setAirtimeNetwork] = useState("airtel");
  const [airtimeAmount, setAirtimeAmount] = useState("500");
  const airtimeNetworks = [
    { id: "airtel", label: "Airtel" },
    { id: "mtn", label: "MTN" },
    { id: "glo", label: "Glo" },
    { id: "9mobile", label: "9mobile" },
  ];
  const quickAmts = [100, 200, 500, 1000, 2000, 5000];

  const airtimeMutation = useMutation({
    mutationFn: (payload: any) => billsApi.buyAirtime(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "Airtime Purchase Successful",
        text2: res?.message || `₦${airtimeAmount} airtime sent to ${phone}`,
      });
      pNav.toWallet();
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Airtime Purchase Failed",
        text2: err?.response?.data?.message || err?.message || "Could not process airtime purchase.",
      });
    },
  });

  const handleBuyAirtime = () => {
    if (!phone) {
      Toast.show({ type: "error", text1: "Phone Required", text2: "Please enter a valid phone number" });
      return;
    }
    airtimeMutation.mutate({
      serviceID: airtimeNetwork.toLowerCase(),
      phone,
      amount: Number(airtimeAmount),
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 2. DATA
  // ───────────────────────────────────────────────────────────────────────────
  const [dataNetwork, setDataNetwork] = useState("airtel-data");
  const [dataModalVisible, setDataModalVisible] = useState(false);
  const [selectedDataVariation, setSelectedDataVariation] = useState<DataVariation | null>(null);

  const dataNetworks = [
    { id: "airtel-data", label: "Airtel" },
    { id: "mtn-data", label: "MTN" },
    { id: "glo-data", label: "Glo" },
    { id: "9mobile-data", label: "9mobile" },
  ];

  const { data: dataBundlesRes, isFetching: isFetchingDataBundles } = useQuery({
    queryKey: ["dataBundles", dataNetwork],
    queryFn: () => billsApi.getDataDetails(dataNetwork),
    enabled: activeTab === "data" || dataModalVisible,
  });

  const dataVariations: DataVariation[] =
    dataBundlesRes?.data?.content?.variations || dataBundlesRes?.data?.variations || [];

  const buyDataMutation = useMutation({
    mutationFn: (payload: any) => billsApi.buyData(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "Data Purchase Successful",
        text2: res?.message || `Data plan recharged for ${phone}`,
      });
      pNav.toWallet();
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Data Purchase Failed",
        text2: err?.response?.data?.message || err?.message || "Could not process data purchase.",
      });
    },
  });

  const handleBuyData = () => {
    if (!phone || !selectedDataVariation) {
      Toast.show({ type: "error", text1: "Missing Fields", text2: "Please enter phone number and select a data plan." });
      return;
    }
    buyDataMutation.mutate({
      serviceID: dataNetwork,
      phone,
      amount: Number(selectedDataVariation.variation_amount),
      variation_code: selectedDataVariation.variation_code,
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 3. TV SUBSCRIPTION
  // ───────────────────────────────────────────────────────────────────────────
  const [tvService, setTvService] = useState("dstv");
  const [smartcardNo, setSmartcardNo] = useState("");
  const [verifiedTvAccount, setVerifiedTvAccount] = useState<any>(null);
  const [tvModalVisible, setTvModalVisible] = useState(false);
  const [selectedTvVariation, setSelectedTvVariation] = useState<TvVariation | null>(null);

  const tvServices = [
    { id: "dstv", label: "DStv" },
    { id: "gotv", label: "GOtv" },
    { id: "startimes", label: "StarTimes" },
  ];

  const verifyTvMutation = useMutation({
    mutationFn: (payload: any) => billsApi.verifyTvAccount(payload),
    onSuccess: (res) => {
      const content = res?.data?.content || res?.data;
      if (content) {
        setVerifiedTvAccount(content);
        Toast.show({
          type: "success",
          text1: "Account Verified",
          text2: `Name: ${content.Customer_Name || content.name || "Verified Customer"}`,
        });
      } else {
        setVerifiedTvAccount(null);
        Toast.show({ type: "error", text1: "Verification Failed", text2: "Invalid Smartcard Number" });
      }
    },
    onError: (err: any) => {
      setVerifiedTvAccount(null);
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: err?.response?.data?.message || "Could not verify Smartcard number",
      });
    },
  });

  // Auto-verify TV smartcard on input change
  useEffect(() => {
    const cleanSmartcard = smartcardNo.trim();
    if (activeTab === "tv" && tvService && cleanSmartcard.length >= 8) {
      const timer = setTimeout(() => {
        verifyTvMutation.mutate({ serviceID: tvService, smartcardNumber: cleanSmartcard });
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setVerifiedTvAccount(null);
    }
  }, [smartcardNo, tvService, activeTab]);

  const { data: tvPackagesRes, isFetching: isFetchingTvPackages } = useQuery({
    queryKey: ["tvPackages", tvService],
    queryFn: () => billsApi.getTvDetails(tvService),
    enabled: activeTab === "tv" || tvModalVisible,
  });

  const tvVariations: TvVariation[] =
    tvPackagesRes?.data?.content?.variations || tvPackagesRes?.data?.variations || [];

  const buyTvMutation = useMutation({
    mutationFn: (payload: any) => billsApi.buyTvSubscription(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "TV Subscription Successful",
        text2: res?.message || `TV package activated for ${smartcardNo}`,
      });
      pNav.toWallet();
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "TV Subscription Failed",
        text2: err?.response?.data?.message || err?.message || "Could not process TV subscription.",
      });
    },
  });

  const handleBuyTv = () => {
    if (!smartcardNo || !selectedTvVariation || !phone) {
      Toast.show({ type: "error", text1: "Missing Fields", text2: "Please enter smartcard, select package, and enter phone number." });
      return;
    }
    buyTvMutation.mutate({
      serviceID: tvService,
      smartcardNumber: smartcardNo,
      phone,
      amount: Number(selectedTvVariation.variation_amount),
      variation_code: selectedTvVariation.variation_code,
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 4. ELECTRICITY
  // ───────────────────────────────────────────────────────────────────────────
  const [discoService, setDiscoService] = useState("ikeja-electric");
  const [meterType, setMeterType] = useState<"prepaid" | "postpaid">("prepaid");
  const [meterNo, setMeterNo] = useState("");
  const [elecAmount, setElecAmount] = useState("1000");
  const [verifiedNepaAccount, setVerifiedNepaAccount] = useState<any>(null);

  const discos = [
    { id: "ikeja-electric", label: "Ikeja Electric" },
    { id: "eko-electric", label: "Eko Electric" },
    { id: "abuja-electric", label: "Abuja Electric" },
    { id: "ibadan-electric", label: "Ibadan Electric" },
    { id: "enugu-electric", label: "Enugu Electric" },
    { id: "kano-electric", label: "Kano Electric" },
    { id: "portharcourt-electric", label: "Port Harcourt Electric" },
  ];

  const verifyNepaMutation = useMutation({
    mutationFn: (payload: any) => billsApi.verifyNepaAccount(payload),
    onSuccess: (res) => {
      const content = res?.data?.content || res?.data;
      setVerifiedNepaAccount(content);
      Toast.show({
        type: "success",
        text1: "Meter Verified",
        text2: `Customer: ${content?.Customer_Name || content?.name || "Verified Meter"}`,
      });
    },
    onError: (err: any) => {
      setVerifiedNepaAccount(null);
      Toast.show({
        type: "error",
        text1: "Meter Verification Failed",
        text2: err?.response?.data?.message || "Invalid Meter Number",
      });
    },
  });

  // Auto-verify Electricity Meter on input change
  useEffect(() => {
    const cleanMeter = meterNo.trim();
    if (activeTab === "electricity" && discoService && cleanMeter.length >= 8) {
      const timer = setTimeout(() => {
        verifyNepaMutation.mutate({
          serviceID: discoService,
          meterNumber: cleanMeter,
          type: meterType,
        });
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setVerifiedNepaAccount(null);
    }
  }, [meterNo, discoService, meterType, activeTab]);

  const buyElectricityMutation = useMutation({
    mutationFn: (payload: any) => billsApi.buyElectricity(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "Electricity Purchase Successful",
        text2: res?.message || `Electricity token generated for meter ${meterNo}`,
      });
      pNav.toWallet();
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Electricity Purchase Failed",
        text2: err?.response?.data?.message || err?.message || "Could not process electricity payment.",
      });
    },
  });

  const handleBuyElectricity = () => {
    if (!meterNo || !phone || !elecAmount) {
      Toast.show({ type: "error", text1: "Missing Fields", text2: "Please enter meter number, phone, and amount." });
      return;
    }
    buyElectricityMutation.mutate({
      serviceID: discoService,
      meterNumber: meterNo,
      phone,
      amount: Number(elecAmount),
      variation_code: meterType,
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 5. WAEC PIN
  // ───────────────────────────────────────────────────────────────────────────
  const [waecQuantity, setWaecQuantity] = useState("1");

  const { data: waecDetailsRes, isLoading: isLoadingWaecDetails } = useQuery({
    queryKey: ["waecDetails"],
    queryFn: () => billsApi.getWaecDetails(),
    enabled: activeTab === "waec",
  });

  const waecVariations =
    waecDetailsRes?.data?.content?.variations || waecDetailsRes?.data?.variations || [];
  const waecVariation = waecVariations[0] || { variation_code: "waecdirect", name: "WASSCE/GCE Result Checker PIN", variation_amount: "900.00" };
  const waecUnitPrice = Number(waecVariation.variation_amount) || 900;
  const waecTotalAmount = waecUnitPrice * (Number(waecQuantity) || 1);

  const buyWaecMutation = useMutation({
    mutationFn: (payload: any) => billsApi.buyWaecPin(payload),
    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: "WAEC PIN Purchase Successful",
        text2: res?.message || `${waecQuantity} WAEC PIN(s) sent to ${phone}`,
      });
      pNav.toWallet();
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "WAEC PIN Purchase Failed",
        text2: err?.response?.data?.message || err?.message || "Could not process WAEC PIN purchase.",
      });
    },
  });

  const handleBuyWaec = () => {
    if (!phone) {
      Toast.show({ type: "error", text1: "Phone Required", text2: "Please enter phone number to receive PIN." });
      return;
    }
    buyWaecMutation.mutate({
      phone,
      amount: waecTotalAmount,
      variation_code: waecVariation.variation_code || "waecdirect",
      quantity: String(waecQuantity),
    });
  };

  const tabs = [
    { id: "airtime", label: "Airtime" },
    { id: "data", label: "Data" },
    { id: "tv", label: "Cable TV" },
    { id: "electricity", label: "Electricity" },
    { id: "waec", label: "WAEC Pin" },
  ];

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Bills & Utilities" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Bill Category Pills */}
        {/* <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
          {tabs.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setActiveTab(c.id as any)}
              style={[
                styles.pillBtn,
                activeTab === c.id && styles.pillBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  activeTab === c.id && styles.pillTextActive,
                ]}
              >
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView> */}

        {/* ─── AIRTIME TAB ─── */}
        {activeTab === "airtime" && (
          <View style={{ gap: 16 }}>
            <Text style={styles.sectionLabel}>Select Network</Text>
            <View style={styles.telcoRow}>
              {airtimeNetworks.map((n) => (
                <TouchableOpacity
                  key={n.id}
                  onPress={() => setAirtimeNetwork(n.id)}
                  style={[
                    styles.telcoBtn,
                    airtimeNetwork === n.id && styles.telcoBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.telcoText,
                      airtimeNetwork === n.id && styles.telcoTextActive,
                    ]}
                  >
                    {n.label}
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
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {quickAmts.map((a) => (
                  <TouchableOpacity
                    key={a}
                    onPress={() => setAirtimeAmount(a.toString())}
                    style={[
                      styles.quickAmtPill,
                      airtimeAmount === a.toString() && styles.quickAmtPillActive,
                      { width: "30%" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickAmtText,
                        airtimeAmount === a.toString() && styles.quickAmtTextActive,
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
              placeholder="Enter amount"
              type="number"
              value={airtimeAmount}
              onChangeText={setAirtimeAmount}
            />

            <View style={{ marginTop: 10 }}>
              <PaveBtn
                onPress={handleBuyAirtime}
                disabled={airtimeMutation.isPending}
                loading={airtimeMutation.isPending}
              >
                <Text style={styles.methodTextActive}>Buy Airtime</Text>
              </PaveBtn>
            </View>
          </View>
        )}

        {/* ─── DATA TAB ─── */}
        {activeTab === "data" && (
          <View style={{ gap: 16 }}>
            <Text style={styles.sectionLabel}>Select Network</Text>
            <View style={styles.telcoRow}>
              {dataNetworks.map((n) => (
                <TouchableOpacity
                  key={n.id}
                  onPress={() => {
                    setDataNetwork(n.id);
                    setSelectedDataVariation(null);
                  }}
                  style={[
                    styles.telcoBtn,
                    dataNetwork === n.id && styles.telcoBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.telcoText,
                      dataNetwork === n.id && styles.telcoTextActive,
                    ]}
                  >
                    {n.label}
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
              <Text style={styles.sectionLabel}>Data Bundle</Text>
              <TouchableOpacity
                onPress={() => setDataModalVisible(true)}
                style={styles.pickerSelectorBtn}
              >
                <Text style={selectedDataVariation ? styles.pickerSelectedText : styles.pickerPlaceholderText} numberOfLines={1}>
                  {selectedDataVariation
                    ? `${selectedDataVariation.name} - ₦${selectedDataVariation.variation_amount}`
                    : "Tap to select Data Bundle"}
                </Text>
                <ChevronDown size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: 10 }}>
              <PaveBtn
                onPress={handleBuyData}
                disabled={buyDataMutation.isPending}
                loading={buyDataMutation.isPending}
              >
                <Text style={styles.methodTextActive}>
                  Pay {selectedDataVariation ? `₦${selectedDataVariation.variation_amount}` : ""} Now
                </Text>
              </PaveBtn>
            </View>
          </View>
        )}

        {/* ─── TV TAB ─── */}
        {activeTab === "tv" && (
          <View style={{ gap: 16 }}>
            <Text style={styles.sectionLabel}>Select TV Provider</Text>
            <View style={styles.telcoRow}>
              {tvServices.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => {
                    setTvService(s.id);
                    setVerifiedTvAccount(null);
                    setSelectedTvVariation(null);
                  }}
                  style={[
                    styles.telcoBtn,
                    tvService === s.id && styles.telcoBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.telcoText,
                      tvService === s.id && styles.telcoTextActive,
                    ]}
                  >
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ gap: 8 }}>
              <PaveInput
                label="Smartcard / IUC Number"
                placeholder="Enter Smartcard Number"
                type="number"
                value={smartcardNo}
                onChangeText={(val) => {
                  setSmartcardNo(val);
                }}
              />
              {verifyTvMutation.isPending && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 4 }}>
                  <ActivityIndicator size="small" color="#059669" />
                  <Text style={{ fontSize: 12, color: "#059669", fontWeight: "500" }}>Verifying smartcard number...</Text>
                </View>
              )}
            </View>

            {verifiedTvAccount && (
              <View style={styles.verificationCard}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <CheckCircle size={16} color="#059669" />
                  <Text style={styles.verifyTitle}>Account Verified</Text>
                </View>
                <Text style={styles.verifyName}>{verifiedTvAccount.Customer_Name || verifiedTvAccount.name}</Text>
                {verifiedTvAccount.Status && (
                  <Text style={styles.verifySub}>Status: {verifiedTvAccount.Status}</Text>
                )}
              </View>
            )}

            <View>
              <Text style={styles.sectionLabel}>Subscription Package</Text>
              <TouchableOpacity
                onPress={() => setTvModalVisible(true)}
                style={styles.pickerSelectorBtn}
              >
                <Text style={selectedTvVariation ? styles.pickerSelectedText : styles.pickerPlaceholderText} numberOfLines={1}>
                  {selectedTvVariation
                    ? `${selectedTvVariation.name} - ₦${selectedTvVariation.variation_amount}`
                    : "Tap to select Package"}
                </Text>
                <ChevronDown size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <PaveInput
              label="Phone Number"
              placeholder="08012345678"
              type="tel"
              value={phone}
              onChangeText={setPhone}
              icon={<Phone size={18} color="#9CA3AF" />}
            />

            <View style={{ marginTop: 10 }}>
              <PaveBtn
                onPress={handleBuyTv}
                disabled={buyTvMutation.isPending}
                loading={buyTvMutation.isPending}
              >
                <Text style={styles.methodTextActive}>
                  Subscribe {selectedTvVariation ? `(₦${selectedTvVariation.variation_amount})` : ""}
                </Text>
              </PaveBtn>
            </View>
          </View>
        )}

        {/* ─── ELECTRICITY TAB ─── */}
        {activeTab === "electricity" && (
          <View style={{ gap: 16 }}>
            <PaveInput
              label="Electricity Provider (DISCO)"
              placeholder="Select Disco"
              value={discos.find((d) => d.id === discoService)?.label || discoService}
              onChangeText={(val) => setDiscoService(val)}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ alignItems: "center" }}
              style={{ flexGrow: 0, paddingVertical: 4 }}
            >
              {discos.map((d) => (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => {
                    setDiscoService(d.id);
                  }}
                  style={[
                    styles.pillBtn,
                    discoService === d.id && styles.pillBtnActive,
                  ]}
                >
                  <Text style={[styles.pillText, discoService === d.id && styles.pillTextActive]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ gap: 8 }}>
              <Text style={styles.sectionLabel}>Meter Type</Text>
              <View style={styles.telcoRow}>
                <TouchableOpacity
                  onPress={() => setMeterType("prepaid")}
                  style={[styles.telcoBtn, meterType === "prepaid" && styles.telcoBtnActive]}
                >
                  <Text style={[styles.telcoText, meterType === "prepaid" && styles.telcoTextActive]}>
                    Prepaid
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setMeterType("postpaid")}
                  style={[styles.telcoBtn, meterType === "postpaid" && styles.telcoBtnActive]}
                >
                  <Text style={[styles.telcoText, meterType === "postpaid" && styles.telcoTextActive]}>
                    Postpaid
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <PaveInput
                label="Meter Number"
                placeholder="Enter Meter Number"
                type="number"
                value={meterNo}
                onChangeText={(val) => {
                  setMeterNo(val);
                }}
              />
              {verifyNepaMutation.isPending && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 4 }}>
                  <ActivityIndicator size="small" color="#059669" />
                  <Text style={{ fontSize: 12, color: "#059669", fontWeight: "500" }}>Verifying meter number...</Text>
                </View>
              )}
            </View>

            {verifiedNepaAccount && (
              <View style={styles.verificationCard}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <CheckCircle size={16} color="#059669" />
                  <Text style={styles.verifyTitle}>Meter Verified</Text>
                </View>
                <Text style={styles.verifyName}>{verifiedNepaAccount.Customer_Name || verifiedNepaAccount.name}</Text>
                {verifiedNepaAccount.Address && (
                  <Text style={styles.verifySub}>{verifiedNepaAccount.Address}</Text>
                )}
              </View>
            )}

            <PaveInput
              label="Phone Number"
              placeholder="08012345678"
              type="tel"
              value={phone}
              onChangeText={setPhone}
              icon={<Phone size={18} color="#9CA3AF" />}
            />

            <PaveInput
              label="Amount (₦)"
              placeholder="1000"
              type="number"
              value={elecAmount}
              onChangeText={setElecAmount}
            />

            <View style={{ marginTop: 10 }}>
              <PaveBtn
                onPress={handleBuyElectricity}
                disabled={buyElectricityMutation.isPending}
                loading={buyElectricityMutation.isPending}
              >
                <Text style={styles.methodTextActive}>Purchase Electricity Token</Text>
              </PaveBtn>
            </View>
          </View>
        )}

        {/* ─── WAEC TAB ─── */}
        {activeTab === "waec" && (
          <View style={{ gap: 16 }}>
            <View style={styles.verificationCard}>
              <Text style={styles.verifyName}>{waecVariation.name || "WAEC Result Checker PIN"}</Text>
              <Text style={styles.verifySub}>Unit Price: ₦{waecUnitPrice}</Text>
            </View>

            <PaveInput
              label="Quantity (Number of PINs)"
              placeholder="1"
              type="number"
              value={waecQuantity}
              onChangeText={setWaecQuantity}
            />

            <PaveInput
              label="Phone Number (PIN will be sent via SMS)"
              placeholder="08012345678"
              type="tel"
              value={phone}
              onChangeText={setPhone}
              icon={<Phone size={18} color="#9CA3AF" />}
            />

            <View style={styles.bankDetailCard}>
              <View style={styles.bankDetailRow}>
                <Text style={styles.detailLabel}>Total Amount:</Text>
                <Text style={styles.detailVal}>₦{waecTotalAmount}</Text>
              </View>
            </View>

            <View style={{ marginTop: 10 }}>
              <PaveBtn
                onPress={handleBuyWaec}
                disabled={buyWaecMutation.isPending || isLoadingWaecDetails}
                loading={buyWaecMutation.isPending}
              >
                <Text style={styles.methodTextActive}>Buy {waecQuantity} WAEC PIN(s)</Text>
              </PaveBtn>
            </View>
          </View>
        )}
      </ScrollView>

      {/* ─── DATA BUNDLE MODAL ─── */}
      <Modal
        visible={dataModalVisible}
        animationType="slide"
        transparent={true}
        statusBarTranslucent={true}
        onRequestClose={() => setDataModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setDataModalVisible(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <Text style={styles.modalTitle}>Select Data Plan</Text>
              <TouchableOpacity onPress={() => setDataModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {isFetchingDataBundles ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <ActivityIndicator size="small" color="#059669" />
                <Text style={{ marginTop: 10, color: "#6B7280", fontSize: 13 }}>Fetching data bundles...</Text>
              </View>
            ) : dataVariations.length === 0 ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <Text style={{ color: "#6B7280", fontSize: 13 }}>No data plans found for this network.</Text>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={true} contentContainerStyle={{ paddingBottom: 20 }}>
                {dataVariations.map((item) => (
                  <TouchableOpacity
                    key={item.variation_code}
                    activeOpacity={0.7}
                    onPress={() => {
                      setSelectedDataVariation(item);
                      setDataModalVisible(false);
                    }}
                    style={styles.variationItem}
                  >
                    <Text style={styles.variationName}>{item.name}</Text>
                    <Text style={styles.variationPrice}>₦{item.variation_amount}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ─── TV PACKAGE MODAL ─── */}
      <Modal
        visible={tvModalVisible}
        animationType="slide"
        transparent={true}
        statusBarTranslucent={true}
        onRequestClose={() => setTvModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setTvModalVisible(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <Text style={styles.modalTitle}>Select TV Package</Text>
              <TouchableOpacity onPress={() => setTvModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {isFetchingTvPackages ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <ActivityIndicator size="small" color="#059669" />
                <Text style={{ marginTop: 10, color: "#6B7280", fontSize: 13 }}>Fetching TV packages...</Text>
              </View>
            ) : tvVariations.length === 0 ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <Text style={{ color: "#6B7280", fontSize: 13 }}>No packages found for this provider.</Text>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={true} contentContainerStyle={{ paddingBottom: 20 }}>
                {tvVariations.map((item) => (
                  <TouchableOpacity
                    key={item.variation_code}
                    activeOpacity={0.7}
                    onPress={() => {
                      setSelectedTvVariation(item);
                      setTvModalVisible(false);
                    }}
                    style={styles.variationItem}
                  >
                    <Text style={styles.variationName}>{item.name}</Text>
                    <Text style={styles.variationPrice}>₦{item.variation_amount}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Airtime Screen ──────────────────────────────────────────────────────────
export function AirtimeScreen() {
  return <BillsScreen />;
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
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -16,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
    paddingBottom: 40,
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
    backgroundColor: "#FFFFFF",
  },
  methodBtnActive: {
    borderColor: "#059669",
    backgroundColor: "#059669",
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
    color: "#4B5563",
    lineHeight: 18,
  },
  bankDetailCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
    borderRadius: 14,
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D0F1C",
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
  modalSummaryBox: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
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
    backgroundColor: "#059669",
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
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  telcoText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  telcoTextActive: {
    color: "#059669",
  },
  quickAmtsRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickAmtPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F1F3FB",
    alignItems: "center",
  },
  quickAmtPillActive: {
    backgroundColor: "#059669",
  },
  quickAmtText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  quickAmtTextActive: {
    color: "#FFFFFF",
  },
  pickerSelectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pickerSelectedText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
    flex: 1,
  },
  pickerPlaceholderText: {
    fontSize: 14,
    color: "#9CA3AF",
    flex: 1,
  },
  verificationCard: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  verifyTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#059669",
    textTransform: "uppercase",
  },
  verifyName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#065F46",
  },
  verifySub: {
    fontSize: 12,
    color: "#047857",
  },
  variationItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  variationName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
    flex: 1,
    paddingRight: 10,
  },
  variationPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#059669",
  },
});
