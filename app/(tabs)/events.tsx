import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { fontFamily } from "@/lib/fonts";
import { useTheme } from "@/lib/useTheme";
import { useEvents } from "@/lib/db";
import type { Event } from "@/lib/supabase";
import { useResponsiveLayout } from "@/lib/layout";
import { EventCountdown } from "@/components/EventCountdown";
import { SkeletonLoader } from "@/components/SkeletonLoader";

const categoryImages: Record<string, any> = {
  Service:     require("@/assets/new/sunday-service-poster.jpeg"),
  Youth:       require("@/assets/new/church youth.jpeg"),
  Conference:  require("@/assets/new/ordination of ministers.jpeg"),
  Fellowship:  require("@/assets/new/worship team.jpeg"),
};

const categoryColors: Record<string, string> = {
  Conference: Colors.primary,
  Youth: Colors.accentBlue,
  Fellowship: Colors.accent,
  Service: Colors.gold,
};

// ─── Featured "Next Event" card (first / closest event) ──────────────────────
function FeaturedEventCard({
  event,
  isDark,
  colors,
}: {
  event: Event;
  isDark: boolean;
  colors: typeof Colors.light;
}) {
  const dateObj = new Date(event.date);
  const day = dateObj.getDate();
  const month = dateObj
    .toLocaleDateString("en-ZA", { month: "short" })
    .toUpperCase();
  const weekday = dateObj.toLocaleDateString("en-ZA", { weekday: "long" });
  const color = categoryColors[event.category] || Colors.primary;

  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web")
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push({ pathname: "/event/[id]", params: { id: event.id } });
      }}
      style={({ pressed }) => [
        styles.featuredCard,
        { transform: [{ scale: pressed ? 0.985 : 1 }] },
      ]}
      accessibilityLabel={`Open event: ${event.title}. Tap to view details and register.`}
      accessibilityRole="button"
    >
      <Image
        source={event.image_url ? { uri: event.image_url } : categoryImages[event.category] ?? categoryImages.Service}
        style={styles.featuredImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(0,0,0,0.08)", "rgba(0,0,0,0.88)"]}
        style={styles.featuredOverlay}
      >
        {/* Top row */}
        <View style={styles.featuredTopRow}>
          <View style={styles.nextEventBadge}>
            <View style={styles.nextEventDot} />
            <Text style={styles.nextEventText}>NEXT EVENT</Text>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: color }]}>
            <Text style={styles.categoryText}>{event.category}</Text>
          </View>
        </View>

        {/* Countdown row */}
        <View style={styles.countdownRow}>
          <Ionicons name="timer-outline" size={13} color="rgba(255,255,255,0.6)" />
          <Text style={styles.countdownLabel}>Starts in</Text>
          <EventCountdown date={event.date} time={event.time} color="#fff" />
        </View>

        {/* Bottom content */}
        <View style={styles.featuredBottom}>
          {/* Date pill */}
          <View
            style={[styles.featuredDatePill, { backgroundColor: color + "DD" }]}
          >
            <Text style={styles.featuredDateDay}>{day}</Text>
            <Text style={styles.featuredDateMonth}>{month}</Text>
          </View>

          <View style={styles.featuredInfo}>
            <Text style={styles.featuredTitle} numberOfLines={2}>
              {event.title}
            </Text>
            <Text style={styles.featuredWeekday}>{weekday}</Text>

            <View style={styles.featuredMetaRow}>
              <View style={styles.featuredMetaItem}>
                <Ionicons
                  name="time-outline"
                  size={13}
                  color="rgba(255,255,255,0.75)"
                />
                <Text style={styles.featuredMetaText}>{event.time}</Text>
              </View>
              <View style={styles.featuredMetaDot} />
              <View style={styles.featuredMetaItem}>
                <Ionicons
                  name="location-outline"
                  size={13}
                  color="rgba(255,255,255,0.75)"
                />
                <Text style={styles.featuredMetaText} numberOfLines={1}>
                  {event.location.split(",")[0]}
                </Text>
              </View>
            </View>

            {/* Register pill */}
            <LinearGradient
              colors={[Colors.primary, Colors.accentBlue]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.featuredRegisterPill}
            >
              <Text style={styles.featuredRegisterText}>Tap to Register</Text>
              <Ionicons name="arrow-forward" size={13} color="#fff" />
            </LinearGradient>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

