import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Mail,
  Lock,
  Phone,
  Hash,
  ArrowLeft,
  Check,
  CheckCircle,
} from "lucide-react-native";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { PaveBtn, PaveInput, PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { authApi, groupSavingsApi } from "@/api";
import { setAuthToken, clearAuthSession, getAuthToken } from "@/api/session";
import type { AxiosError } from "axios";

// ─── Splash Screen ──────────────────────────────────────────────────────────
type AuthErrorBody = { message?: string; error?: string };
function logAuthError(action: string, error: AxiosError<AuthErrorBody>) { if (__DEV__) { const base = error.config?.baseURL?.replace(/\/$/, "") || ""; const path = error.config?.url || ""; const url = /^https?:\/\//.test(path) ? path : `${base}/${path.replace(/^\//, "")}`; console.error("Auth request failed", { action, code: error.code, message: error.message, status: error.response?.status, url, platform: Platform.OS }); } }
function getAuthErrorMessage(error: AxiosError<AuthErrorBody>, action: "login" | "registration") { const status=error.response?.status; const message=error.response?.data?.message||error.response?.data?.error; if(!error.response){if(error.code==="ECONNABORTED"||error.code==="ETIMEDOUT")return "The server is waking up or taking too long. Please try again shortly.";return "We couldn't reach the server. Check your connection and try again.";} if(status===400||status===401)return message||(action==="login"?"Email or password is incorrect.":"Some details were rejected. Check them and try again.");if(status===403)return message||"This account is not permitted to continue. Contact support if you need help.";if(status&&status>=500)return message||"The server is temporarily unavailable or waking up. Please try again shortly.";return message||"The request couldn't be completed. Please try again.";}

export function SplashScreen({ onNext }: { onNext?: () => void }) {
  const pNav = usePaveRouter();

  useEffect(() => {
    let active = true;
    (async () => { try { const token = await getAuthToken(); if (!active) return; if (!token) { if (onNext) onNext(); else pNav.toOnboarding(); return; } try { await authApi.getProfile(); if (active) pNav.toHome(); } catch (error) { if ((error as AxiosError).response?.status === 401) { if (active) pNav.toLogin(); } else if (active) pNav.toHome(); } } catch { if (active) pNav.toLogin(); } })();
    return () => { active = false; };
  }, [onNext, pNav]);

  return (
    <SafeAreaView style={styles.splashContainer} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.splashCenter}>
        <View>
          <Image
              source={require("../../assets/images/pave-logo.png")}
              style={{
                width: 100,
                height: 100,
              }}
              resizeMode="contain"
            />
        </View>
        <Text style={styles.splashTitle}>PAVE</Text>
        <Text style={styles.splashSubtitle}>Your Path to Financial Freedom</Text>
        <View style={styles.splashDots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Onboarding Screen ──────────────────────────────────────────────────────
export function OnboardingScreen({ onNext }: { onNext?: () => void }) {
  const [slide, setSlide] = useState(0);
  const pNav = usePaveRouter();

  const handleNext = () => {
    if (onNext) onNext();
    else pNav.toLogin();
  };

  const slides = [
    {
      icon: "💰",
      title: "Save Together,\nGrow Together",
      desc: "Join community savings groups managed by trusted admins and watch your money multiply.",
      color: "#3730A3",
    },
    {
      icon: "🛍️",
      title: "Save Now,\nOwn It Later",
      desc: "Browse our marketplace and pay in installments — 50% secures your order, rest on delivery.",
      color: "#059669",
    },
    {
      icon: "🔐",
      title: "Bank-Level\nSecurity",
      desc: "Your money is protected with KYC verification, encryption, and real-time transaction alerts.",
      color: "#D97706",
    },
  ];

  const s = slides[slide];

  return (
    <SafeAreaView style={styles.onboardContainer} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.onboardContent}>
        <View style={[styles.onboardIconBox, { backgroundColor: `${s.color}15` }]}>
          <Text style={styles.onboardEmoji}>{s.icon}</Text>
        </View>
        <Text style={styles.onboardTitle}>{s.title}</Text>
        <Text style={styles.onboardDesc}>{s.desc}</Text>

        <View style={styles.indicatorRow}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.indicatorDot,
                {
                  width: i === slide ? 24 : 8,
                  backgroundColor: i === slide ? s.color : "#E5E7EB",
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.onboardFooter}>
        {slide < slides.length - 1 ? (
          <>
            <PaveBtn onPress={() => setSlide(slide + 1)}>Continue</PaveBtn>
            <PaveBtn variant="ghost" onPress={handleNext}>
              Skip
            </PaveBtn>
          </>
        ) : (
          <>
            <PaveBtn onPress={handleNext}>Get Started</PaveBtn>
            <PaveBtn variant="ghost" onPress={handleNext}>
              I already have an account
            </PaveBtn>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Login Screen ───────────────────────────────────────────────────────────
export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const pNav = usePaveRouter();

  const loginMutation = useMutation({
    mutationFn: (payload: { email: string; password: string }) => authApi.login(payload),
    onSuccess: async (data) => { const token = data?.token || data?.accessToken; if (typeof token !== "string" || !token) { Toast.show({ type: "error", text1: "Sign-in incomplete", text2: "The server did not return a session token." }); return; } await clearAuthSession(); await setAuthToken(token); Toast.show({ type: "success", text1: "Login Successful", text2: data?.message || "Welcome back to PAVE!" }); pNav.toHome(); },
    onError: (error: AxiosError<AuthErrorBody>) => { logAuthError("login", error); Toast.show({ type: "error", text1: "Login Error", text2: getAuthErrorMessage(error, "login") }); },
  });

  const doLogin = () => {
    if (!email || !pass) {
      Toast.show({
        type: "error",
        text1: "Missing Fields",
        text2: "Please enter your email and password.",
      });
      return;
    }
    loginMutation.mutate({ email: email.trim(), password: pass });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={styles.authHeaderBox}>
          <View>
            <Image
              source={require("../../assets/images/pave-logo.png")}
              style={{
                width: 60,
                height: 60,
              }}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.authTitle}>Welcome back</Text>
          <Text style={styles.authSub}>Sign in to your PAVE account</Text>
        </View>

        <View style={styles.formGap}>
          <PaveInput
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoComplete="email"
            textContentType="emailAddress"
            autoCorrect={false}
            icon={<Mail size={18} color="#9CA3AF" />}
          />
          <PaveInput
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={pass}
            onChangeText={setPass}
            icon={<Lock size={18} color="#9CA3AF" />}
          />

          <TouchableOpacity onPress={() => pNav.toForgotPassword()} style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <PaveBtn onPress={doLogin} disabled={loginMutation.isPending} loading={loginMutation.isPending}>
            Sign In
          </PaveBtn>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.outlineOptionBtn}
            onPress={() => pNav.toAcceptInvitation()}
          >
            <Hash size={18} color="#374151" />
            <Text style={styles.outlineOptionText}>Join with Invitation Code</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.authBottom}>
          <Text style={styles.bottomNavText}>
            Don{"'"}t have an account?{" "}
            <Text style={styles.bottomNavBold} onPress={() => pNav.toRegister()}>
              Sign Up
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Register Screen (Single-Page Form) ──────────────────────────────────────
export function RegisterScreen() {
  const pNav = usePaveRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });

  const registerMutation = useMutation({
    mutationFn: (payload: any) => authApi.completeRegistration(payload),
    onSuccess: async (data) => {
      const token = data?.token || data?.accessToken;
      if (typeof token !== "string" || !token) { Toast.show({ type: "error", text1: "Registration incomplete", text2: "The server did not return a session token. Please sign in." }); return; }
      await clearAuthSession();
      await setAuthToken(token);
      Toast.show({
        type: "success",
        text1: "Registration Successful",
        text2: data?.message || "Account created successfully.",
      });
      pNav.toHome();
    },
    onError: (error: AxiosError<AuthErrorBody>) => {
      logAuthError("registration", error);
      const errMsg = getAuthErrorMessage(error, "registration");
      Toast.show({
        type: "error",
        text1: "Registration Error",
        text2: errMsg,
      });
    },
  });

  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  const doRegister = () => {
    if (!form.firstName || !form.lastName || !form.email || !form.phone || !form.password) {
      Toast.show({
        type: "error",
        text1: "Missing Information",
        text2: "Please complete all fields.",
      });
      return;
    }
    if (form.password !== form.confirm) {
      Toast.show({
        type: "error",
        text1: "Password Mismatch",
        text2: "Passwords do not match.",
      });
      return;
    }

    registerMutation.mutate({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phoneNumber: form.phone,
      password: form.password,
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
          <TouchableOpacity
            style={styles.backCircle}
            onPress={() => pNav.toLogin()}
          >
            <ArrowLeft size={18} color="#0D0F1C" />
          </TouchableOpacity>

          <Text style={styles.authTitle}>Create Account</Text>
          <Text style={styles.authSub}>Fill in your details to get started with PAVE</Text>
        </View>

        <View style={[styles.formGap, { paddingHorizontal: 20, marginTop: 20 }]}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <PaveInput
                label="First Name"
                placeholder="Iyanoyedd"
                value={form.firstName}
                onChangeText={set("firstName")}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PaveInput
                label="Last Name"
                placeholder="Kayodde"
                value={form.lastName}
                onChangeText={set("lastName")}
              />
            </View>
          </View>

          <PaveInput
            label="Email Address"
            placeholder="kayoded@yopmail.com"
            type="email"
            value={form.email}
            onChangeText={set("email")}
            autoComplete="email"
            textContentType="emailAddress"
            autoCorrect={false}
            icon={<Mail size={18} color="#9CA3AF" />}
          />

          <PaveInput
            label="Phone Number"
            placeholder="08024219799"
            type="tel"
            value={form.phone}
            onChangeText={set("phone")}
            icon={<Phone size={18} color="#9CA3AF" />}
          />

          <PaveInput
            label="Password"
            type="password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChangeText={set("password")}
            icon={<Lock size={18} color="#9CA3AF" />}
          />

          <PaveInput
            label="Confirm Password"
            type="password"
            placeholder="Repeat password"
            value={form.confirm}
            onChangeText={set("confirm")}
            icon={<Lock size={18} color="#9CA3AF" />}
          />

          <View style={styles.rulesCard}>
            {["8+ characters", "One uppercase letter", "One number"].map((r) => (
              <View key={r} style={styles.ruleRow}>
                <Check size={14} color="#059669" />
                <Text style={styles.ruleText}>{r}</Text>
              </View>
            ))}
          </View>

          <PaveBtn onPress={doRegister} disabled={registerMutation.isPending} loading={registerMutation.isPending}>
            Create Account
          </PaveBtn>

          <View style={styles.authBottom}>
            <Text style={styles.bottomNavText}>
              Already have an account?{" "}
              <Text style={styles.bottomNavBold} onPress={() => pNav.toLogin()}>
                Sign In
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Forgot Password Screen ─────────────────────────────────────────────────
export function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const pNav = usePaveRouter();

  const forgotPasswordMutation = useMutation({
    mutationFn: (payload: { email: string }) => authApi.forgotPassword(payload),
    onSuccess: () => setSent(true),
    onError: (error: AxiosError<AuthErrorBody>) => Toast.show({ type: "error", text1: "Unable to request reset code", text2: getAuthErrorMessage(error, "registration") }),
  });

  const handleSendReset = () => {
    forgotPasswordMutation.mutate({ email: email.trim() });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <PaveHeader title="Reset Password" onBack={() => pNav.goBack()} />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 30 }}>
        {!sent ? (
          <>
            <View style={styles.iconCircleBig}>
              <Mail size={28} color="#3730A3" />
            </View>
            <Text style={styles.authTitle}>Forgot Password?</Text>
            <Text style={styles.authSub}>
              No worries! Enter your email address and we{"'"}ll send a reset code.
            </Text>
            <View style={{ marginTop: 24 }}>
              <PaveInput
                label="Email Address"
                placeholder="your@email.com"
                type="email"
                value={email}
                onChangeText={setEmail}
                icon={<Mail size={18} color="#9CA3AF" />}
              />
            </View>
            <View style={{ marginTop: 24 }}>
              <PaveBtn onPress={handleSendReset} disabled={forgotPasswordMutation.isPending} loading={forgotPasswordMutation.isPending}>
                Send Reset Code
              </PaveBtn>
            </View>
          </>
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <View style={styles.successCircleBig}>
              <CheckCircle size={44} color="#059669" />
            </View>
            <Text style={[styles.authTitle, { textAlign: "center", marginTop: 16 }]}>
              Check Your Email
            </Text>
            <Text style={[styles.authSub, { textAlign: "center", marginTop: 8 }]}>
              If the request was accepted, a password reset code was sent to{" "}
              <Text style={{ fontWeight: "700", color: "#0D0F1C" }}>
                {email || "your email"}
              </Text>
            </Text>
            <View style={{ width: "100%", gap: 12, marginTop: 32 }}>
              <PaveBtn onPress={() => pNav.toLogin()}>Back to Login</PaveBtn>
              <PaveBtn variant="outline" onPress={() => pNav.toResetPassword()}>Enter Reset Code</PaveBtn>
              <PaveBtn variant="ghost" onPress={() => setSent(false)}>
                Resend Code
              </PaveBtn>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Accept Invitation Screen ───────────────────────────────────────────────
export function AcceptInvitationScreen() {
  const [code, setCode] = useState("");
  const [found, setFound] = useState(false);
  const pNav = usePaveRouter();

  const inviteMutation = useMutation({
    mutationFn: (inviteCode: string) => groupSavingsApi.joinGroup({ inviteCode }),
    onSuccess: () => setFound(true),
    onError: (error: AxiosError<AuthErrorBody>) => Toast.show({ type: "error", text1: "Unable to join group", text2: error.response?.data?.message || error.response?.data?.error || "The invitation could not be accepted." }),
  });

  const verify = () => {
    inviteMutation.mutate(code.trim());
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <PaveHeader title="Join PAVE" onBack={() => pNav.goBack()} />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 30 }}>
        {!found ? (
          <>
            <View style={styles.iconCircleBig}>
              <Hash size={28} color="#3730A3" />
            </View>
            <Text style={styles.authTitle}>Enter Invitation Code</Text>
            <Text style={styles.authSub}>
              Got an invite from your savings group admin? Enter the code below to join.
            </Text>
            <View style={{ marginTop: 24 }}>
              <PaveInput
                label="Invitation Code"
                placeholder="e.g. PAVE-2024-XK91"
                value={code}
                onChangeText={setCode}
                icon={<Hash size={18} color="#9CA3AF" />}
              />
            </View>
            <View style={{ marginTop: 24 }}>
              <PaveBtn onPress={verify} disabled={inviteMutation.isPending || !code} loading={inviteMutation.isPending}>
                Verify Code
              </PaveBtn>
            </View>
          </>
        ) : (
          <View style={{ gap: 16 }}>
            <View style={styles.inviteFoundBox}><View style={styles.checkIconBadge}><Check size={20} color="#FFFFFF" /></View><View><Text style={styles.inviteStatus}>Join request accepted</Text><Text style={styles.inviteName}>Check your groups for the result.</Text></View></View>

            <PaveBtn onPress={() => pNav.toHome()}>Continue</PaveBtn>
            <PaveBtn variant="ghost" onPress={() => setFound(false)}>
              Use Different Code
            </PaveBtn>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  splashCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  splashLogoBox: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  splashLogoP: {
    fontSize: 42,
    fontWeight: "800",
    color: "#3730A3",
  },
  splashTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#3730A3",
    marginTop: 16,
    letterSpacing: -0.5,
  },
  splashSubtitle: {
    fontSize: 14,
    color: "#3730A3",
    marginTop: 4,
  },
  splashDots: {
    flexDirection: "row",
    gap: 8,
    marginTop: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  dotActive: {
    backgroundColor: "#3730A3",
    width: 20,
  },
  onboardContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
  },
  onboardContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  onboardIconBox: {
    width: 120,
    height: 120,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  onboardEmoji: {
    fontSize: 56,
  },
  onboardTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0D0F1C",
    textAlign: "center",
    lineHeight: 32,
  },
  onboardDesc: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 20,
  },
  indicatorRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 30,
  },
  indicatorDot: {
    height: 8,
    borderRadius: 4,
  },
  onboardFooter: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  authScroll: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    paddingBottom: 30,
  },
  authHeaderBox: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 20,
  },
  authLogoSmall: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#3730A3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  authLogoText: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  authTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  authSub: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  formGap: {
    paddingHorizontal: 20,
    gap: 16,
  },
  forgotBtn: {
    alignSelf: "flex-end",
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3730A3",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  outlineOptionBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  outlineOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  authBottom: {
    marginTop: 30,
    alignItems: "center",
  },
  bottomNavText: {
    fontSize: 14,
    color: "#6B7280",
  },
  bottomNavBold: {
    color: "#3730A3",
    fontWeight: "700",
  },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F1F3FB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  stepBarRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  stepBar: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  rulesCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  ruleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ruleText: {
    fontSize: 13,
    color: "#6B7280",
  },
  iconCircleBig: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  successCircleBig: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  inviteFoundBox: {
    backgroundColor: "#ECFDF5",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  checkIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
  },
  inviteStatus: {
    fontSize: 12,
    fontWeight: "600",
    color: "#059669",
  },
  inviteName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  inviteDetailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0D0F1C",
  },
});
