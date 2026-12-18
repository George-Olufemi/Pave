import React from "react";
import { useLocalSearchParams } from "expo-router";
import { PaymentPlanScreen } from "@/components/screens/MarketplaceScreens";

export default function PaymentPlanRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <PaymentPlanScreen productId={id} />;
}

