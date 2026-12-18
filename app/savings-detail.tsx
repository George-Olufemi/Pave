import React from "react";
import { useLocalSearchParams } from "expo-router";
import { SavingsDetailScreen } from "@/components/screens/SavingsScreens";

export default function SavingsDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <SavingsDetailScreen savingId={id} />;
}