// ─── Regular event card ───────────────────────────────────────────────────────
function EventCard({
  event,
  isDark,
  colors,
}: {
  event: Event;
  isDark: boolean;
  colors: typeof Colors.light;
}) {
  const dateObj = new Date(event.date);
  const day = dateObj.getDate();
  const month = dateObj
    .toLocaleDateString("en-ZA", { month: "short" })
    .toUpperCase();
  const color = categoryColors[event.category] || Colors.primary;

  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web")
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push({ pathname: "/event/[id]", params: { id: event.id } });
      }}
      style={({ pressed }) => [
        styles.eventCard,
        { transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
      accessibilityLabel={`Open event: ${event.title} on ${event.date} at ${event.time}`}
      accessibilityRole="button"
    >
      <Image
        source={event.image_url ? { uri: event.image_url } : categoryImages[event.category] ?? categoryImages.Service}
        style={styles.eventImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.86)"]}
        style={styles.eventOverlay}
      >
        {/* Date pill — top right */}
        <View style={[styles.datePill, { backgroundColor: color + "DD" }]}>
          <Text style={styles.dateDay}>{day}</Text>
          <Text style={styles.dateMonth}>{month}</Text>
        </View>

        {/* Bottom */}
        <View style={styles.eventBottom}>
          <View style={[styles.categoryBadge, { backgroundColor: color }]}>
            <Text style={styles.categoryText}>{event.category}</Text>
          </View>
          <Text style={styles.eventTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons
              name="time-outline"
              size={12}
              color="rgba(255,255,255,0.7)"
            />
            <Text style={styles.metaText}>{event.time}</Text>
            <Ionicons
              name="location-outline"
              size={12}
              color="rgba(255,255,255,0.7)"
              style={{ marginLeft: 8 }}
            />
            <Text style={styles.metaText} numberOfLines={1}>
              {event.location.split(",")[0]}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function EventsScreen() {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const layout = useResponsiveLayout();
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const { data: events = [], isLoading, error, refetch } = useEvents();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Events come pre-sorted ascending from Supabase; split featured + rest
  const [featuredEvent, ...remainingEvents] = events;

  const ListHeader = (
    <View style={{ paddingHorizontal: layout.horizontalPadding }}>
      {/* ── Page header ── */}
      <View
        style={[
          styles.header,
          {
            paddingTop: (Platform.OS === "web" ? webTopInset : insets.top) + 8,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>Events</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          Upcoming conferences and gatherings
        </Text>
        <View style={styles.headerMetaRow}>
          <View style={styles.headerMetaBadge}>
            <Ionicons name="sparkles" size={13} color={Colors.gold} />
            <Text style={[styles.headerMetaText, { color: colors.text }]}>
              Curated Experiences
            </Text>
          </View>
        </View>
      </View>

      {/* ── Featured next event ── */}
      {featuredEvent && (
        <View style={styles.featuredSection}>
          <View style={styles.sectionHeaderRow}>
            <View
              style={[
                styles.sectionAccent,
                { backgroundColor: Colors.primary },
              ]}
            />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Next Event
            </Text>
          </View>
          <FeaturedEventCard
            event={featuredEvent}
            isDark={isDark}
            colors={colors}
          />
        </View>
      )}

      {/* ── Upcoming events label ── */}
      {remainingEvents.length > 0 && (
        <View style={styles.upcomingHeader}>
          <View style={styles.sectionHeaderRow}>
            <View
              style={[
                styles.sectionAccent,
                { backgroundColor: Colors.accentBlue },
              ]}
            />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              More Events
            </Text>
            <View style={styles.countBadge}>
              <Text style={[styles.countText, { color: Colors.accentBlue }]}>
                {remainingEvents.length}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["rgba(74,35,90,0.14)", "rgba(36,113,163,0.08)", "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.atmosphere}
      />
      <View style={styles.orbPrimary} />
      <View style={styles.orbSecondary} />

      <View style={[layout.maxWidthStyle, { flex: 1, width: "100%" }]}>
        {isLoading ? (
          <View style={[styles.skeletonPad, { paddingHorizontal: layout.horizontalPadding }]}>
            <SkeletonLoader height={28} width="45%" style={{ marginBottom: 20, marginTop: 16 }} />
            <SkeletonLoader height={280} borderRadius={24} style={{ marginBottom: 24 }} />
            <SkeletonLoader height={24} width="35%" style={{ marginBottom: 16 }} />
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={140} borderRadius={18} style={{ marginBottom: 12 }} />
            ))}
          </View>
        ) : !!error ? (
          <View style={styles.errorState}>
            <View style={[styles.errorIconWrap, { backgroundColor: Colors.primary + "10" }]}>
              <Ionicons name="cloud-offline-outline" size={34} color={Colors.primary} />
            </View>
            <Text style={[styles.errorTitle, { color: colors.text }]}>Could not load events</Text>
            <Text style={[styles.errorSub, { color: colors.textSecondary }]}>
              Check your connection and try again
            </Text>
            <Pressable
              onPress={() => refetch()}
              style={({ pressed }) => [styles.retryBtn, { opacity: pressed ? 0.8 : 1 }]}
              accessibilityLabel="Retry loading events"
              accessibilityRole="button"
            >
              <LinearGradient
                colors={[Colors.primary, Colors.accentBlue]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.retryGradient}
              >
                <Ionicons name="refresh" size={16} color="#fff" />
                <Text style={styles.retryText}>Try Again</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={remainingEvents}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <EventCard event={item} isDark={isDark} colors={colors} />
            )}
            ListHeaderComponent={ListHeader}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: 100, paddingHorizontal: layout.horizontalPadding },
            ]}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={Platform.OS === 'android'}
            maxToRenderPerBatch={6}
            initialNumToRender={4}
            windowSize={8}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={Colors.primary}
                colors={[Colors.primary]}
              />
            }
            ListEmptyComponent={
              !featuredEvent ? (
                <View style={styles.emptyState}>
                  <Ionicons
                    name="calendar-outline"
                    size={48}
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[styles.emptyText, { color: colors.textSecondary }]}
                  >
                    No upcoming events
                  </Text>
                </View>
              ) : null
            }
          />
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  skeletonPad: { flex: 1 },
  errorState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
    paddingHorizontal: 32,
  },
  errorIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorTitle: { fontSize: 18, fontFamily: fontFamily.bold, textAlign: "center" },
  errorSub: { fontSize: 13, fontFamily: fontFamily.regular, textAlign: "center" },
  retryBtn: { borderRadius: 12, overflow: "hidden", marginTop: 4 },
  retryGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  retryText: { color: "#fff", fontSize: 15, fontFamily: fontFamily.bold },

  atmosphere: { ...StyleSheet.absoluteFillObject },

  orbPrimary: {
    position: "absolute",
    top: -120,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(106,71,205,0.14)",
  },
  orbSecondary: {
    position: "absolute",
    bottom: 140,
    left: -70,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(70,130,180,0.12)",
  },

  // ── Page header ──
  header: {
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: fontFamily.extraBold,
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 13,
    fontFamily: fontFamily.regular,
  },
  headerMetaRow: {
    flexDirection: "row",
    marginTop: 12,
  },
  headerMetaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.34)",
    backgroundColor: "rgba(212,160,23,0.1)",
  },
  headerMetaText: {
    fontSize: 11,
    fontFamily: fontFamily.semiBold,
    letterSpacing: 0.2,
  },

  // ── Section headers ──
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionAccent: {
    width: 4,
    height: 22,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: fontFamily.extraBold,
    flex: 1,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: Colors.accentBlue + "18",
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  countdownLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontFamily: fontFamily.regular,
  },
  countText: {
    fontSize: 12,
    fontFamily: fontFamily.bold,
  },

  // ── Featured card ──
  featuredSection: {
    gap: 12,
    marginBottom: 8,
  },
  featuredCard: {
    height: 280,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#241063",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.34,
    shadowRadius: 24,
    elevation: 14,
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    padding: 18,
    paddingTop: 16,
  },
  featuredTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  nextEventBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  nextEventDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.gold,
  },
  nextEventText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: fontFamily.bold,
    letterSpacing: 1,
  },
  featuredBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 14,
  },
  featuredDatePill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: "center",
    minWidth: 54,
  },
  featuredDateDay: {
    fontSize: 26,
    fontFamily: fontFamily.extraBold,
    color: "#fff",
    lineHeight: 30,
  },
  featuredDateMonth: {
    fontSize: 10,
    fontFamily: fontFamily.bold,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 1,
  },
  featuredInfo: {
    flex: 1,
    gap: 5,
  },
  featuredTitle: {
    fontSize: 20,
    fontFamily: fontFamily.extraBold,
    color: "#fff",
    lineHeight: 26,
  },
  featuredWeekday: {
    fontSize: 12,
    fontFamily: fontFamily.medium,
    color: "rgba(255,255,255,0.7)",
  },
  featuredMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  featuredMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredMetaText: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    fontFamily: fontFamily.regular,
  },
  featuredMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  featuredRegisterPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginTop: 4,
  },
  featuredRegisterText: {
    fontSize: 12,
    fontFamily: fontFamily.bold,
    color: "#fff",
  },

  // ── Upcoming label ──
  upcomingHeader: {
    marginTop: 22,
    marginBottom: 12,
  },

  // ── Regular event card ──
  list: {
    paddingTop: 0,
    gap: 12,
  },
  eventCard: {
    height: 195,
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    shadowColor: "#241063",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 8,
  },
  eventImage: {
    width: "100%",
    height: "100%",
  },
  eventOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 14,
    justifyContent: "space-between",
  },
  datePill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: "flex-end",
    alignItems: "center",
  },
  dateDay: {
    fontSize: 18,
    fontFamily: fontFamily.extraBold,
    color: "#fff",
    lineHeight: 22,
  },
  dateMonth: {
    fontSize: 9,
    fontFamily: fontFamily.bold,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 1,
  },
  eventBottom: {
    gap: 5,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  categoryText: {
    fontSize: 10,
    fontFamily: fontFamily.bold,
    color: "#fff",
  },
  eventTitle: {
    fontSize: 17,
    fontFamily: fontFamily.bold,
    color: "#fff",
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontFamily: fontFamily.regular,
    color: "rgba(255,255,255,0.72)",
  },

  // ── Empty state ──
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: fontFamily.medium,
  },
});
