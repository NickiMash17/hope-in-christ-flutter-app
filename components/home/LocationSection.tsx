import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/useTheme";
import { fontFamily } from "@/lib/fonts";
import Colors from "@/constants/colors";
import { MINISTRY_INFO } from "@/lib/ministry-data";

type Props = {
  onPress: () => void;
};

export function LocationSection({ onPress }: Props) {
  const { isDark, colors } = useTheme();
  const cardColors: [string, string] = isDark ? ["#1a0f2e", "#0d1a3a"] : [colors.card, colors.surface];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.88 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <LinearGradient
        colors={cardColors}
        style={[
          styles.locationCard,
          { borderColor: isDark ? "rgba(255,255,255,0.07)" : colors.border },
        ]}
      >
        <LinearGradient
          colors={["#2471A3", "#5B2C8E"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.locationTopBar}
        />
        <View style={styles.locationHeader}>
          <LinearGradient colors={[Colors.accentBlue, Colors.primary]} style={styles.locationIconWrap}>
            <Ionicons name="location" size={20} color="#fff" />
          </LinearGradient>
          <View style={styles.locationTextContainer}>
            <Text style={[styles.locationTitle, { color: colors.text }]}>Our Location</Text>
            <Text style={[styles.locationAddress, { color: colors.textSecondary }]}>
              {MINISTRY_INFO.address}
            </Text>
          </View>
          <View style={[styles.locationArrow, { backgroundColor: isDark ? "rgba(255,255,255,0.12)" : colors.border }]}>
            <Ionicons name="navigate" size={16} color={isDark ? "#fff" : colors.text} />
          </View>
        </View>
        <View style={styles.locationFooter}>
          <Ionicons
            name="map-outline"
            size={13}
            color={isDark ? "rgba(255,255,255,0.4)" : colors.textSecondary}
          />
          <Text style={[styles.locationFooterText, { color: colors.textSecondary }]}>
            Tap to open in Maps
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  locationCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 7,
    borderWidth: 1,
  },
  locationTopBar: { height: 3 },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  locationIconWrap: {
    width: 42, height: 42, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#00897B", shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4, shadowRadius: 6, elevation: 6,
  },
  locationTextContainer: {
    flex: 1,
    gap: 3,
  },
  locationTitle: {
    fontSize: 15,
    fontFamily: fontFamily.bold,
  },
  locationAddress: {
    fontSize: 12,
    fontFamily: fontFamily.regular,
    lineHeight: 17,
  },
  locationArrow: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: "center", justifyContent: "center",
  },
  locationFooter: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 18, paddingBottom: 14,
  },
  locationFooterText: {
    fontSize: 11, fontFamily: fontFamily.regular,
  },
});
