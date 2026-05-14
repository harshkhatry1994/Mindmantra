import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Heart, Wind, BookHeart, Plus, History, MessageSquare, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/chat")({
  component: ChatPage,
});

type Msg = { id: string | number; role: "user" | "assistant"; content: string; created_at: string };

const getQuick = (t: any) => [
  { icon: Heart, label: t("chat.quick.anxious"), color: "text-rose" },
  { icon: Wind, label: t("chat.quick.breathe"), color: "text-sky" },
  { icon: BookHeart, label: t("chat.quick.reflect"), color: "text-lavender" },
  { icon: Sparkles, label: t("chat.quick.ritual"), color: "text-mint" },
];

function ChatPage() {
  const [input, setInput] = useState("");
  const [convId, setConvId] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const isStreamingRef = useRef(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const quick = getQuick(t);

  // Fetch all conversations
  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => api.chat.getConversations(),
  });

  // Fetch history for current conversation
  const { data: history = [], isLoading: isHistoryLoading } = useQuery({
    queryKey: ["chat_history", convId],
    queryFn: () => api.chat.getMessages(convId!),
    enabled: !!convId,
  });

  const [msgs, setMsgs] = useState<any[]>([]);

  useEffect(() => {
    if (isStreamingRef.current) return;
    if (convId) {
      if (history) {
        setMsgs(history.map((h: any) => ({
          id: h.id,
          from: h.role === "user" ? "me" : "ai",
          text: h.content,
          time: new Date(h.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
          emotion: h.metadata?.emotion_detected
        })));
      }
    } else {
      setMsgs([]);
    }
  }, [history, convId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, status]);

  const deleteConvMutation = useMutation({
    mutationFn: (id: string) => api.chat.deleteConversation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (convId) setConvId(undefined);
    }
  });

  async function send(text: string) {
    if (!text.trim()) return;
    
    const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const userMsg = { id: Date.now(), from: "me", text, time: now };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setStatus(t("chat.thinking"));

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("mindmintra_token")}`
        },
        body: JSON.stringify({ content: text, conversation_id: convId })
      });

      if (!response.ok) throw new Error("Failed to send");

      const reader = response.body?.getReader();
      if (!reader) return;

      isStreamingRef.current = true;
      let aiText = "";
      const aiMsgId = Date.now() + 1;
      
      setStatus(null);
      setMsgs((m) => [...m, { id: aiMsgId, from: "ai", text: "", time: now, isStreaming: true }]);

      const decoder = new TextDecoder();
      let buffer = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.conversation_id && !convId) {
                setConvId(data.conversation_id);
              }
              aiText += data.content;
              
              setMsgs((m) => m.map(msg => 
                msg.id === aiMsgId ? { ...msg, text: aiText, emotion: data.emotion } : msg
              ));
            } catch (e) {}
          }
        }
      }
      
      setMsgs((m) => m.map(msg => 
        msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg
      ));
      isStreamingRef.current = false;
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    } catch (error) {
      console.error(error);
      setStatus(null);
      setMsgs((m) => [...m, { id: Date.now() + 2, from: "ai", text: "I'm sorry, I'm having trouble connecting right now.", time: now }]);
    }
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-4 overflow-hidden">
      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="glass-strong hidden h-full flex-col rounded-3xl lg:flex"
          >
            <div className="p-5 border-b border-border flex items-center justify-between">
              <p className="text-sm font-semibold">{t("chat.history")}</p>
              <button onClick={() => setConvId(undefined)} className="p-1.5 hover:bg-secondary rounded-lg text-primary">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {conversations.map((c: any) => (
                <div 
                  key={c.id} 
                  onClick={() => setConvId(c.id)}
                  className={`group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm cursor-pointer transition-colors ${convId === c.id ? "bg-secondary" : "hover:bg-secondary/50"}`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="truncate pr-6">{c.title || "Untitled Chat"}</p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteConvMutation.mutate(c.id); }}
                    className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-rose transition-opacity"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-strong flex flex-1 flex-col rounded-3xl overflow-hidden relative">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-border p-5">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 rounded-2xl gradient-primary shadow-glow">
              <span className="absolute inset-0 animate-pulse-soft rounded-2xl bg-white/20" />
              <div className="absolute inset-0 flex items-center justify-center text-white">
                 <Sparkles className="h-5 w-5" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">{t("chat.title")}</p>
              <p className="text-xs text-muted-foreground">
                <span className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${status ? "bg-primary animate-pulse" : "bg-mint"}`} />
                {status || t("chat.status")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="sm" className="rounded-xl lg:hidden" onClick={() => setShowHistory(!showHistory)}>
                <History className="h-4 w-4" />
             </Button>
             <Button variant="ghost" size="sm" className="rounded-xl hidden lg:flex" onClick={() => setShowHistory(!showHistory)}>
                <History className="h-4 w-4 mr-2" /> {showHistory ? t("chat.hide_history") : t("chat.show_history")}
             </Button>
             <Button 
               variant="outline" 
               size="sm" 
               className="rounded-xl border-primary/20 hover:bg-primary/10"
               onClick={() => setConvId(undefined)}
             >
                <Plus className="h-4 w-4 mr-1" /> {t("chat.new_chat")}
             </Button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 md:p-8 custom-scrollbar">
          {msgs.length === 0 && !status && (
             <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                <div className="mb-6 h-20 w-20 rounded-3xl bg-secondary/30 flex items-center justify-center">
                   <Sparkles className="h-10 w-10 text-primary/40" />
                </div>
                <p className="max-w-xs text-sm">{t("chat.welcome")}</p>
             </div>
          )}
          
          {isHistoryLoading && (
            <div className="flex justify-center p-4">
               <span className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          )}

          {msgs.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div className="group relative flex flex-col gap-1 max-w-[85%] md:max-w-[70%]">
                <div
                  className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${m.from === "me" ? "gradient-primary text-primary-foreground" : "glass border-primary/5"}`}
                >
                  {m.from === "ai" ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-p:my-0">
                      <ReactMarkdown>{m.text}</ReactMarkdown>
                      {m.isStreaming && <span className="inline-block h-4 w-1 animate-pulse bg-primary ml-1 align-middle" />}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  )}
                </div>
                <div className={`flex items-center gap-2 px-1 ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  {m.emotion && (
                    <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded-md text-muted-foreground capitalize">
                      {m.emotion}
                    </span>
                  )}
                  <p className="text-[10px] text-muted-foreground">{m.time}</p>
                </div>
              </div>
            </motion.div>
          ))}
          
          {status && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="glass rounded-2xl px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/40" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/40 [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/40 [animation-delay:0.4s]" />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={endRef} />
        </div>

        {/* Chat Input */}
        <div className="border-t border-border p-4 md:p-6 bg-background/20 backdrop-blur-sm">
          {msgs.length < 3 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {quick.map((q) => (
                <button
                  key={q.label}
                  onClick={() => send(q.label)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-3.5 py-2 text-xs hover:bg-secondary transition-all hover:scale-105 active:scale-95"
                >
                  <q.icon className={`h-3.5 w-3.5 ${q.color}`} /> {q.label}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-3"
          >
            <div className="relative flex-1">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chat.placeholder")}
                className="w-full rounded-2xl border border-border bg-background/40 px-5 py-3.5 text-sm outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all shadow-inner"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                 <Sparkles className="h-4 w-4 text-primary/40" />
              </div>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || status !== null}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl gradient-primary text-primary-foreground shadow-glow hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
          <p className="mt-3 text-center text-[10px] text-muted-foreground opacity-50">
             MindMitra is an AI companion and not a substitute for professional help.
          </p>
        </div>
      </div>
    </div>
  );
}
