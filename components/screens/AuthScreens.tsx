import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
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
import { PaveBtn, PaveInput, PaveHeader } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";

// ─── Splash Screen ──────────────────────────────────────────────────────────
export function SplashScreen({ onNext }: { onNext?: () => void }) {
  const pNav = usePaveRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onNext) onNext();
      else pNav.toOnboarding();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onNext, pNav]);

  return (
    <SafeAreaView style={styles.splashContainer} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.splashCenter}>
        <View style={styles.splashLogoBox}>
          <Text style={styles.splashLogoP}>P</Text>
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
  const [email, setEmail] = useState("emeka@email.com");
  const [pass, setPass] = useState("password123");
  const [loading, setLoading] = useState(false);
  const pNav = usePaveRouter();

  const doLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      pNav.toHome();
    }, 1200);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={styles.authHeaderBox}>
          <View style={styles.authLogoSmall}>
            <Text style={styles.authLogoText}>P</Text>
          </View>
          <Text style={styles.authTitle}>Welcome back</Text>
          <Text style={styles.authSub}>Sign in to your PAVE account</Text>
        </View>

        <View style={styles.formGap}>
          <PaveInput
            label="Email or Username"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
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

          <PaveBtn onPress={doLogin} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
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

// ─── Register Screen ────────────────────────────────────────────────────────
export function RegisterScreen() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const pNav = usePaveRouter();
  const [form, setForm] = useState({
    firstName: "Emeka",
    lastName: "Adeyemi",
    email: "emeka@email.com",
    phone: "+234 801 234 5678",
    password: "",
    confirm: "",
  });

  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  const doNext = () => {
    if (step === 1) {
      setStep(2);
    } else {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        pNav.toKycWelcome();
      }, 1500);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
          <TouchableOpacity
            style={styles.backCircle}
            onPress={() => (step > 1 ? setStep(1) : pNav.toLogin())}
          >
            <ArrowLeft size={18} color="#0D0F1C" />
          </TouchableOpacity>

          <View style={styles.stepBarRow}>
            <View style={[styles.stepBar, { backgroundColor: "#3730A3" }]} />
            <View
              style={[
                styles.stepBar,
                { backgroundColor: step === 2 ? "#3730A3" : "#E5E7EB" },
              ]}
            />
          </View>

          <Text style={styles.authTitle}>
            {step === 1 ? "Create Account" : "Set Password"}
          </Text>
          <Text style={styles.authSub}>
            {step === 1 ? "Fill in your personal details" : "Choose a strong password"}
          </Text>
        </View>

        <View style={[styles.formGap, { paddingHorizontal: 20, marginTop: 20 }]}>
          {step === 1 ? (
            <>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <PaveInput
                    label="First Name"
                    placeholder="Emeka"
                    value={form.firstName}
                    onChangeText={set("firstName")}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <PaveInput
                    label="Last Name"
                    placeholder="Adeyemi"
                    value={form.lastName}
                    onChangeText={set("lastName")}
                  />
                </View>
              </View>
              <PaveInput
                label="Email Address"
                placeholder="emeka@email.com"
                type="email"
                value={form.email}
                onChangeText={set("email")}
                icon={<Mail size={18} color="#9CA3AF" />}
              />
              <PaveInput
                label="Phone Number"
                placeholder="+234 801 234 5678"
                type="tel"
                value={form.phone}
                onChangeText={set("phone")}
                icon={<Phone size={18} color="#9CA3AF" />}
              />
            </>
          ) : (
            <>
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
            </>
          )}

          <PaveBtn onPress={doNext} disabled={loading}>
            {loading ? "Creating account..." : step === 1 ? "Continue" : "Create Account"}
          </PaveBtn>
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
              No worries! Enter your email address and we{"'"}ll send a reset link.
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
              <PaveBtn onPress={() => setSent(true)}>Send Reset Link</PaveBtn>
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
              We sent a password reset link to{" "}
              <Text style={{ fontWeight: "700", color: "#0D0F1C" }}>
                {email || "your email"}
              </Text>
            </Text>
            <View style={{ width: "100%", gap: 12, marginTop: 32 }}>
              <PaveBtn onPress={() => pNav.toLogin()}>Back to Login</PaveBtn>
              <PaveBtn variant="ghost" onPress={() => setSent(false)}>
                Resend Email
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
  const [loading, setLoading] = useState(false);
  const pNav = usePaveRouter();

  const verify = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setFound(true);
    }, 1200);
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
              <PaveBtn onPress={verify} disabled={loading || !code}>
                {loading ? "Verifying..." : "Verify Code"}
              </PaveBtn>
            </View>
          </>
        ) : (
          <View style={{ gap: 16 }}>
            <View style={styles.inviteFoundBox}>
              <View style={styles.checkIconBadge}>
                <Check size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.inviteStatus}>Invitation Found!</Text>
                <Text style={styles.inviteName}>Okonkwo Community Group</Text>
              </View>
            </View>

            <View style={styles.inviteDetailsCard}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Admin</Text>
                <Text style={styles.detailValue}>Chibuike Okonkwo</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Group Type</Text>
                <Text style={styles.detailValue}>Community Thrift</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Members</Text>
                <Text style={styles.detailValue}>24 members</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Monthly Target</Text>
                <Text style={styles.detailValue}>₦50,000</Text>
              </View>
            </View>

            <PaveBtn onPress={() => pNav.toRegister()}>Accept & Register</PaveBtn>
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
    backgroundColor: "#3730A3",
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
    color: "#FFFFFF",
  },
  splashTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 16,
    letterSpacing: -0.5,
  },
  splashSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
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
    backgroundColor: "#FFFFFF",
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
