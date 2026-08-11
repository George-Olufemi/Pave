import React, { createContext, useContext, useState } from "react";
import { Screen } from "./pave-data";

interface PaveContextType {
  currentScreen: Screen;
  navigate: (screen: Screen) => void;
  activeTab: "home" | "wallet" | "savings" | "marketplace" | "messages" | "profile";
  setActiveTab: (tab: "home" | "wallet" | "savings" | "marketplace" | "messages" | "profile") => void;
}

const PaveContext = createContext<PaveContextType>({
  currentScreen: "home",
  navigate: () => {},
  activeTab: "home",
  setActiveTab: () => {},
});

export function PaveProvider({ children }: { children: React.ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash");
  const [activeTab, setActiveTab] = useState<"home" | "wallet" | "savings" | "marketplace" | "messages" | "profile">("home");

  const navigate = (screen: Screen) => {
    setCurrentScreen(screen);

    // Sync active tab if screen matches tab
    if (["home", "wallet", "savings", "marketplace", "messages", "profile"].includes(screen)) {
      setActiveTab(screen as any);
    }
  };

  return (
    <PaveContext.Provider value={{ currentScreen, navigate, activeTab, setActiveTab }}>
      {children}
    </PaveContext.Provider>
  );
}

export function usePave() {
  return useContext(PaveContext);
}
