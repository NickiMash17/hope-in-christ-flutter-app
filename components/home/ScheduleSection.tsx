import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/useTheme";
import { fontFamily } from "@/lib/fonts";

type ScheduleItem = { time: string; title: string };
type ScheduleDay = { day: string; items: ScheduleItem[] };

type Props = {
  schedule: ScheduleDay;
  onViewAll: () => void;
};

export function ScheduleSection({ schedule, onViewAll }: Props) {
  const { isDark, colors } = useTheme();
  const cardColors: [string, string] = isDark ? ["#1a0f2e", "#0d1a3a"] : [colors.card, colors.surface];

  return (
    <LinearGradient
      colors={cardColors}
      style={[styles.scheduleCard, { borderColor: isDark ? "rgba(255,255,255,0.06)" : colors.border }]}
    >
      <View style={styles.scheduleHeader}>
        <View style={styles.scheduleDayRow}>
          <LinearGradient colors={["#5B2C8E", "#2471A3"]} style={styles.scheduleDayBadge}>
            <Ionicons name="today" size={13} color="#fff" />
            <Text style={styles.scheduleDayText}>{schedule.day}</Text>
          </LinearGradient>
        </View>
        <Pressable onPress={onViewAll} style={styles.scheduleViewAll}>
          <Text style={styles.moreText}>View all</Text>
          <Ionicons name="chevron-forward" size={12} color="#5B2C8E" />
        </Pressable>
      </View>
      <View style={styles.scheduleItems}>
        {schedule.items.slice(0, 3).map((item, idx) => (
          <View
            key={idx}
            style={[
              styles.scheduleItem,
              idx > 0 && {
                borderTopWidth: 0.5,
                borderTopColor: isDark ? "rgba(255,255,255,0.06)" : colors.border,
              },
            ]}
          >
            <View style={styles.scheduleTimePill}>
              <Text style={[styles.scheduleTimeText, { color: colors.textSecondary }]}>
                {item.time}
              </Text>
            </View>
            <View style={styles.scheduleTimeDot} />
            <Text style={[styles.scheduleItemTitle, { color: colors.text }]}>{item.title}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scheduleCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#5B2C8E",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 7,
    borderWidth: 1,
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingBottom: 12,
  },
  scheduleDayRow: { flexDirection: "row", alignItems: "center" },
  scheduleDayBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16,
  },
  scheduleDayText: { fontSize: 12, fontFamily: fontFamily.bold, color: "#fff" },
  scheduleViewAll: { flexDirection: "row", alignItems: "center", gap: 2 },
  moreText: { color: "#5B2C8E", fontSize: 12, fontFamily: fontFamily.semiBold },
  scheduleItems: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  scheduleTimePill: {
    backgroundColor: "rgba(91,44,142,0.35)",
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
    minWidth: 96,
  },
  scheduleTimeText: {
    fontSize: 11,
    fontFamily: fontFamily.semiBold,
  },
  scheduleTimeDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: "#5B2C8E",
  },
  scheduleItemTitle: {
    flex: 1,
    fontSize: 13,
    fontFamily: fontFamily.medium,
  },
});
