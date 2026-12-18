import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowDownLeft, ArrowUpRight, X, CheckCircle } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import {
  fmt,
  ApiTransaction,
  isCreditTransaction,
  formatTxDate,
} from "@/constants/pave-data";
import { PaveHeader, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { transactionsApi } from "@/api";

export function TransactionsScreen() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const pNav = usePaveRouter();

  const { data: txData } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionsApi.getTransactions,
  });

  const { data: singleTxData } = useQuery({
    queryKey: ["transactionDetail", selectedTxId],
    queryFn: () => transactionsApi.getById(selectedTxId!),
    enabled: !!selectedTxId,
  });

  const transactionsList: ApiTransaction[] =
    txData?.transactions || txData?.data?.transactions || txData?.data || [];

  const selectedTx: ApiTransaction | null =
    singleTxData?.transaction ||
    singleTxData?.data ||
    transactionsList.find((t) => t.id === selectedTxId) ||
    null;

  const filters = ["All", "Credit", "Debit", "Purchase", "Bills"];

  const filteredTx = transactionsList.filter((t) => {
    const isCredit = isCreditTransaction(t);
    const desc = t.description || t.transactionType || "Transaction";
    const category = t.type || t.transactionType || "";

    const matchesFilter =
      filter === "All"
        ? true
        : filter === "Credit"
        ? isCredit
        : filter === "Debit"
        ? !isCredit
        : filter === "Purchase"
        ? t.type === "purchase" || category.toLowerCase().includes("purchase")
        : desc.toLowerCase().includes("bill") || category.toLowerCase().includes("bill");

    const matchesSearch =
      desc.toLowerCase().includes(search.toLowerCase()) ||
      (t.reference || "").toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Transaction History" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search transaction description or reference..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterPill, filter === f && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filteredTx.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No transactions found.</Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {filteredTx.map((t) => {
              const isCredit = isCreditTransaction(t);
              const desc = t.description || t.transactionType || "Transaction";
              const dateFormatted = formatTxDate(t.createdAt);
              const amountVal = Number(t.amount) || 0;

              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.8}
                  onPress={() => setSelectedTxId(t.id)}
                  style={styles.transactionRow}
                >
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
                      {desc}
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
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Transaction Receipt Modal */}
      <Modal visible={!!selectedTxId} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.modalTitle}>Transaction Receipt</Text>
              <TouchableOpacity onPress={() => setSelectedTxId(null)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {selectedTx && (
              <View style={{ gap: 16 }}>
                <View style={{ alignItems: "center", marginVertical: 10 }}>
                  <View style={styles.successBadgeCircle}>
                    <CheckCircle size={32} color="#059669" />
                  </View>
                  <Text style={{ fontSize: 24, fontWeight: "800", color: "#0D0F1C", marginTop: 8 }}>
                    {isCreditTransaction(selectedTx) ? "+" : "-"}
                    {fmt(Number(selectedTx.amount) || 0)}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#6B7280", textAlign: "center", marginTop: 4 }}>
                    {selectedTx.description || selectedTx.transactionType || "Transaction"}
                  </Text>
                </View>

                <View style={styles.receiptBox}>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Status</Text>
                    <PaveBadge color="green">
                      {selectedTx.status ? selectedTx.status.toUpperCase() : "SUCCESSFUL"}
                    </PaveBadge>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Date & Time</Text>
                    <Text style={styles.receiptVal}>
                      {selectedTx.createdAt ? new Date(selectedTx.createdAt).toLocaleString() : "N/A"}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Reference</Text>
                    <Text style={[styles.receiptVal, { fontFamily: "monospace" }]}>
                      {selectedTx.reference || selectedTx.id}
                    </Text>
                  </View>
                  {selectedTx.paymentMethod && (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Payment Method</Text>
                      <Text style={styles.receiptVal}>{selectedTx.paymentMethod}</Text>
                    </View>
                  )}
                  {selectedTx.transactionType && (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Transaction Type</Text>
                      <Text style={styles.receiptVal}>{selectedTx.transactionType}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  searchInput: {
    backgroundColor: "#F1F3FB",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0D0F1C",
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F3FB",
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: "#3730A3",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  filterTextActive: {
    color: "#FFFFFF",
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
  successBadgeCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  receiptBox: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  receiptLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  receiptVal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0D0F1C",
  },
});
