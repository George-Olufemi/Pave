import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
} from "react-native";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
import Svg, { Path, Defs, LinearGradient, Stop, Circle, G, Text as SvgText } from "react-native-svg";

// ─── Button Component ────────────────────────────────────────────────────────
interface PaveBtnProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: "primary" | "ghost" | "outline" | "danger" | "green" | "gold";
  full?: boolean;
  small?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function PaveBtn({
  children,
  onPress,
  variant = "primary",
  full = true,
  small = false,
  disabled = false,
  loading = false,
  style,
}: PaveBtnProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "ghost":
        return { bg: "transparent", text: "#3730A3", border: "transparent" };
      case "outline":
        return { bg: "transparent", text: "#3730A3", border: "#3730A3" };
      case "danger":
        return { bg: "#DC2626", text: "#FFFFFF", border: "#DC2626" };
      case "green":
        return { bg: "#059669", text: "#FFFFFF", border: "#059669" };
      case "gold":
        return { bg: "#D97706", text: "#FFFFFF", border: "#D97706" };
      case "primary":
      default:
        return { bg: "#3730A3", text: "#FFFFFF", border: "#3730A3" };
    }
  };

  const v = getVariantStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btnBase,
        small ? styles.btnSmall : full ? styles.btnFull : styles.btnNormal,
        { backgroundColor: v.bg, borderColor: v.border, borderWidth: variant === "outline" ? 2 : 0 },
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : typeof children === "string" ? (
        <Text style={[styles.btnText, small && styles.btnTextSmall, { color: v.text }]}>
          {children}
        </Text>
      ) : (
        <View style={styles.btnRow}>{children}</View>
      )}
    </TouchableOpacity>
  );
}

// ─── Input Component ────────────────────────────────────────────────────────
interface PaveInputProps {
  label?: string;
  placeholder?: string;
  type?: "text" | "password" | "email" | "tel" | "number" | "pin";
  autoComplete?: "off" | "email" | "username" | "current-password" | "new-password";
  textContentType?: "emailAddress" | "username" | "password" | "newPassword";
  autoCorrect?: boolean;
  disabled?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
}

export function PaveInput({
  label,
  placeholder,
  type = "text",
  autoComplete,
  textContentType,
  autoCorrect = false,
  disabled = false,
  value,
  onChangeText,
  icon,
  right,
  style,
}: PaveInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password" || type === "pin";

  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={styles.inputWrapper}>
        {icon && <View style={styles.inputIconLeft}>{icon}</View>}
        <TextInput
          style={[
            styles.inputField,
            icon ? { paddingLeft: 44 } : { paddingLeft: 16 },
            (isPassword || right) ? { paddingRight: 48 } : { paddingRight: 16 },
          ]}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={isPassword && !showPassword}
          keyboardType={
            type === "email"
              ? "email-address"
              : type === "tel"
              ? "phone-pad"
              : type === "number" || type === "pin"
              ? "numeric"
              : "default"
          }
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="none"
          autoComplete={autoComplete}
          textContentType={textContentType}
          autoCorrect={autoCorrect}
          editable={!disabled}
        />
        {isPassword && (
          <TouchableOpacity
            style={styles.inputIconRight}
            disabled={disabled}
            onPress={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} color="#9CA3AF" /> : <Eye size={18} color="#9CA3AF" />}
          </TouchableOpacity>
        )}
        {!isPassword && right && <View style={styles.inputIconRight}>{right}</View>}
      </View>
    </View>
  );
}

// ─── Badge Component ────────────────────────────────────────────────────────
interface PaveBadgeProps {
  children: React.ReactNode;
  color?: "indigo" | "green" | "gold" | "red" | "gray";
}

