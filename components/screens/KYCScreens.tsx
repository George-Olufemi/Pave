import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Check,
  CheckCircle,
  AlertCircle,
  Hash,
  Upload,
  Camera,
} from "lucide-react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import { PaveBtn, PaveInput, PaveHeader, PaveBadge, PaveAvatar } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { kycApi } from "@/api";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";

// ─── KYC Welcome ──────────────────────────────────────────────────────────
export function KYCWelcomeScreen() {
  const pNav = usePaveRouter();

  const { data: statusData } = useQuery({
    queryKey: ["kycStatus"],
    queryFn: kycApi.getStatus,
  });

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.centerContent}>
        <View style={styles.emojiBadge}>
          <Text style={{ fontSize: 50 }}>🔐</Text>
        </View>

        <Text style={styles.title}>Verify Your Identity</Text>
        <Text style={styles.subText}>
          We need to verify your identity to keep your account and funds secure. This takes about 3 minutes.
        </Text>

        <View style={styles.stepsCard}>
          {[
            ["NIN Verification", "Your 11-digit National ID Number", "🪪"],
            ["ID Document", "Upload a valid government ID", "📄"],
            ["Selfie Check", "Take a quick selfie for facial recognition", "🤳"],
          ].map(([t, d, ic]) => (
            <View key={t} style={styles.stepItemRow}>
              <View style={styles.stepIconBox}>
                <Text style={{ fontSize: 18 }}>{ic}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepItemTitle}>{t}</Text>
                <Text style={styles.stepItemSub}>{d}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footerGap}>
        <PaveBtn onPress={() => pNav.toKycNin()}>Start Verification</PaveBtn>
        <PaveBtn variant="ghost" onPress={() => pNav.toHome()}>
          Skip for now
        </PaveBtn>
      </View>
    </SafeAreaView>
  );
}

// ─── KYC NIN ──────────────────────────────────────────────────────────────
export function KYCNINScreen() {
 const [nin,setNin]=useState("");const [frontUri,setFrontUri]=useState<string|null>(null);const [backUri,setBackUri]=useState<string|null>(null);const pNav=usePaveRouter();
 const mutation=useMutation({mutationFn:()=>kycApi.submitNIN({nin,ninFrontId:frontUri!,ninBackId:backUri!}),onSuccess:()=>pNav.toKycSelfie(),onError:(error:any)=>Toast.show({type:"error",text1:"NIN verification failed",text2:error?.response?.data?.message||error?.response?.data?.error||"Please check your details and try again."})});
 const choose=async(side:"front"|"back")=>{const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:["images"],allowsEditing:true,quality:0.8});if(!result.canceled&&result.assets[0]?.uri)(side==="front"?setFrontUri:setBackUri)(result.assets[0].uri);};
 return <SafeAreaView style={styles.container} edges={["top","left","right"]}><PaveHeader title="NIN Verification" onBack={()=>pNav.goBack()}/><View style={{flex:1,padding:20,gap:16}}><Text style={styles.infoBannerText}>Enter your 11-digit NIN and select clear images of both sides of your NIN document.</Text><PaveInput label="NIN Number" type="number" value={nin} onChangeText={setNin} icon={<Hash size={18} color="#9CA3AF"/>}/><PaveBtn variant="outline" onPress={()=>choose("front")}>{frontUri?"Front image selected":"Select NIN front image"}</PaveBtn><PaveBtn variant="outline" onPress={()=>choose("back")}>{backUri?"Back image selected":"Select NIN back image"}</PaveBtn><View style={{marginTop:"auto",marginBottom:30}}><PaveBtn onPress={()=>mutation.mutate()} disabled={nin.length!==11||!frontUri||!backUri||mutation.isPending} loading={mutation.isPending}>Verify NIN</PaveBtn></View></View></SafeAreaView>;
}

