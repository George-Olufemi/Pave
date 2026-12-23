import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { pinApi } from "@/api";
import { PaveBtn, PaveHeader, PaveInput } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

type PinMode = "create" | "signup" | "update" | "reset" | "forgot";
const modes: { id: PinMode; label: string }[] = [
  { id: "create", label: "Create" }, { id: "signup", label: "Signup PIN" },
  { id: "update", label: "Update" }, { id: "reset", label: "Reset" }, { id: "forgot", label: "Forgot" },
];

export function PinScreen() {
  const pNav = usePaveRouter();
  const [mode, setMode] = useState<PinMode>("create");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [token, setToken] = useState("");
  const [userId, setUserId] = useState("");
  const mutation = useMutation({
    retry: false,
    mutationFn: async () => {
      if (mode === "signup") return pinApi.createSignupPin(userId.trim(), { pin, confirmPin });
      if (mode === "create") return pinApi.createPin({ pin, confirmPin });
      if (mode === "update") return pinApi.updatePin({ pin, confirmPin });
      if (mode === "forgot") return pinApi.forgotPin({ pin, confirmPin });
      return pinApi.resetPin({ token: token.trim(), newPin: pin, confirmPin });
    },
    onSuccess: (res) => {
      Toast.show({ type: "success", text1: "PIN request complete", text2: res?.message || "The server accepted the PIN request." });
      setPin(""); setConfirmPin(""); setToken("");
    },
    onError: (error: any) => Toast.show({ type: "error", text1: "PIN request failed", text2: error?.response?.data?.message || error?.response?.data?.error || "The server did not accept this PIN request." }),
  });
  const submit = () => {
    if (pin.length === 0 || confirmPin.length === 0 || pin !== confirmPin) {
      Toast.show({ type: "error", text1: "PINs do not match", text2: "Enter matching PIN values." }); return;
    }
    if (mode === "signup" && !userId.trim()) return;
    if (mode === "reset" && !token.trim()) return;
    mutation.mutate();
  };

  return <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }} edges={["top", "left", "right"]}>
    <PaveHeader title="PIN security" onBack={() => pNav.goBack()} />
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <Text style={{ color: "#4B5563" }}>Choose a PIN action. Signup PIN is for the signup-specific endpoint; Create PIN is for an existing account. PIN values are sent only to the selected server endpoint.</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {modes.map((item) => <PaveBtn key={item.id} small variant={mode === item.id ? "primary" : "outline"} onPress={() => { setMode(item.id); setPin(""); setConfirmPin(""); setToken(""); }}>{item.label}</PaveBtn>)}
      </View>
      {mode === "signup" && <PaveInput label="User ID" value={userId} onChangeText={setUserId} placeholder="Signup user ID" />}
      {mode === "reset" && <PaveInput label="Reset token" value={token} onChangeText={setToken} placeholder="Token received from the server" />}
      {mode === "forgot" && <Text style={{ color: "#92400E" }}>The Postman request and saved example disagree about this endpoint's body. This form follows the request body; confirm the backend contract before relying on it.</Text>}
      <PaveInput label={mode === "reset" ? "New PIN" : "PIN"} type="password" value={pin} onChangeText={setPin} />
      <PaveInput label="Confirm PIN" type="password" value={confirmPin} onChangeText={setConfirmPin} />
      <PaveBtn onPress={submit} disabled={mutation.isPending || (mode === "signup" && !userId.trim()) || (mode === "reset" && !token.trim())} loading={mutation.isPending}>{mode === "forgot" ? "Request PIN reset" : mode === "reset" ? "Reset PIN" : mode === "update" ? "Update PIN" : "Create PIN"}</PaveBtn>
    </ScrollView>
  </SafeAreaView>;
}
