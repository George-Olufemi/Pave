import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  CheckCheck,
  ShieldCheck,
  Wallet,
  Sparkles,
  Bell,
} from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { formatTxDate } from "@/constants/pave-data";
import { PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { notificationsApi, ApiNotificationItem } from "@/api";

export function NotificationsScreen() {
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: notifRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: notificationsApi.getNotifications,
  });

  const notifications: ApiNotificationItem[] =
    notifRes?.data?.notifications ||
    notifRes?.notifications ||
    (Array.isArray(notifRes?.data) ? notifRes.data : []);

  const unreadCount =
    notifRes?.data?.unReadcount ??
    notifications.filter((n) => !n.isRead).length;

  const markReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      Toast.show({
        type: "success",
        text1: "Notifications Updated",
        text2: "All notifications marked as read.",
      });
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Action Failed",
        text2: err?.response?.data?.message || "Could not mark notifications as read.",
      });
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const getNotifMeta = (type: string) => {
    switch (type) {
      case "LOGIN":
        return {
          icon: <ShieldCheck size={20} color="#3730A3" />,
          title: "Account Login",
          bg: "#EEF2FF",
        };
      case "WALLET_FUNDING_SUCCESS":
        return {
          icon: <Wallet size={20} color="#059669" />,
          title: "Wallet Funded",
          bg: "#ECFDF5",
        };
      case "WELCOME":
        return {
          icon: <Sparkles size={20} color="#D97706" />,
          title: "Welcome to Pave",
          bg: "#FFFBEB",
        };
      default:
        return {
          icon: <Bell size={20} color="#6B7280" />,
          title: type ? type.replace(/_/g, " ") : "Notification",
          bg: "#F3F4F6",
        };
    }
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader
        title="Notifications"
        onBack={() => pNav.goBack()}
        right={
          unreadCount > 0 ? (
            <TouchableOpacity
              onPress={() => markReadMutation.mutate()}
              disabled={markReadMutation.isPending}
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              {markReadMutation.isPending ? (
                <ActivityIndicator size="small" color="#3730A3" />
              ) : (
                <>
                  <CheckCheck size={18} color="#3730A3" />
                  <Text style={{ fontSize: 12, fontWeight: "600", color: "#3730A3" }}>
                    Mark all read
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ) : undefined
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#3730A3"]} />
        }
      >
        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="small" color="#3730A3" />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        ) : isError ? (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Notifications unavailable</Text><Text style={styles.emptyText}>{(error as any)?.response?.data?.message || "Could not load notifications. Try again."}</Text></View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Bell size={32} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptyText}>You're all caught up! Check back later for updates.</Text>
          </View>
        ) : (
          notifications.map((n) => {
            const meta = getNotifMeta(n.type);
            const dateStr = formatTxDate(n.createdAt);

            return (
              <View
                key={n.id}
                style={[
                  styles.notifCard,
                  !n.isRead && styles.notifCardUnread,
                ]}
              >
                <View style={[styles.iconCircle, { backgroundColor: meta.bg }]}>
                  {meta.icon}
                </View>

                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={styles.notifTitle}>{meta.title}</Text>
                    <Text style={styles.notifTime}>{dateStr}</Text>
                  </View>
                  <Text style={styles.notifDesc}>{n.message}</Text>
                </View>

                {!n.isRead && <View style={styles.unreadDot} />}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    gap: 12,
  },
  centerBox: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: "#6B7280",
  },
  emptyCard: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  notifCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  notifCardUnread: {
    backgroundColor: "#EEF2FF",
    borderColor: "#C7D2FE",
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  notifTime: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  notifDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
    lineHeight: 17,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3730A3",
  },
});
