import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { queryClient } from "@/constants/queryClient";

const TOKEN_KEY = "accessToken";
type Listener = () => void;
const listeners = new Set<Listener>();
let tokenSnapshot: string | null | undefined;

function publish(token: string | null) {
  tokenSnapshot = token;
  listeners.forEach((listener) => listener());
}

export async function getAuthToken() {
  try {
    const token = Platform.OS === "web" ? await AsyncStorage.getItem(TOKEN_KEY) : await SecureStore.getItemAsync(TOKEN_KEY);
    publish(token);
    return token;
  } catch {
    publish(null);
    return null;
  }
}

export async function setAuthToken(token: string) {
  if (Platform.OS === "web") await AsyncStorage.setItem(TOKEN_KEY, token);
  else await SecureStore.setItemAsync(TOKEN_KEY, token);
  publish(token);
}

export async function clearAuthSession() {
  if (Platform.OS === "web") await AsyncStorage.removeItem(TOKEN_KEY);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
  queryClient.clear();
  publish(null);
}

export function subscribeToAuth(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuthSnapshot() {
  return tokenSnapshot;
}
