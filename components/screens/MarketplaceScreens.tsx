import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, Star, Truck, Shield } from "lucide-react-native";
import { MOCK_PRODUCTS, fmt } from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

// ─── Marketplace Screen ──────────────────────────────────────────────────────
export function MarketplaceScreen() {
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const pNav = usePaveRouter();

  const categories = ["All", "Electronics", "Fashion", "Home", "Kitchen"];

  const filteredProducts = MOCK_PRODUCTS.filter((p) => {
    const matchesCat = cat === "All" || p.category === cat;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header Banner */}
        <View style={styles.marketHeader}>
          <Text style={styles.marketTitle}>Save-to-Own Marketplace</Text>
          <Text style={styles.marketSub}>Pay 50% upfront and spread the rest on delivery.</Text>

          <View style={{ marginTop: 16 }}>
            <PaveInput
              placeholder="Search products..."
              value={search}
              onChangeText={setSearch}
              icon={<Search size={18} color="#9CA3AF" />}
            />
          </View>
        </View>

        <View style={styles.contentPadding}>
          {/* Category Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row", marginVertical: 14 }}>
            {categories.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setCat(c)}
                style={[
                  styles.catPill,
                  cat === c && styles.catPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    cat === c && styles.catTextActive,
                  ]}
                >
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Product Grid */}
          <View style={styles.productGrid}>
            {filteredProducts.map((p) => (
              <TouchableOpacity
                key={p.id}
                activeOpacity={0.85}
                onPress={() => pNav.toProductDetail()}
                style={styles.productCard}
              >
                <View style={styles.imageContainer}>
                  <Image source={{ uri: p.image }} style={styles.productImage} />
                  <View style={styles.badgeTopLeft}>
                    <PaveBadge color="indigo">50% Down</PaveBadge>
                  </View>
                </View>

                <View style={styles.productDetails}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {p.name}
                  </Text>

                  <View style={styles.ratingRow}>
                    <Star size={12} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.ratingText}>{p.rating} ({p.reviews})</Text>
                  </View>

                  <View style={{ marginTop: 6 }}>
                    <Text style={styles.productPrice}>{fmt(p.price)}</Text>
                    <Text style={styles.depositPrice}>Pay {fmt(p.price * 0.5)} now</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Product Detail Screen ───────────────────────────────────────────────────
export function ProductDetailScreen() {
  const p = MOCK_PRODUCTS[0];
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Product Details" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Image source={{ uri: p.image }} style={styles.detailHeroImage} />

        <View style={{ padding: 20, gap: 16 }}>
          <View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <PaveBadge color="green">In Stock</PaveBadge>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#0D0F1C" }}>
                  {p.rating} ({p.reviews} reviews)
                </Text>
              </View>
            </View>

            <Text style={styles.detailTitle}>{p.name}</Text>
            <Text style={styles.detailDesc}>{p.description}</Text>
          </View>

          {/* Pricing Box */}
          <View style={styles.priceBreakdownCard}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text style={{ fontSize: 13, color: "#6B7280" }}>Full Retail Price</Text>
              <Text style={{ fontSize: 20, fontWeight: "800", color: "#0D0F1C" }}>
                {fmt(p.price)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#3730A3" }}>
                  50% Downpayment
                </Text>
                <Text style={{ fontSize: 11, color: "#6B7280" }}>Secures order immediately</Text>
              </View>
              <Text style={{ fontSize: 18, fontWeight: "800", color: "#3730A3" }}>
                {fmt(p.price * 0.5)}
              </Text>
            </View>
          </View>

          {/* Value props */}
          <View style={{ gap: 12 }}>
            <View style={styles.propRow}>
              <Truck size={18} color="#059669" />
              <Text style={styles.propText}>Free delivery across major cities</Text>
            </View>
            <View style={styles.propRow}>
              <Shield size={18} color="#059669" />
              <Text style={styles.propText}>1 Year Official Manufacturer Warranty</Text>
            </View>
          </View>

          <View style={{ marginTop: 10 }}>
            <PaveBtn onPress={() => pNav.toPaymentPlan()}>
              Start Payment Plan ({fmt(p.price * 0.5)} now)
            </PaveBtn>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Payment Plan Screen ────────────────────────────────────────────────────
export function PaymentPlanScreen() {
  const p = MOCK_PRODUCTS[0];
  const [months, setMonths] = useState("3");
  const pNav = usePaveRouter();

  const monthlyInstallment = Math.round((p.price * 0.5) / Number(months));

  const confirmOrder = () => {
    Alert.alert(
      "Payment Plan Started! 🎉",
      `Your 50% deposit of ${fmt(p.price * 0.5)} was allocated. Your order for ${p.name} is confirmed!`
    );
    pNav.toMarketplace();
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Configure Plan" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <View style={styles.summaryCard}>
          <Text style={{ fontSize: 13, color: "#6B7280" }}>Product</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: "#0D0F1C" }}>{p.name}</Text>
          <Text style={{ fontSize: 13, color: "#3730A3", fontWeight: "600", marginTop: 4 }}>
            Total Price: {fmt(p.price)}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Select Balance Duration</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {["2", "3", "4"].map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setMonths(m)}
              style={[
                styles.monthBtn,
                months === m && styles.monthBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.monthText,
                  months === m && styles.monthTextActive,
                ]}
              >
                {m} Months
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Breakdown Card */}
        <View style={styles.scheduleCard}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#0D0F1C", marginBottom: 12 }}>
            Payment Schedule
          </Text>

          <View style={styles.scheduleRow}>
            <Text style={styles.schedLabel}>Today (Initial 50%)</Text>
            <Text style={styles.schedVal}>{fmt(p.price * 0.5)}</Text>
          </View>
          <View style={styles.scheduleRow}>
            <Text style={styles.schedLabel}>Monthly Installment ({months}x)</Text>
            <Text style={styles.schedVal}>{fmt(monthlyInstallment)} / mo</Text>
          </View>
        </View>

        <PaveBtn onPress={confirmOrder}>
          Pay {fmt(p.price * 0.5)} & Confirm Order
        </PaveBtn>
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
  marketHeader: {
    backgroundColor: "#3730A3",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  marketTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  marketSub: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 4,
  },
  contentPadding: {
    paddingHorizontal: 20,
    backgroundColor: "#F9FAFB",
    paddingTop: 10,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F3FB",
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: "#3730A3",
  },
  catText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  catTextActive: {
    color: "#FFFFFF",
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  productCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F1F3FB",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 120,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  badgeTopLeft: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  productDetails: {
    padding: 10,
  },
  productName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 11,
    color: "#6B7280",
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0D0F1C",
  },
  depositPrice: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3730A3",
  },
  detailHeroImage: {
    width: "100%",
    height: 250,
    resizeMode: "cover",
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0D0F1C",
    marginTop: 10,
  },
  detailDesc: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 6,
    lineHeight: 20,
  },
  priceBreakdownCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  propRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  propText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  summaryCard: {
    backgroundColor: "#EEF2FF",
    borderRadius: 16,
    padding: 16,
  },
  monthBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  monthBtnActive: {
    borderColor: "#3730A3",
    backgroundColor: "#3730A3",
  },
  monthText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
  },
  monthTextActive: {
    color: "#FFFFFF",
  },
  scheduleCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  schedLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  schedVal: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0D0F1C",
  },
});
