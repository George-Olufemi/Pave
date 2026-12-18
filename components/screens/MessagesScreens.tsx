import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Send, Users } from "lucide-react-native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MOCK_MESSAGES, MOCK_CHAT, ChatMessage } from "@/constants/pave-data";
import { PaveHeader, PaveAvatar, PaveBadge } from "@/components/PaveUI";
import { usePaveRouter } from "@/hooks/usePaveRouter";
import { messagesApi } from "@/api";

// ─── Messages List Screen ────────────────────────────────────────────────────
export function MessagesScreen() {
  const [search, setSearch] = useState("");
  const pNav = usePaveRouter();

  const { data: convData } = useQuery({
    queryKey: ["conversations"],
    queryFn: messagesApi.getConversations,
  });

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.messagesHeader}>
          <Text style={styles.headerTitle}>Messages</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search chats & thrift groups..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.contentPadding}>
          <View style={{ gap: 4 }}>
            {MOCK_MESSAGES.map((msg) => (
              <TouchableOpacity
                key={msg.id}
                activeOpacity={0.8}
                onPress={() => (msg.isGroup ? pNav.toGroupChat() : pNav.toChat())}
                style={styles.chatRow}
              >
                <View style={{ position: "relative" }}>
                  <PaveAvatar
                    name={msg.name}
                    size={48}
                    color={msg.isGroup ? "#3730A3" : "#059669"}
                  />
                  {msg.online && <View style={styles.onlineBadge} />}
                </View>

                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={styles.chatName}>{msg.name}</Text>
                    <Text style={styles.chatTime}>{msg.time}</Text>
                  </View>
                  <Text style={styles.lastMsg} numberOfLines={1}>
                    {msg.lastMsg}
                  </Text>
                </View>

                {msg.unread > 0 && (
                  <View style={styles.unreadPill}>
                    <Text style={styles.unreadCount}>{msg.unread}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── 1-on-1 Chat Screen ──────────────────────────────────────────────────────
export function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHAT);
  const [text, setText] = useState("");
  const pNav = usePaveRouter();

  const { data: chatData } = useQuery({
    queryKey: ["chatMessages", "1"],
    queryFn: () => messagesApi.getMessages("1"),
  });

  const sendMutation = useMutation({
    mutationFn: (payload: any) => messagesApi.sendMessage(payload),
  });

  const sendMessage = () => {
    if (!text.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      from: "me",
      text,
      time: "Just now",
    };
    setMessages([...messages, newMsg]);
    sendMutation.mutate({ conversationId: "1", text });
    setText("");
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader
        title="Chinwe Okonkwo"
        onBack={() => pNav.goBack()}
        right={<PaveAvatar name="Chinwe Okonkwo" size={32} color="#3730A3" />}
      />

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {messages.map((m) => {
          const isMe = m.from === "me";
          return (
            <View
              key={m.id}
              style={[
                styles.bubbleWrapper,
                isMe ? { alignSelf: "flex-end" } : { alignSelf: "flex-start" },
              ]}
            >
              <View
                style={[
                  styles.msgBubble,
                  isMe ? styles.msgBubbleMe : styles.msgBubbleThem,
                ]}
              >
                <Text style={[styles.msgText, isMe ? { color: "#FFFFFF" } : { color: "#0D0F1C" }]}>
                  {m.text}
                </Text>
              </View>
              <Text style={styles.msgTime}>{m.time}</Text>
            </View>
          );
        })}
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputBarRow}>
        <TextInput
          style={styles.chatTextInput}
          placeholder="Type a message..."
          placeholderTextColor="#9CA3AF"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendCircle}>
          <Send size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Group Chat Screen ───────────────────────────────────────────────────────
export function GroupChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "1", from: "them", text: "Welcome to PAVE Community Thrift group! 🎉", time: "09:00 AM" },
    { id: "2", from: "them", text: "Admin: Next contribution due date is Friday, June 20.", time: "10:15 AM" },
    { id: "3", from: "me", text: "Got it! Deposit sent to wallet.", time: "10:30 AM" },
  ]);
  const [text, setText] = useState("");
  const pNav = usePaveRouter();

  const sendGroupMutation = useMutation({
    mutationFn: (payload: any) => messagesApi.sendGroupMessage(payload),
  });

  const sendMsg = () => {
    if (!text.trim()) return;
    setMessages([...messages, { id: Date.now().toString(), from: "me", text, time: "Just now" }]);
    sendGroupMutation.mutate({ groupId: "group_1", text });
    setText("");
  };

  return (
    <SafeAreaView style={styles.subContainer} edges={["top", "left", "right"]}>
      <PaveHeader
        title="PAVE Community Thrift"
        onBack={() => pNav.goBack()}
        right={<PaveBadge color="indigo">24 Members</PaveBadge>}
      />

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={styles.adminBanner}>
          <Users size={18} color="#3730A3" />
          <Text style={styles.adminBannerText}>
            Admin: Chibuike Okonkwo • Target ₦1,000,000
          </Text>
        </View>

        {messages.map((m) => {
          const isMe = m.from === "me";
          return (
            <View
              key={m.id}
              style={[
                styles.bubbleWrapper,
                isMe ? { alignSelf: "flex-end" } : { alignSelf: "flex-start" },
              ]}
            >
              <View
                style={[
                  styles.msgBubble,
                  isMe ? styles.msgBubbleMe : styles.msgBubbleThem,
                ]}
              >
                <Text style={[styles.msgText, isMe ? { color: "#FFFFFF" } : { color: "#0D0F1C" }]}>
                  {m.text}
                </Text>
              </View>
              <Text style={styles.msgTime}>{m.time}</Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputBarRow}>
        <TextInput
          style={styles.chatTextInput}
          placeholder="Message group..."
          placeholderTextColor="#9CA3AF"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={sendMsg} style={styles.sendCircle}>
          <Send size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  subContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  messagesHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0D0F1C",
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: "#F1F3FB",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0D0F1C",
  },
  contentPadding: {
    paddingHorizontal: 20,
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  onlineBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#059669",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  chatName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0D0F1C",
  },
  chatTime: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  lastMsg: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  unreadPill: {
    backgroundColor: "#3730A3",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  unreadCount: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  bubbleWrapper: {
    maxWidth: "80%",
  },
  msgBubble: {
    borderRadius: 16,
    padding: 12,
  },
  msgBubbleMe: {
    backgroundColor: "#3730A3",
    borderBottomRightRadius: 4,
  },
  msgBubbleThem: {
    backgroundColor: "#F1F3FB",
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 18,
  },
  msgTime: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  inputBarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: "#F1F3FB",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0D0F1C",
  },
  sendCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#3730A3",
    alignItems: "center",
    justifyContent: "center",
  },
  adminBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  adminBannerText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3730A3",
  },
});
