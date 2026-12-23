import { getAuthSnapshot, getAuthToken, subscribeToAuth } from "@/api/session";
import { queryClient } from "@/constants/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, usePathname, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import "../global.css";

function RouteGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const token = useSyncExternalStore(
    subscribeToAuth,
    getAuthSnapshot,
    getAuthSnapshot,
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    getAuthToken().finally(() => {
      if (mounted) setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const publicRoutes = [
      "/",
      "/onboarding",
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
    ];
    const isTabs = segments[0] === "(tabs)";
    const isPublic = !isTabs && publicRoutes.includes(pathname);
    if (ready && token === null && !isPublic) router.replace("/(auth)/login");
  }, [pathname, ready, router, segments, token]);

  return null;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <RouteGuard />
        <Stack
          screenOptions={{ headerShown: false, animation: "slide_from_right" }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="kyc" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="fund-wallet" />
          <Stack.Screen name="transfer" />
          <Stack.Screen name="pin" />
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
          <Stack.Screen name="profile-edit" />
        </Stack>
        <StatusBar style="auto" />
        <Toast />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
