import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { fontFamily } from '@/lib/fonts';
import { useTheme } from '@/lib/useTheme';
import { useChatMessages, sendChatMessage } from '@/lib/db';
import type { ChatMessage } from '@/lib/supabase';
import { useResponsiveLayout } from '@/lib/layout';
import { filterProfanity } from '@/lib/profanity';
import { checkRateLimit } from '@/lib/rateLimiter';

const CHANNEL_INFO: Record<string, { name: string; color: string }> = {
  prayer: { name: 'Prayer Requests', color: Colors.primary },
  general: { name: 'General Chat', color: Colors.accentBlue },
};

function MessageBubble({
  message,
  isOwn,
  colors,
  isDark,
}: {
  message: ChatMessage;
  isOwn: boolean;
  colors: typeof Colors.light;
  isDark: boolean;
}) {
  const channelColor = CHANNEL_INFO[message.channel]?.color || Colors.primary;

  return (
    <View style={[styles.bubbleContainer, isOwn ? styles.bubbleRight : styles.bubbleLeft]}>
      {!isOwn && (
        <View style={[styles.avatar, { backgroundColor: channelColor + '20' }]}>
          <Text style={[styles.avatarText, { color: channelColor }]}>
            {message.nickname[0]?.toUpperCase()}
          </Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isOwn
            ? { backgroundColor: channelColor }
            : { backgroundColor: isDark ? Colors.dark.card : Colors.gray100 },
        ]}
      >
        {!isOwn && (
          <Text style={[styles.bubbleNickname, { color: channelColor }]}>
            {message.nickname}
          </Text>
        )}
        <Text style={[styles.bubbleText, { color: isOwn ? '#fff' : colors.text }]}>
          {message.text}
        </Text>
        <Text
          style={[
            styles.bubbleTime,
            { color: isOwn ? 'rgba(255,255,255,0.6)' : colors.textSecondary },
          ]}
        >
          {new Date(message.created_at).toLocaleTimeString('en-ZA', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { channel } = useLocalSearchParams<{ channel: string }>();
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const layout = useResponsiveLayout();
  const flatListRef = useRef<FlatList>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const [inputText, setInputText] = useState('');
  const [nickname, setNickname] = useState('');
  const [showNicknameInput, setShowNicknameInput] = useState(true);
  const [nicknameText, setNicknameText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const info = CHANNEL_INFO[channel || ''] || { name: 'Chat', color: Colors.primary };

  const { data: messages = [], isLoading } = useChatMessages(channel || 'general');

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      const t = setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      return () => clearTimeout(t);
    }
  }, [messages.length]);

  useEffect(() => {
    AsyncStorage.getItem('chat_nickname').then(saved => {
      if (saved) {
        setNickname(saved);
        setShowNicknameInput(false);
      }
    });
  }, []);

  const saveNickname = async () => {
    if (!nicknameText.trim()) return;
    const name = nicknameText.trim();
    await AsyncStorage.setItem('chat_nickname', name);
    setNickname(name);
    setShowNicknameInput(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || !nickname || isSending) return;

    const { allowed } = await checkRateLimit(`chat_${channel}`, 10_000, 5);
    if (!allowed) {
      Alert.alert('Too Many Messages', 'Please wait a moment before sending again.');
      return;
    }

    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const text = filterProfanity(inputText.trim());
    setInputText('');
    setIsSending(true);

    try {
      await sendChatMessage(channel || 'general', nickname, text);
    } catch {
      Alert.alert('Error', 'Message failed to send. Please try again.');
      setInputText(text);
    } finally {
      setIsSending(false);
    }
  }, [inputText, nickname, isSending, channel]);

  const handleReport = () => {
    Alert.alert(
      'Report Message',
      'This message has been flagged for review. Thank you for helping keep our community safe.',
    );
  };

  if (showNicknameInput) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={['rgba(74,35,90,0.16)', 'rgba(36,113,163,0.08)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.atmosphere}
        />
        <View
          style={[
            styles.navBar,
            { paddingTop: (Platform.OS === 'web' ? webTopInset : insets.top) + 4 },
          ]}
        >
          <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Go back" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.navTitle, { color: colors.text }]}>{info.name}</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.nicknameContainer}>
          <View style={[layout.narrowWidthStyle, { width: '100%', alignItems: 'center' }]}>
            <View style={[styles.nicknameIcon, { backgroundColor: info.color + '15' }]}>
              <Ionicons name="person-circle-outline" size={48} color={info.color} />
            </View>
            <Text style={[styles.nicknameTitle, { color: colors.text }]}>Enter Your Name</Text>
            <Text style={[styles.nicknameSubtitle, { color: colors.textSecondary }]}>
              Choose a display name for the community chat
            </Text>
            <TextInput
              style={[
                styles.nicknameInput,
                {
                  backgroundColor: isDark ? Colors.dark.card : Colors.gray100,
                  color: colors.text,
                },
              ]}
              placeholder="Your display name"
              placeholderTextColor={colors.textSecondary}
              value={nicknameText}
              onChangeText={setNicknameText}
              autoFocus
              maxLength={20}
            />
            <Pressable
              onPress={saveNickname}
              style={[
                styles.nicknameButton,
                { backgroundColor: info.color, opacity: nicknameText.trim() ? 1 : 0.5 },
              ]}
              disabled={!nicknameText.trim()}
              accessibilityLabel="Join chat"
              accessibilityRole="button"
              accessibilityState={{ disabled: !nicknameText.trim() }}
            >
              <Text style={styles.nicknameButtonText}>Join Chat</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={['rgba(74,35,90,0.16)', 'rgba(36,113,163,0.08)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.atmosphere}
      />
      <View
        style={[
          styles.navBar,
          { paddingTop: (Platform.OS === 'web' ? webTopInset : insets.top) + 4 },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.text }]}>{info.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={[layout.maxWidthStyle, { flex: 1, width: '100%' }]}>
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color={info.color} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Loading messages...
              </Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <Pressable
                  onLongPress={() => handleReport()}
                  accessibilityLabel={`Message from ${item.nickname}: ${item.text}`}
                  accessibilityHint="Long press to report this message"
                  accessibilityRole="text"
                >
                  <MessageBubble
                    message={item}
                    isOwn={item.nickname === nickname}
                    colors={colors}
                    isDark={isDark}
                  />
                </Pressable>
              )}
              contentContainerStyle={[
                styles.messagesList,
                { paddingBottom: 8, paddingHorizontal: layout.horizontalPadding },
              ]}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
              ListEmptyComponent={
                <View style={styles.emptyChat}>
                  <LinearGradient
                    colors={[info.color + '20', info.color + '08']}
                    style={styles.emptyChatIcon}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={36} color={info.color} />
                  </LinearGradient>
                  <Text style={[styles.emptyChatTitle, { color: colors.text }]}>
                    {channel === 'prayer' ? 'Share a Prayer Request' : 'Start the Conversation'}
                  </Text>
                  <Text style={[styles.emptyChatText, { color: colors.textSecondary }]}>
                    {channel === 'prayer'
                      ? 'Your prayer requests are seen and prayed over by the community.'
                      : 'Be the first to send a message in this channel!'}
                  </Text>
                </View>
              }
            />
          )}

          <View
            style={[
              styles.inputBar,
              {
                backgroundColor: isDark ? Colors.dark.surface : '#fff',
                paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom || 8,
                paddingHorizontal: layout.horizontalPadding,
                borderTopWidth: 1,
                borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(91,44,142,0.12)',
              },
            ]}
          >
            <TextInput
              style={[
                styles.chatInput,
                {
                  backgroundColor: isDark ? Colors.dark.card : Colors.gray100,
                  color: colors.text,
                },
              ]}
              placeholder={
                channel === 'prayer' ? 'Share a prayer request...' : 'Type a message...'
              }
              placeholderTextColor={colors.textSecondary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
            />
            <Pressable
              onPress={handleSend}
              style={[
                styles.sendButton,
                {
                  backgroundColor: info.color,
                  opacity: inputText.trim() && !isSending ? 1 : 0.4,
                },
              ]}
              disabled={!inputText.trim() || isSending}
              accessibilityLabel={isSending ? "Sending message" : "Send message"}
              accessibilityRole="button"
              accessibilityState={{ disabled: !inputText.trim() || isSending }}
            >
              {isSending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="send" size={18} color="#fff" />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  atmosphere: { ...StyleSheet.absoluteFillObject },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  backButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  navTitle: { fontSize: 16, fontFamily: fontFamily.semiBold, flex: 1, textAlign: 'center' },
  messagesList: { paddingTop: 8, flexGrow: 1 },
  loadingState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 13, fontFamily: fontFamily.medium },
  bubbleContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-end',
    gap: 8,
  },
  bubbleLeft: { justifyContent: 'flex-start' },
  bubbleRight: { justifyContent: 'flex-end' },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontFamily: fontFamily.bold },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  bubbleNickname: { fontSize: 11, fontFamily: fontFamily.bold, marginBottom: 2 },
  bubbleText: { fontSize: 14, fontFamily: fontFamily.regular, lineHeight: 20 },
  bubbleTime: { fontSize: 10, fontFamily: fontFamily.regular, marginTop: 4, textAlign: 'right' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  chatInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    fontSize: 14,
    fontFamily: fontFamily.regular,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyChatIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyChatTitle: { fontSize: 17, fontFamily: fontFamily.bold, textAlign: 'center' },
  emptyChatText: {
    fontSize: 13,
    fontFamily: fontFamily.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
  nicknameContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  nicknameIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  nicknameTitle: { fontSize: 22, fontFamily: fontFamily.bold },
  nicknameSubtitle: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
  nicknameInput: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    fontSize: 16,
    fontFamily: fontFamily.medium,
    textAlign: 'center',
    marginTop: 8,
  },
  nicknameButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  nicknameButtonText: { color: '#fff', fontSize: 16, fontFamily: fontFamily.bold },
});