export function KYCIDTypeScreen() {
  const [selected, setSelected] = useState("nin_card");
  const pNav = usePaveRouter();

  const types = [
    { id: "nin_card", label: "NIN Slip / Card", icon: "🪪" },
    { id: "pvc", label: "Voter's Card (PVC)", icon: "🗳️" },
    { id: "passport", label: "International Passport", icon: "📘" },
    { id: "drivers", label: "Driver's License", icon: "🚗" },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <PaveHeader title="Select ID Type" onBack={() => pNav.goBack()} />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20, gap: 16 }}>
        <View style={styles.infoBanner}>
          <View style={styles.stepNumPill}>
            <Text style={styles.stepNumText}>2/3</Text>
          </View>
          <Text style={styles.infoBannerText}>
            Choose which government-issued ID you{"'"}ll upload
          </Text>
        </View>

        {types.map((t) => (
          <TouchableOpacity
            key={t.id}
            activeOpacity={0.8}
            onPress={() => setSelected(t.id)}
            style={[
              styles.optionCard,
              selected === t.id && styles.optionCardSelected,
            ]}
          >
            <Text style={{ fontSize: 24 }}>{t.icon}</Text>
            <Text style={styles.optionLabel}>{t.label}</Text>
            <View
              style={[
                styles.radioCircle,
                selected === t.id && styles.radioCircleSelected,
              ]}
            >
              {selected === t.id && <Check size={12} color="#FFFFFF" />}
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ marginTop: "auto", marginBottom: 30 }}>
          <PaveBtn onPress={() => pNav.toKycIdUpload()} disabled={!selected}>
            Continue
          </PaveBtn>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── KYC ID Upload ────────────────────────────────────────────────────────
export function KYCIDUploadScreen() {
 const pNav=usePaveRouter();return <SafeAreaView style={styles.container} edges={["top","left","right"]}><PaveHeader title="ID Documents" onBack={()=>pNav.goBack()}/><View style={{flex:1,padding:20,justifyContent:"center",gap:16}}><Text style={styles.title}>Government ID upload unavailable</Text><Text style={styles.subText}>The documented bill-image endpoint is only for proof of address, not identity documents. NIN images are submitted during NIN verification.</Text><PaveBtn onPress={()=>pNav.toKycSelfie()}>Continue to Selfie</PaveBtn><PaveBtn variant="ghost" onPress={()=>pNav.toKycNin()}>Back to NIN Verification</PaveBtn></View></SafeAreaView>;
}

export function KYCSelfieScreen() {
 const [uri,setUri]=useState<string|null>(null);const pNav=usePaveRouter();const mutation=useMutation({mutationFn:()=>kycApi.uploadSelfie(uri!),onSuccess:()=>{Toast.show({type:"success",text1:"Image uploaded"});pNav.toHome();},onError:(error:any)=>Toast.show({type:"error",text1:"Selfie upload failed",text2:error?.response?.data?.message||error?.response?.data?.error||"Please try again."})});
 const takePhoto=async()=>{const permission=await ImagePicker.requestCameraPermissionsAsync();if(!permission.granted){Alert.alert("Camera permission required","Allow camera access to take a selfie.");return;}const result=await ImagePicker.launchCameraAsync({mediaTypes:["images"],allowsEditing:true,quality:0.8,cameraType:ImagePicker.CameraType.front});if(!result.canceled&&result.assets[0]?.uri)setUri(result.assets[0].uri);};
 return <SafeAreaView style={styles.container} edges={["top","left","right"]}><PaveHeader title="Selfie Verification" onBack={()=>pNav.goBack()}/><View style={{flex:1,padding:20,justifyContent:"center",alignItems:"center",gap:20}}><Text style={styles.subText}>Take a current selfie to upload using the documented face image field.</Text><View style={styles.selfieCircle}>{uri?<CheckCircle size={64} color="#059669"/>:<Camera size={48} color="#9CA3AF"/>}</View><PaveBtn variant="outline" onPress={takePhoto}>{uri?"Retake Selfie":"Take Selfie"}</PaveBtn><PaveBtn onPress={()=>mutation.mutate()} disabled={!uri||mutation.isPending} loading={mutation.isPending}>Upload Selfie</PaveBtn></View></SafeAreaView>;
}

export function KYCPendingScreen() {
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.centerContent}>
        <Text style={{ fontSize: 64, marginBottom: 10 }}>⏳</Text>
        <Text style={styles.title}>Under Review</Text>
        <Text style={styles.subText}>
          Your KYC documents are being reviewed by your admin. This usually takes 1–24 hours.
        </Text>

        <View style={[styles.stepsCard, { width: "100%", marginTop: 24 }]}>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>NIN Verification</Text>
            <PaveBadge color="green">Done</PaveBadge>
          </View>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>ID Upload</Text>
            <PaveBadge color="green">Done</PaveBadge>
          </View>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Selfie Check</Text>
            <PaveBadge color="green">Done</PaveBadge>
          </View>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Admin Review</Text>
            <PaveBadge color="gold">Pending</PaveBadge>
          </View>
        </View>
      </View>

      <View style={styles.footerGap}>
        <PaveBtn onPress={() => pNav.toHome()}>Go to Dashboard</PaveBtn>
        <PaveBtn variant="ghost" onPress={() => pNav.toKycApproved()}>
          Preview Approved State
        </PaveBtn>
      </View>
    </SafeAreaView>
  );
}

// ─── KYC Approved ─────────────────────────────────────────────────────────
export function KYCApprovedScreen() {
  const pNav = usePaveRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.centerContent}>
        <View style={styles.successBigCircle}>
          <CheckCircle size={64} color="#059669" />
        </View>

        <Text style={styles.title}>Account Verified! 🎉</Text>
        <Text style={styles.subText}>
          Your identity has been verified. You now have full access to all PAVE features.
        </Text>

        <View style={styles.profileVerifiedCard}>
          <PaveAvatar name="Emeka Adeyemi" size={48} color="#3730A3" />
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>Emeka Adeyemi</Text>
            <Text style={styles.profileSub}>emeka@email.com • PAV-20240614</Text>
            <View style={{ marginTop: 4 }}>
              <PaveBadge color="green">KYC Verified</PaveBadge>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footerGap}>
        <PaveBtn variant="green" onPress={() => pNav.toHome()}>
          Start Using PAVE
        </PaveBtn>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emojiBadge: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0D0F1C",
    textAlign: "center",
  },
  subText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  stepsCard: {
    backgroundColor: "#F1F3FB",
    borderRadius: 20,
    padding: 16,
    gap: 16,
    width: "100%",
    marginTop: 24,
  },
  stepItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  stepItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  stepItemSub: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  footerGap: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#EEF2FF",
    borderRadius: 16,
    padding: 14,
  },
  stepNumPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3730A3",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  alertCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    color: "#92400E",
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  optionCardSelected: {
    borderColor: "#3730A3",
    backgroundColor: "#EEF2FF",
  },
  optionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: "#3730A3",
    backgroundColor: "#3730A3",
  },
  uploadBox: {
    paddingVertical: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  uploadBoxPending: {
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
  },
  uploadBoxDone: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  uploadText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  uploadSub: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  uploadDoneText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#059669",
  },
  selfieCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 4,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reviewLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  successBigCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  profileVerifiedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#F1F3FB",
    borderRadius: 16,
    padding: 16,
    width: "100%",
    marginTop: 24,
  },
  profileName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  profileSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
});
