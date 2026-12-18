import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, Star, Truck, Shield } from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import { fmt, ApiProduct } from "@/constants/pave-data";
import { PaveHeader, PaveBtn, PaveInput, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { marketplaceApi } from "@/api";

const DEFAULT_PRODUCT_IMAGE = "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=300&fit=crop";

// ─── Marketplace Screen ──────────────────────────────────────────────────────
export function MarketplaceScreen() {
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const pNav = usePaveRouter();

  const { data: productsRes, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: marketplaceApi.getProducts,
  });

  const productsList: ApiProduct[] = productsRes?.data || [];

  const categories = ["All", "Electronics", "Fashion", "Home", "Kitchen"];

  const filteredProducts = productsList.filter((p) => {
    const name = p.productName || p.name || "";
    const matchesCat = cat === "All";
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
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
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ alignItems: "center" }}
            style={{ marginVertical: 14, flexGrow: 0 }}
          >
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
          {filteredProducts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                {isLoading ? "Loading products..." : "No products available at the moment."}
              </Text>
            </View>
          ) : (
            <View style={styles.productGrid}>
              {filteredProducts.map((p) => {
                const name = p.productName || p.name || "Product";
                const price = Number(p.price) || 0;
                const deposit = price * 0.5;
                const rating = p.productRating || p.rating || 5;
                const imageUri = p.productImage || p.image || DEFAULT_PRODUCT_IMAGE;

                return (
                  <TouchableOpacity
                    key={p.id}
                    activeOpacity={0.85}
                    onPress={() => pNav.toProductDetail(p.id)}
                    style={styles.productCard}
                  >
                    <View style={styles.imageContainer}>
                      <Image source={{ uri: imageUri }} style={styles.productImage} />
                      <View style={styles.badgeTopLeft}>
                        <PaveBadge color="indigo">50% Down</PaveBadge>
                      </View>
                    </View>

                    <View style={styles.productDetails}>
                      <Text style={styles.productName} numberOfLines={1}>
                        {name}
                      </Text>

                      <View style={styles.ratingRow}>
                        <Star size={12} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.ratingText}>{rating} (verified)</Text>
                      </View>

                      <View style={{ marginTop: 6 }}>
                        <Text style={styles.productPrice}>{fmt(price)}</Text>
                        <Text style={styles.depositPrice}>Pay {fmt(deposit)} now</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Product Detail Screen ───────────────────────────────────────────────────
export function ProductDetailScreen({ productId }: { productId?: string }) {
  const routerParams = useLocalSearchParams<{ id?: string }>();
  const id = productId || routerParams.id;
  const pNav = usePaveRouter();

  const { data: allProductsRes } = useQuery({
    queryKey: ["products"],
    queryFn: marketplaceApi.getProducts,
    enabled: !id,
  });

  const fallbackList: ApiProduct[] = allProductsRes?.data || allProductsRes?.products || [];
  const targetId = id || fallbackList[0]?.id;

  const { data: detailData } = useQuery({
    queryKey: ["productDetail", targetId],
    queryFn: () => marketplaceApi.getProductById(targetId!),
    enabled: !!targetId,
  });

  const p: ApiProduct | null =
    detailData?.data || detailData?.product || fallbackList.find((item) => item.id === targetId) || null;

  const name = p?.productName || p?.name || "Product Details";
  const price = Number(p?.price) || 0;
  const deposit = price * 0.5;
  const rating = p?.productRating || p?.rating || 5;
  const description = p?.description || "High quality product available for Save-to-Own installment plan.";
  const imageUri = p?.productImage || p?.image || DEFAULT_PRODUCT_IMAGE;
  const isAvailable = p?.status === "available" || (p?.quantity && p.quantity > 0);

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Product Details" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Image source={{ uri: imageUri }} style={styles.detailHeroImage} />

        <View style={{ padding: 20, gap: 16 }}>
          <View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <PaveBadge color={isAvailable ? "green" : "red"}>
                {isAvailable ? "In Stock" : "Out of Stock"}
              </PaveBadge>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#0D0F1C" }}>
                  {rating} Rating
                </Text>
              </View>
            </View>

            <Text style={styles.detailTitle}>
              {name?.charAt(0).toUpperCase() + name?.slice(1)}
            </Text>
            <Text style={styles.detailDesc}>{description}</Text>
          </View>

          {/* Pricing Box */}
          <View style={styles.priceBreakdownCard}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text style={{ fontSize: 13, color: "#6B7280" }}>Full Retail Price</Text>
              <Text style={{ fontSize: 20, fontWeight: "800", color: "#0D0F1C" }}>
                {fmt(price)}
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
                {fmt(deposit)}
              </Text>
            </View>
          </View>

          {/* Value props */}
          <View style={{ gap: 12 }}>
            <View style={styles.propRow}>
              <Truck size={18} color="#059669" />
              <Text style={styles.propText}>Delivery across major cities</Text>
            </View>
            <View style={styles.propRow}>
              <Shield size={18} color="#059669" />
              <Text style={styles.propText}>1 Year Official Manufacturer Warranty</Text>
            </View>
          </View>

          <View style={{ marginTop: 10 }}>
            <PaveBtn onPress={() => pNav.toPaymentPlan(targetId)}>
              Start Payment Plan ({fmt(deposit)} now)
            </PaveBtn>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Payment Plan Screen ────────────────────────────────────────────────────
export function PaymentPlanScreen({ productId }: { productId?: string }) {
  const routerParams = useLocalSearchParams<{ id?: string }>();
  const id = productId || routerParams.id;
  const [months, setMonths] = useState("3");
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();

  const { data: allProductsRes } = useQuery({
    queryKey: ["products"],
    queryFn: marketplaceApi.getProducts,
    enabled: !id,
  });

  const fallbackList: ApiProduct[] = allProductsRes?.data || allProductsRes?.products || [];
  const targetId = id || fallbackList[0]?.id;

  const { data: detailData } = useQuery({
    queryKey: ["productDetail", targetId],
    queryFn: () => marketplaceApi.getProductById(targetId!),
    enabled: !!targetId,
  });

  const p: ApiProduct | null =
    detailData?.data || detailData?.product || fallbackList.find((item) => item.id === targetId) || null;

  const name = p?.productName || p?.name || "Product";
  const price = Number(p?.price) || 0;
  const deposit = price * 0.5;
  const monthlyInstallment = Math.round((price * 0.5) / Number(months));

  const planMutation = useMutation({
    mutationFn: (payload: any) => marketplaceApi.createPaymentPlan(payload),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Payment Plan Started",
        text2: `Deposit of ${fmt(deposit)} allocated. Order for ${name} confirmed!`,
      });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      queryClient.invalidateQueries({ queryKey: ["walletBalance"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      pNav.toMarketplace();
    },
    onError: (error: any) => {
      const errMsg = error?.response?.data?.message || "Failed to initialize payment plan.";
      Toast.show({
        type: "error",
        text1: "Payment Plan Error",
        text2: errMsg,
      });
    },
  });

  const confirmOrder = () => {
    if (!targetId) return;
    planMutation.mutate({
      productId: targetId,
      initialDeposit: deposit,
      months: Number(months),
    });
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Configure Plan" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <View style={styles.summaryCard}>
          <Text style={{ fontSize: 13, color: "#6B7280" }}>Product</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: "#0D0F1C" }}>{name}</Text>
          <Text style={{ fontSize: 13, color: "#3730A3", fontWeight: "600", marginTop: 4 }}>
            Total Price: {fmt(price)}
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
            <Text style={styles.schedVal}>{fmt(deposit)}</Text>
          </View>
          <View style={styles.scheduleRow}>
            <Text style={styles.schedLabel}>Monthly Installment ({months}x)</Text>
            <Text style={styles.schedVal}>{fmt(monthlyInstallment)} / mo</Text>
          </View>
        </View>

        <PaveBtn onPress={confirmOrder} disabled={planMutation.isPending} loading={planMutation.isPending}>
          Pay {fmt(deposit)} & Confirm Order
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
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: "#F9FAFB",
    paddingTop: 10,
    paddingBottom: 40,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F3FB",
    marginRight: 8,
    alignSelf: "center",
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
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F1F3FB",
    marginVertical: 20,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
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
