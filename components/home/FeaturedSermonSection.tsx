import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { GlassCard } from "@/components/GlassCard";
import { fontFamily } from "@/lib/fonts";
import type { Sermon } from "@/lib/supabase";

type Props = {
  sermon: Sermon | undefined;
  onPress: () => void;
};

export function FeaturedSermonSection({ sermon, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <GlassCard style={styles.sermonCard}>
        <Image
          source={
            sermon?.thumbnail_url
              ? { uri: sermon.thumbnail_url }
              : require("@/assets/new/pastor teaching congregants.jpeg")
          }
          style={styles.sermonImage}
          contentFit="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.92)"]}
          style={styles.sermonOverlay}
        >
          <View style={styles.sermonPlayBtn} pointerEvents="none">
            <LinearGradient
              colors={["rgba(91,44,142,0.9)", "rgba(36,113,163,0.9)"]}
              style={styles.sermonPlayGradient}
            >
              <Ionicons name="play" size={22} color="#fff" />
            </LinearGradient>
          </View>
          <View style={styles.sermonBadge}>
            <Ionicons name="mic" size={13} color="#fff" />
            <Text style={styles.sermonBadgeText}>Latest Sermon</Text>
          </View>
          <Text style={styles.sermonTitle}>
            {sermon?.title ?? "Powerful Teaching from the Word"}
          </Text>
          <View style={styles.sermonSpeakerRow}>
            <Ionicons name="person-circle-outline" size={15} color="rgba(255,255,255,0.7)" />
            <Text style={styles.sermonSpeaker}>
              {sermon?.speaker ?? "Senior Pastor"}
            </Text>
          </View>
        </LinearGradient>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sermonCard: {
    height: 220,
    borderRadius: 20,
    overflow: "hidden",
  },
  sermonImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  sermonOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 18,
    gap: 6,
  },
  sermonPlayBtn: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  sermonPlayGradient: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
  sermonBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,44,142,0.9)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    alignSelf: "flex-start",
    gap: 5,
  },
  sermonBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: fontFamily.semiBold,
  },
  sermonTitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: fontFamily.bold,
  },
  sermonSpeakerRow: {
    flexDirection: "row", alignItems: "center", gap: 5,
  },
  sermonSpeaker: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 13,
    fontFamily: fontFamily.medium,
  },
});
