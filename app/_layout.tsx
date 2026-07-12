import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
import React, { useEffect, useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import * as Sentry from "@sentry/react-native";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AudioProvider, useAudioPlayer } from "@/contexts/AudioContext";
import { MiniPlayer } from "@/components/MiniPlayer";
import { queryClient } from "@/lib/query-client";
import { useFonts } from "expo-font";
import { fonts } from "@/lib/fonts";
import { StatusBar } from "expo-status-bar";
import { SplashScreen as CustomSplashScreen } from "@/components/SplashScreen";

// Sentry's native module is only present in EAS builds, not in Expo Go.
const IS_EXPO_GO = Constants.appOwnership === "expo";

if (!IS_EXPO_GO) {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    enabled: !!process.env.EXPO_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: process.env.NODE_ENV ?? "production",
  });
}

// Persist the query cache to AsyncStorage so data is available on cold starts offline.
const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "HICFAN_QUERY_CACHE",
  throttleTime: 1000,
});

SplashScreen.preventAutoHideAsync();

function FloatingMiniPlayer() {
  const { currentTrack, isPlaying, play, pause, stop } = useAudioPlayer();
  if (!currentTrack) return null;
  return (
    <MiniPlayer
      title={currentTrack.title}
      speaker={currentTrack.speaker}
      isPlaying={isPlaying}
      onPlayPause={() => {
        if (isPlaying) {
          pause();
        } else {
          if (Platform.OS !== "web") Linking.openURL(currentTrack.url);
          play(currentTrack);
        }
      }}
      onClose={stop}
    />
  );
}

function RootLayoutNav() {
  return (
    <View style={styles.root}>
      <Stack screenOptions={{ headerBackTitle: "Back" }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="sermon/[id]"        options={{ headerShown: false }} />
        <Stack.Screen name="event/[id]"         options={{ headerShown: false }} />
        <Stack.Screen name="register/[id]"      options={{ headerShown: false }} />
        <Stack.Screen name="chat/[channel]"     options={{ headerShown: false }} />
        <Stack.Screen name="about"              options={{ headerShown: false }} />
        <Stack.Screen name="schedule"           options={{ headerShown: false }} />
        <Stack.Screen name="eft-details"        options={{ headerShown: false }} />
        <Stack.Screen name="donation-success"   options={{ headerShown: false }} />
        <Stack.Screen name="ministry-connect"   options={{ headerShown: false }} />
        <Stack.Screen name="live-stream"        options={{ headerShown: false }} />
        <Stack.Screen name="podcasts"           options={{ headerShown: false }} />
      </Stack>
      <FloatingMiniPlayer />
    </View>
  );
}

function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fonts);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{ persister: asyncStoragePersister, maxAge: 24 * 60 * 60 * 1000 }}
        >
          <AudioProvider>
            <GestureHandlerRootView style={styles.fill}>
              <KeyboardProvider>
                <StatusBar style="auto" />
                {!fontsLoaded && !fontError ? null : showSplash ? (
                  <CustomSplashScreen onFinish={() => setShowSplash(false)} />
                ) : (
                  <RootLayoutNav />
                )}
              </KeyboardProvider>
            </GestureHandlerRootView>
          </AudioProvider>
        </PersistQueryClientProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default IS_EXPO_GO ? RootLayout : Sentry.wrap(RootLayout);

const styles = StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1 },
});
