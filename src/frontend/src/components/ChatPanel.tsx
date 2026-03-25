import { Skeleton } from "@/components/ui/skeleton";
import { Bot, Send, Wifi } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  type FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Message } from "../backend";
import {
  useAllMemory,
  useConversationHistory,
  useSendMessage,
  useStoreMemory,
} from "../hooks/useQueries";
import { relativeTime } from "../utils/time";

const TypingIndicator: FC = () => (
  <div className="flex items-end gap-2 mb-3">
    <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
      <Bot className="w-3.5 h-3.5 text-cyan" />
    </div>
    <div className="bg-secondary border border-border rounded-2xl rounded-bl-sm px-4 py-3">
      <div className="flex gap-1 items-center">
        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-1" />
        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-2" />
        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-3" />
      </div>
    </div>
  </div>
);

const MessageBubble: FC<{ msg: Message; index: number }> = ({ msg, index }) => {
  const isUser = msg.sender === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index < 5 ? index * 0.04 : 0 }}
      className={`flex items-end gap-2 mb-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      data-ocid={`chat.message.item.${index + 1}`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
          <Bot className="w-3.5 h-3.5 text-cyan" />
        </div>
      )}
      <div
        className={`max-w-[72%] ${isUser ? "items-end" : "items-start"} flex flex-col`}
      >
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-accent text-accent-foreground rounded-br-sm font-medium"
              : "bg-secondary border border-border text-foreground rounded-bl-sm"
          }`}
        >
          {msg.message}
        </div>
        <span className="text-[10px] text-muted-foreground/60 mt-1 px-1">
          {relativeTime(msg.timestamp)}
        </span>
      </div>
    </motion.div>
  );
};

export const ChatPanel: FC = () => {
  const { data: messages, isLoading } = useConversationHistory();
  const { data: allMemory } = useAllMemory();
  const sendMessage = useSendMessage();
  const storeMemory = useStoreMemory();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages arrive or typing indicator changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll trigger
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages?.length, sendMessage.isPending]);

  const userName = allMemory?.find(([k]) => k === "user_name")?.[1] ?? null;
  const isFirstInteraction = allMemory !== undefined && !userName;
  const hasNoConversation = !messages || messages.length === 0;

  // Stable greeting -- only recomputes when userName or isFirstInteraction changes, not on keystrokes
  const kiraGreeting = useMemo<Message>(() => {
    if (isFirstInteraction) {
      return {
        sender: "assistant",
        message: "hey. i'm kira. who are you?",
        timestamp: BigInt(Date.now() - 10000) * 1_000_000n,
      };
    }
    return {
      sender: "assistant",
      message: `hey${userName ? `, ${userName}` : ""}. what's on your mind?`,
      timestamp: BigInt(Date.now() - 10000) * 1_000_000n,
    };
  }, [isFirstInteraction, userName]);

  const displayMessages = useMemo(
    () => (messages && messages.length > 0 ? messages : [kiraGreeting]),
    [messages, kiraGreeting],
  );

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || sendMessage.isPending) return;
    setInput("");

    if (isFirstInteraction && hasNoConversation) {
      const namePart = text.split(" ").slice(0, 3).join(" ");
      await storeMemory.mutateAsync({ key: "user_name", value: namePart });
    }

    await sendMessage.mutateAsync(text);
  }, [input, sendMessage, storeMemory, isFirstInteraction, hasNoConversation]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const placeholder =
    isFirstInteraction && hasNoConversation
      ? "Tell Kira your name..."
      : "Message Kira...";

  return (
    <div className="flex flex-col h-full bg-card rounded-none">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/25 flex items-center justify-center">
              <Bot className="w-4 h-4 text-cyan" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-success border-2 border-card rounded-full" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-none">
              Kira
            </h2>
            <p className="text-[11px] text-success leading-none mt-0.5">
              {isFirstInteraction && hasNoConversation
                ? "Waiting to meet you"
                : "Active Session"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4"
        style={{ scrollBehavior: "smooth" }}
      >
        {isLoading ? (
          <div className="space-y-4" data-ocid="chat.loading_state">
            {["skel-0", "skel-1", "skel-2"].map((id, i) => (
              <div
                key={id}
                className={`flex gap-2 ${i % 2 === 1 ? "flex-row-reverse" : ""}`}
              >
                <Skeleton className="w-7 h-7 rounded-full flex-shrink-0" />
                <Skeleton
                  className={`h-10 rounded-2xl ${i % 2 === 1 ? "w-40" : "w-64"}`}
                />
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {displayMessages.map((msg, i) => (
              <MessageBubble
                key={`${msg.sender}-${String(msg.timestamp)}-${i}`}
                msg={msg}
                index={i}
              />
            ))}
            {sendMessage.isPending && <TypingIndicator key="typing" />}
          </AnimatePresence>
        )}

        {!isLoading &&
          (!messages || messages.length === 0) &&
          allMemory !== undefined &&
          !isFirstInteraction && (
            <div className="flex flex-col items-center justify-center h-32 gap-2 mt-4">
              <div className="w-10 h-10 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Wifi className="w-5 h-5 text-cyan" />
              </div>
              <p className="text-xs text-muted-foreground">
                start a conversation with kira
              </p>
            </div>
          )}
      </div>

      {/* Composer */}
      <div className="px-4 pb-4 pt-2 flex-shrink-0 border-t border-border">
        {sendMessage.isError && (
          <p
            className="text-xs text-destructive mb-2 px-1"
            data-ocid="chat.error_state"
          >
            failed to send. try again.
          </p>
        )}
        <div className="flex items-center gap-2.5">
          <input
            data-ocid="chat.input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={sendMessage.isPending}
            className="flex-1 bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-accent/50 focus:bg-secondary transition-colors disabled:opacity-50"
          />
          <button
            type="button"
            data-ocid="chat.submit_button"
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            aria-label="Send message"
            className="w-9 h-9 rounded-full bg-accent flex items-center justify-center flex-shrink-0 hover:bg-accent/80 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-cyan"
          >
            <Send className="w-3.5 h-3.5 text-accent-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};
