import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, Plus, FileText, Trash2, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "@tanstack/react-router";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const SAMPLE_RESPONSES: Record<string, string> = {
  default: `I can help you with:\n\n- **Cost Analysis** — Break down your cloud spending\n- **Resource Optimization** — Find underutilized resources\n- **Automation Rules** — Set up cost-saving automations\n- **Performance Insights** — Monitor service health\n\nWhat would you like to explore?`,
  cost: `Here is the overall cost summary for your cloud usage:\n\n| Metric | Value (USD) |\n|---|---|\n| Total Cost | $149,381.36 |\n| Compute | $67,221.61 |\n| Storage | $34,845.34 |\n| Networking | $28,762.18 |\n| Databases | $18,552.23 |\n\n**Summary:**\n- Total cloud cost is approximately **$149,381.36**\n- Compute services represent the largest spend at 45%\n- Storage costs increased 12% from last month\n\nWould you like a detailed breakdown by service or optimization suggestions?`,
  optimize: `Based on your current usage, I've identified **3 optimization opportunities**:\n\n1. **Right-size 12 VMs** — Potential savings: **$4,200/mo**\n2. **Convert 8 instances to Reserved** — Potential savings: **$6,800/mo**\n3. **Delete 5 unattached disks** — Potential savings: **$340/mo**\n\nTotal potential monthly savings: **$11,340**\n\nShall I create automation rules for any of these?`,
};

function getResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("cost") || lower.includes("spend") || lower.includes("summary")) return SAMPLE_RESPONSES.cost;
  if (lower.includes("optim") || lower.includes("sav") || lower.includes("recommend")) return SAMPLE_RESPONSES.optimize;
  return SAMPLE_RESPONSES.default;
}

const SUGGESTED = [
  { label: "Show cost summary", icon: "💰" },
  { label: "Optimization tips", icon: "⚡" },
  { label: "What can you do?", icon: "🤖" },
  { label: "Show resource usage", icon: "📊" },
];

const MOCK_HISTORY: ChatSession[] = [
  {
    id: "h1", title: "Azure cost breakdown", createdAt: new Date(Date.now() - 1000 * 60 * 30),
    messages: [
      { id: "m1", role: "user", content: "Show cost summary", timestamp: new Date(Date.now() - 1000 * 60 * 30) },
      { id: "m2", role: "assistant", content: SAMPLE_RESPONSES.cost, timestamp: new Date(Date.now() - 1000 * 60 * 29) },
    ],
  },
  {
    id: "h2", title: "Optimization opportunities", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    messages: [
      { id: "m3", role: "user", content: "Optimization tips", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3) },
      { id: "m4", role: "assistant", content: SAMPLE_RESPONSES.optimize, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3 + 1000) },
    ],
  },
  {
    id: "h3", title: "What can AmBlue do?", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
    messages: [
      { id: "m5", role: "user", content: "What can you do?", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26) },
      { id: "m6", role: "assistant", content: SAMPLE_RESPONSES.default, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26 + 1000) },
    ],
  },
  {
    id: "h4", title: "Resource usage overview", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50),
    messages: [
      { id: "m7", role: "user", content: "Show resource usage", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50) },
      { id: "m8", role: "assistant", content: SAMPLE_RESPONSES.default, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50 + 1000) },
    ],
  },
];