export function PaveBadge({ children, color = "indigo" }: PaveBadgeProps) {
  const getColors = () => {
    switch (color) {
      case "green":
        return { bg: "#ECFDF5", text: "#059669" };
      case "gold":
        return { bg: "#FFFBEB", text: "#D97706" };
      case "red":
        return { bg: "#FEF2F2", text: "#DC2626" };
      case "gray":
        return { bg: "#F3F4F6", text: "#6B7280" };
      case "indigo":
      default:
        return { bg: "#EEF2FF", text: "#3730A3" };
    }
  };

  const c = getColors();

  return (
    <View style={[styles.badgeBase, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{children}</Text>
    </View>
  );
}

// ─── Screen Header ──────────────────────────────────────────────────────────
interface PaveHeaderProps {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  disabled?: boolean;
}

export function PaveHeader({ title, onBack, right, disabled = false }: PaveHeaderProps) {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={onBack} disabled={disabled} style={styles.headerBackButton}>
        <ArrowLeft size={18} color="#0D0F1C" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerRight}>{right || null}</View>
    </View>
  );
}

// ─── Avatar Component ────────────────────────────────────────────────────────
interface PaveAvatarProps {
  name: string;
  size?: number;
  color?: string;
}

export function PaveAvatar({ name, size = 40, color = "#3730A3" }: PaveAvatarProps) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View
      style={[
        styles.avatarBase,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

// ─── Simple Area Chart Component (SVG) ──────────────────────────────────────
interface AreaChartData {
  day: string;
  amount: number;
}

export function PaveAreaChart({ data }: { data: AreaChartData[] }) {
  const height = 120;
  const width = 300;
  const maxVal = Math.max(...data.map((d) => d.amount), 1);
  const paddingBottom = 24;
  const paddingTop = 10;
  const chartHeight = height - paddingBottom - paddingTop;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 20) + 10;
    const y = height - paddingBottom - (d.amount / maxVal) * chartHeight;
    return { x, y, day: d.day, amount: d.amount };
  });

  const pathD = points.reduce(
    (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
    ""
  );

  const fillD = `${pathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;

  return (
    <View style={{ alignItems: "center", width: "100%" }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#3730A3" stopOpacity="0.3" />
            <Stop offset="100%" stopColor="#3730A3" stopOpacity="0.0" />
          </LinearGradient>
        </Defs>

        {/* Fill Area */}
        <Path d={fillD} fill="url(#gradient)" />

        {/* Stroke Line */}
        <Path d={pathD} fill="none" stroke="#3730A3" strokeWidth="2.5" />

        {/* Data Points */}
        {points.map((p, i) => (
          <G key={i}>
            <Circle cx={p.x} cy={p.y} r="4" fill="#3730A3" stroke="#FFFFFF" strokeWidth="2" />
            <SvgText
              x={p.x}
              y={height - 6}
              fontSize="10"
              fill="#9CA3AF"
              textAnchor="middle"
            >
              {p.day}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

// ─── Simple Pie / Donut Chart (SVG) ─────────────────────────────────────────
export function PavePieChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((acc, curr) => acc + curr.value, 0);
  const size = 120;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeAngle = 0;

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          {data.map((item, index) => {
            const strokeDashoffset = circumference - (item.value / total) * circumference;
            const rotation = (cumulativeAngle / total) * 360;
            cumulativeAngle += item.value;

            return (
              <Circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                fill="none"
                rotation={rotation}
                origin={`${size / 2}, ${size / 2}`}
                strokeLinecap="round"
              />
            );
          })}
        </G>
      </Svg>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  btnBase: {
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnNormal: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  btnSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  btnFull: {
    width: "100%",
    paddingVertical: 15,
  },
  btnText: {
    fontSize: 15,
    fontWeight: "600",
  },
  btnTextSmall: {
    fontSize: 13,
    fontWeight: "600",
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputContainer: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#374151",
  },
  inputWrapper: {
    position: "relative",
    justifyContent: "center",
  },
  inputField: {
    backgroundColor: "#F1F3FB",
    borderRadius: 12,
    paddingVertical: 13,
    fontSize: 14,
    color: "#0D0F1C",
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputIconLeft: {
    position: "absolute",
    left: 14,
    zIndex: 1,
  },
  inputIconRight: {
    position: "absolute",
    right: 14,
    zIndex: 1,
  },
  badgeBase: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerBackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F3FB",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0D0F1C",
  },
  headerRight: {
    width: 36,
    alignItems: "center",
  },
  avatarBase: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
