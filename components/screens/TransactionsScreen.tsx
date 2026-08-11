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
import { MOCK_TRANSACTIONS, Transaction, fmt } from "@/constants/pave-data";
import { PaveHeader, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function TransactionsScreen() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const pNav = usePaveRouter();

  const filters = ["All", "Credit", "Debit", "Savings", "Bills"];

  const filteredTx = MOCK_TRANSACTIONS.filter((t) => {
    const matchesFilter =
      filter === "All"
        ? true
        : filter === "Credit"
        ? t.type === "credit"
        : filter === "Debit"
        ? t.type === "debit"
        : t.category.toLowerCase() === filter.toLowerCase();

    const matchesSearch = t.desc.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Transaction History" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search transaction description..."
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

        <View style={{ gap: 8 }}>
          {filteredTx.map((t) => (
            <TouchableOpacity
              key={t.id}
              activeOpacity={0.8}
              onPress={() => setSelectedTx(t)}
              style={styles.transactionRow}
            >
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
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Transaction Receipt Modal */}
      <Modal visible={!!selectedTx} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.modalTitle}>Transaction Receipt</Text>
              <TouchableOpacity onPress={() => setSelectedTx(null)}>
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
                    {selectedTx.type === "credit" ? "+" : "-"}
                    {fmt(selectedTx.amount)}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#6B7280" }}>{selectedTx.desc}</Text>
                </View>

                <View style={styles.receiptBox}>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Status</Text>
                    <PaveBadge color="green">Successful</PaveBadge>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Date & Time</Text>
                    <Text style={styles.receiptVal}>{selectedTx.date}, 2024</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Reference</Text>
                    <Text style={[styles.receiptVal, { fontFamily: "monospace" }]}>
                      PAV-{selectedTx.id}89210
                    </Text>
                  </View>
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