export default function AmBluePage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ChatSession[]>(MOCK_HISTORY);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = inputRef;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeId]);

  const startNewChat = () => {
    setActiveId(null);
    setMessages([]);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const loadSession = (session: ChatSession) => {
    setActiveId(session.id);
    setMessages(session.messages);
    setInput("");
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) startNewChat();
  };

  const handleSend = (text?: string) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) { textareaRef.current.style.height = "auto"; }
    setIsTyping(true);

    setTimeout(() => {
      const assistantMsg: Message = { id: crypto.randomUUID(), role: "assistant", content: getResponse(trimmed), timestamp: new Date() };
      const finalMessages = [...newMessages, assistantMsg];
      setMessages(finalMessages);
      setIsTyping(false);

      if (activeId) {
        setSessions((prev) => prev.map((s) => s.id === activeId ? { ...s, messages: finalMessages } : s));
      } else {
        const newSession: ChatSession = {
          id: crypto.randomUUID(),
          title: trimmed.length > 40 ? trimmed.slice(0, 40) + "…" : trimmed,
          messages: finalMessages,
          createdAt: new Date(),
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveId(newSession.id);
      }
    }, 800 + Math.random() * 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  return (
    <div
      className="flex -m-5 overflow-hidden bg-white"
      style={{ height: "calc(100vh - 4rem - 53px)" }}
    >
      {/* ── Sidebar ── */}
      <div className="w-60 shrink-0 flex flex-col bg-muted/30 border-r border-gray-200">
        {/* Header */}
        <div className="px-3 pt-4 pb-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div className="mt-4">
            <button
              onClick={startNewChat}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all"
            >
              <Plus className="h-4 w-4 shrink-0" />
              New chat
            </button>
          </div>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {sessions.length > 0 && (
            <>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 py-2">Recent</p>
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onMouseEnter={() => setHoveredId(s.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => loadSession(s)}
                  className={cn(
                    "flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-all text-xs mb-0.5 group",
                    activeId === s.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-gray-600 hover:bg-cloud-light/50 hover:text-gray-900"
                  )}
                >
                  <FileText className={cn("h-3.5 w-3.5 shrink-0", activeId === s.id ? "text-primary" : "text-gray-400")} />
                  <span className="flex-1 truncate">{s.title}</span>
                  {hoveredId === s.id && activeId !== s.id && (
                    <button
                      onClick={(e) => deleteSession(s.id, e)}
                      className="shrink-0 p-0.5 rounded hover:text-red-500 text-gray-400 transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-800 leading-tight">AmBlue</p>
              <p className="text-[10px] text-gray-400">AI Agent</p>
            </div>
            <span className="h-2 w-2 rounded-full bg-green-400 shrink-0" />
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-w-0 bg-white">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            /* Welcome state */
            <div className="flex flex-col items-center justify-center h-full px-8 gap-6">
              <div className="h-16 w-16 rounded-2xl bg-primary/8 flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">Hey, I'm AmBlue</h2>
                <p className="text-sm text-gray-500 mt-2 max-w-sm leading-relaxed">
                  Your AI assistant for cloud cost intelligence, optimization, and automation insights.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-lg mt-2">
                {SUGGESTED.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => handleSend(q.label)}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 hover:border-primary/30 hover:text-primary transition-all text-left shadow-sm"
                  >
                    <span className="text-base">{q.icon}</span>
                    <span className="text-xs font-medium">{q.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full px-6 py-6 space-y-5">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                  {msg.role === "assistant" && (
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-primary" />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-gray-50 text-gray-800 rounded-2xl border border-gray-200"
                      : "bg-gray-50 text-gray-800 rounded-2xl border border-gray-200",
                  )}>
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none [&_table]:w-full [&_table]:text-xs [&_table]:border-collapse [&_th]:bg-blue-50 [&_th]:px-3 [&_th]:py-2 [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_td]:border [&_th]:border-blue-100 [&_td]:border-blue-100 [&_p]:my-1 [&_ul]:my-1.5 [&_li]:my-0.5 [&_strong]:text-gray-900 [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-semibold uppercase ring-2 ring-primary/20">S</div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 items-start">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3">
                    <div className="flex gap-1 items-center h-4">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Input bar ── */}
        <div className="shrink-0 bg-white border-t border-gray-100 px-6 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 bg-gray-50 rounded-2xl border border-gray-200 px-4 py-3 focus-within:border-primary/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/8 transition-all shadow-sm">
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder="Message AmBlue..."
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400 py-0.5 min-h-[22px] max-h-[120px] leading-relaxed"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className={cn(
                  "p-2 rounded-xl transition-all shrink-0 mb-0.5",
                  input.trim()
                    ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                )}
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 text-center">
              AmBlue may make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
