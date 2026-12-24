import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { pinApi } from "@/api";
import { PaveBtn, PaveHeader, PaveInput } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

type PinMode = "create" | "update" | "reset" | "forgot";
const modes: { id: PinMode; label: string }[] = [
  { id: "create", label: "Create" }, { id: "update", label: "Update" },
  { id: "reset", label: "Reset" }, { id: "forgot", label: "Forgot" },
];

export function PinScreen() {
  const pNav = usePaveRouter();
  const [mode, setMode] = useState<PinMode>("create");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [token, setToken] = useState("");
  const mutation = useMutation({
    retry: false,
    mutationFn: async () => {
      if (mode === "create") return pinApi.createPin({ pin, confirmPin });
      if (mode === "update") return pinApi.updatePin({ pin, confirmPin });
      if (mode === "forgot") return pinApi.forgotPin({ pin, confirmPin });
      return pinApi.resetPin({ token: token.trim(), newPin: pin, confirmPin });
    },
    onSuccess: (res) => {
      Toast.show({ type: "success", text1: "PIN request complete", text2: res?.message || "The server accepted the PIN request." });
      setPin(""); setConfirmPin(""); setToken("");
      if (mode === "forgot") setMode("reset");
    },
    onError: (error: any) => Toast.show({ type: "error", text1: "PIN request failed", text2: error?.response?.data?.message || error?.response?.data?.error || "The server did not accept this PIN request." }),
  });
  const submit = () => {
    if (pin.length === 0 || confirmPin.length === 0 || pin !== confirmPin) {
      Toast.show({ type: "error", text1: "PINs do not match", text2: "Enter matching PIN values." }); return;
    }
    if (mode === "reset" && !token.trim()) return;
    mutation.mutate();
  };

  return <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }} edges={["top", "left", "right"]}>
    <PaveHeader title="PIN security" onBack={() => pNav.goBack()} />
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {modes.map((item) => <PaveBtn key={item.id} small variant={mode === item.id ? "primary" : "outline"} onPress={() => { setMode(item.id); setPin(""); setConfirmPin(""); setToken(""); }}>{item.label}</PaveBtn>)}
      </View>
      {mode === "reset" && <PaveInput label="Reset token" value={token} onChangeText={setToken} placeholder="Token received from the server" />}
      <PaveInput label={mode === "reset" ? "New PIN" : "PIN"} type="pin" value={pin} onChangeText={setPin} />
      <PaveInput label="Confirm PIN" type="pin" value={confirmPin} onChangeText={setConfirmPin} />
      <PaveBtn onPress={submit} disabled={mutation.isPending || (mode === "reset" && !token.trim())} loading={mutation.isPending}>{mode === "forgot" ? "Request PIN reset" : mode === "reset" ? "Reset PIN" : mode === "update" ? "Update PIN" : "Create PIN"}</PaveBtn>
    </ScrollView>
  </SafeAreaView>;
}
