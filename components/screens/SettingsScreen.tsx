import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRight } from "lucide-react-native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { userApi } from "@/api";

// Locked switch props — same colors everywhere, not user-changeable.
const SWITCH_TRACK = { false: "#D1D5DB", true: "#3730A3" };

export function SettingsScreen() {
  // Fixed initial values (no setters = can't be changed by the user)
  const [biometrics] = useState(false);
  const [pushNotifs] = useState(false);
  const [emailAlerts] = useState(true);
  const [darkMode] = useState(false);

  const pNav = usePaveRouter();

  const { data: settingsData } = useQuery({
    queryKey: ["userSettings"],
    queryFn: userApi.getSettings,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (payload: any) => userApi.updateSettings(payload),
  });

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader title="Settings" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Security Section */}
        <View>
          <Text style={styles.sectionHeader}>Security</Text>
          <View style={styles.cardBox}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Biometric Authentication</Text>
                <Text style={styles.subText}>
                  Use Face ID / Fingerprint to sign in & authorize transactions
                </Text>
              </View>
              <Switch
                value={biometrics}
                disabled
                trackColor={SWITCH_TRACK}
                ios_backgroundColor={SWITCH_TRACK.false}
              />
            </View>
          </View>
        </View>

        {/* Notifications Section */}
        <View>
          <Text style={styles.sectionHeader}>Preferences</Text>
          <View style={styles.cardBox}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Push Notifications</Text>
                <Text style={styles.subText}>
                  Receive instant alerts on transactions & thrift activity
                </Text>
              </View>
              <Switch
                value={pushNotifs}
                disabled
                trackColor={SWITCH_TRACK}
                ios_backgroundColor={SWITCH_TRACK.false}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Email Alerts</Text>
                <Text style={styles.subText}>
                  Get monthly statements and security receipts via email
                </Text>
              </View>
              <Switch
                value={emailAlerts}
                disabled
                trackColor={SWITCH_TRACK}
                ios_backgroundColor={SWITCH_TRACK.false}
              />
            </View>
          </View>
        </View>

        {/* Appearance */}
        <View>
          <Text style={styles.sectionHeader}>Appearance</Text>
          <View style={styles.cardBox}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Dark Mode</Text>
                <Text style={styles.subText}>
                  Switch between light and dark theme
                </Text>
              </View>
              <Switch
                value={darkMode}
                disabled
                trackColor={SWITCH_TRACK}
                ios_backgroundColor={SWITCH_TRACK.false}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardBox: {
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  clickableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  subText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },
});