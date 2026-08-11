import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import { MOCK_NOTIFICATIONS } from "@/constants/pave-data";
import { PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function NotificationsScreen() {
  const [items, setItems] = useState(MOCK_NOTIFICATIONS);
  const pNav = usePaveRouter();

  const markAllRead = () => {
    setItems(items.map((i) => ({ ...i, read: true })));
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader
        title="Notifications"
        onBack={() => pNav.goBack()}
        right={
          <TouchableOpacity onPress={markAllRead}>
            <Check size={18} color="#3730A3" />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {items.map((n) => (
          <View
            key={n.id}
            style={[
              styles.notifCard,
              !n.read && styles.notifCardUnread,
            ]}
          >
            <View style={styles.iconCircle}>
              <Text style={{ fontSize: 20 }}>{n.icon}</Text>
            </View>

            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={styles.notifTitle}>{n.title}</Text>
                <Text style={styles.notifTime}>{n.time}</Text>
              </View>
              <Text style={styles.notifDesc}>{n.desc}</Text>
            </View>

            {!n.read && <View style={styles.unreadDot} />}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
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
    backgroundColor: "#FFFFFF",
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
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3730A3",
  },
});
