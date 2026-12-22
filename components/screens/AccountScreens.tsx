import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { PaveBtn, PaveHeader, PaveInput } from "@/components/PaveUI";
import { authApi, kycApi } from "@/api";
import * as ImagePicker from "expo-image-picker";
import { usePaveRouter } from "@/hooks/usePaveRouter";

export function ResetPasswordScreen() {
  const pNav = usePaveRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const mutation = useMutation({
    mutationFn: () => authApi.resetPassword({ token: token.trim(), password }),
    onSuccess: () => Toast.show({
      type: "success",
      text1: "Password reset",
      text2: "You can now sign in with your new password.",
    }),
    onError: (error: any) => Toast.show({
      type: "error",
      text1: "Unable to reset password",
      text2: error?.response?.data?.message || error?.response?.data?.error || "Please check the code and try again.",
    }),
  });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <PaveHeader title="Reset Password" onBack={() => pNav.toLogin()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <Text style={{ fontSize: 14, color: "#6B7280" }}>
          Enter the reset code sent to your email and choose a new password.
        </Text>
        <PaveInput label="Reset code" value={token} onChangeText={setToken} />
        <PaveInput
          label="New password"
          type="password"
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <PaveBtn
          onPress={() => mutation.mutate()}
          disabled={!token.trim() || !password || mutation.isPending}
          loading={mutation.isPending}
        >
          Reset Password
        </PaveBtn>
        <PaveBtn variant="ghost" onPress={() => pNav.toLogin()}>
          Back to Login
        </PaveBtn>
      </ScrollView>
    </SafeAreaView>
  );
}

export function EditProfileScreen() {
  const pNav = usePaveRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ["userProfile"], queryFn: authApi.getProfile });
  const user = data?.user;
  const [phoneNumber, setPhoneNumber] = useState<string>();
  const [address, setAddress] = useState<string>();
  const [city, setCity] = useState<string>();
  const [state, setState] = useState<string>();
  const mutation = useMutation({
    mutationFn: () => authApi.updateProfile({
      phoneNumber: phoneNumber ?? user?.phoneNumber ?? "",
      address: address ?? String(user?.address ?? ""),
      city: city ?? String(user?.city ?? ""),
      state: state ?? String(user?.state ?? ""),
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      Toast.show({ type: "success", text1: "Profile updated" });
      pNav.goBack();
    },
    onError: (error: any) => Toast.show({
      type: "error",
      text1: "Unable to update profile",
      text2: error?.response?.data?.message || error?.response?.data?.error || "Please try again.",
    }),
  });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <PaveHeader title="Edit Profile" onBack={() => pNav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {isLoading ? (
          <Text>Loading profile...</Text>
        ) : isError || !user ? (
          <Text>Profile details are unavailable. Please retry.</Text>
        ) : (
          <>
            <PaveInput
              label="Phone number"
              type="tel"
              value={phoneNumber ?? user.phoneNumber ?? ""}
              onChangeText={setPhoneNumber}
            />
            <PaveInput
              label="Address"
              value={address ?? String(user.address ?? "")}
              onChangeText={setAddress}
            />
            <PaveInput
              label="City"
              value={city ?? String(user.city ?? "")}
              onChangeText={setCity}
            />
            <PaveInput
              label="State"
              value={state ?? String(user.state ?? "")}
              onChangeText={setState}
            />
            <PaveBtn
              onPress={() => mutation.mutate()}
              disabled={mutation.isPending}
              loading={mutation.isPending}
            >
              Save Changes
            </PaveBtn>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ProofOfAddressScreen() {
  const pNav = usePaveRouter();
  const [uri, setUri] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: () => kycApi.uploadBillImage(uri!),
    onSuccess: () => Toast.show({ type: "success", text1: "Proof of address uploaded" }),
    onError: (error: any) => Toast.show({ type: "error", text1: "Upload failed", text2: error?.response?.data?.message || error?.response?.data?.error || "Please try again." }),
  });
  const chooseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 0.8 });
    if (!result.canceled && result.assets[0]?.uri) setUri(result.assets[0].uri);
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <PaveHeader title="Proof of Address" onBack={() => pNav.goBack()} />
      <View style={{ flex: 1, padding: 20, gap: 16, justifyContent: "center" }}>
        <Text style={{ color: "#6B7280" }}>
          Upload a utility bill as proof of address. Do not upload an identity document here.
        </Text>
        <PaveBtn variant="outline" onPress={chooseImage}>
          {uri ? "Bill image selected" : "Choose bill image"}
        </PaveBtn>
        <PaveBtn
          onPress={() => mutation.mutate()}
          disabled={!uri || mutation.isPending}
          loading={mutation.isPending}
        >
          Upload Proof of Address
        </PaveBtn>
      </View>
    </SafeAreaView>
  );
}
