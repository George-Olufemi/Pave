import { Stack } from "expo-router";
import React from "react";

export default function KycLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="nin" />
      <Stack.Screen name="id-type" />
      <Stack.Screen name="id-upload" />
      <Stack.Screen name="selfie" />
      <Stack.Screen name="pending" />
      <Stack.Screen name="approved" />
    </Stack>
  );
}
