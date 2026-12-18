import "../global.css";
import React from "react";
// import { ThemeProvider, DefaultTheme } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="kyc" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="fund-wallet" />
          <Stack.Screen name="transfer" />
          <Stack.Screen name="bills" />
          <Stack.Screen name="airtime" />
          <Stack.Screen name="create-savings" />
          <Stack.Screen name="savings-detail" />
          <Stack.Screen name="savings-programs" />
          <Stack.Screen name="join-program" />
          <Stack.Screen name="product-detail" />
          <Stack.Screen name="payment-plan" />
          <Stack.Screen name="chat" />
          <Stack.Screen name="group-chat" />
          <Stack.Screen name="transactions" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="settings" />
        </Stack>
        <StatusBar style="auto" />
        <Toast />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
