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
import { PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function SettingsScreen() {
  const [biometrics, setBiometrics] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const pNav = usePaveRouter();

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
                <Text style={styles.subText}>Use Face ID / Fingerprint to sign in & authorize transactions</Text>
              </View>
              <Switch
                value={biometrics}
                onValueChange={setBiometrics}
                trackColor={{ false: "#D1D5DB", true: "#3730A3" }}
              />
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => Alert.alert("Change PIN", "A PIN reset link was sent to your email.")}
              style={styles.clickableRow}
            >
              <Text style={styles.titleText}>Change Transaction PIN</Text>
              <ChevronRight size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications Section */}
        <View>
          <Text style={styles.sectionHeader}>Preferences</Text>
          <View style={styles.cardBox}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Push Notifications</Text>
                <Text style={styles.subText}>Receive instant alerts on transactions & thrift activity</Text>
              </View>
              <Switch
                value={pushNotifs}
                onValueChange={setPushNotifs}
                trackColor={{ false: "#D1D5DB", true: "#3730A3" }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>Email Alerts</Text>
                <Text style={styles.subText}>Get monthly statements and security receipts via email</Text>
              </View>
              <Switch
                value={emailAlerts}
                onValueChange={setEmailAlerts}
                trackColor={{ false: "#D1D5DB", true: "#3730A3" }}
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
                <Text style={styles.subText}>Switch between light and dark theme</Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: "#D1D5DB", true: "#3730A3" }}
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
