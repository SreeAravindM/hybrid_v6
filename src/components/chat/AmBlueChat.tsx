import { useState, useRef, useEffect, useCallback } from "react";
import { Bot, X, Maximize2, Minus, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { useSidebarState } from "@/components/layout/SidebarContext";
import { useNavigate, useLocation } from "@tanstack/react-router";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SAMPLE_RESPONSES: Record<string, string> = {
  default: `I can help you with:\n\n- **Cost Analysis** — Break down your cloud spending\n- **Resource Optimization** — Find underutilized resources\n- **Automation Rules** — Set up cost-saving automations\n- **Performance Insights** — Monitor service health\n\nWhat would you like to explore?`,
  cost: `Here is the overall cost summary for your Azure cloud usage:\n\n| Metric | Value (USD) |\n|---|---|\n| Total Cost | $149,381.36 |\n| Compute | $67,221.61 |\n| Storage | $34,845.34 |\n| Networking | $28,762.18 |\n| Databases | $18,552.23 |\n\n**Summary:**\n- The total Azure cloud cost incurred is approximately **$149,381.36**\n- Compute services represent the largest spend at 45%\n- Storage costs increased 12% from last month\n\nWould you like a detailed breakdown by service or optimization suggestions?`,
  optimize: `Based on your current usage, I've identified **3 optimization opportunities**:\n\n1. **Right-size 12 VMs** — Potential savings: **$4,200/mo**\n2. **Convert 8 instances to Reserved** — Potential savings: **$6,800/mo**\n3. **Delete 5 unattached disks** — Potential savings: **$340/mo**\n\nTotal potential monthly savings: **$11,340**\n\nShall I create automation rules for any of these?`,
};

function getResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("cost") || lower.includes("spend") || lower.includes("summary")) return SAMPLE_RESPONSES.cost;
  if (lower.includes("optim") || lower.includes("sav") || lower.includes("recommend")) return SAMPLE_RESPONSES.optimize;
  return SAMPLE_RESPONSES.default;
}

function getContentBounds(sidebarWidth: number) {
  return {
    left: sidebarWidth,
    top: 64,
    right: window.innerWidth,
    bottom: window.innerHeight,
  };
}

export default function AmBlueChat() {
  const { collapsed } = useSidebarState();
  const sidebarWidth = collapsed ? 64 : 224;
  const navigate = useNavigate();
  const location = useLocation();

  // Hide entirely when already on the AmBlue full page
  if (location.pathname === "/amblue") return null;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Draggable chat panel state
  const chatW = 370;
  const chatH = 440;
  const pad = 12;
  const [panelPos, setPanelPos] = useState<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);
  const livePos = useRef<{ x: number; y: number } | null>(null);

  // Initialize panel position (bottom-right of content area)
  useEffect(() => {
    const bounds = getContentBounds(sidebarWidth);
    const pos = { x: bounds.right - chatW - pad, y: bounds.bottom - chatH - pad };
    setPanelPos(pos);
    livePos.current = pos;
  }, [sidebarWidth]);

  const clampPanel = useCallback(
    (x: number, y: number) => {
      const bounds = getContentBounds(sidebarWidth);
      return {
        x: Math.max(bounds.left + pad, Math.min(x, bounds.right - chatW - pad)),
        y: Math.max(bounds.top + pad, Math.min(y, bounds.bottom - chatH - pad)),
      };
    },
    [sidebarWidth],
  );

  // Re-clamp on sidebar toggle
  useEffect(() => {
    if (panelPos) {
      const clamped = clampPanel(panelPos.x, panelPos.y);
      setPanelPos(clamped);
      livePos.current = clamped;
    }
  }, [sidebarWidth]);

  // Drag on chat header — move DOM directly for smooth 60fps dragging
  const onDragStart = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      dragOffset.current = { x: e.clientX - (livePos.current?.x ?? 0), y: e.clientY - (livePos.current?.y ?? 0) };
      e.preventDefault();
    },
    [],
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current || !panelRef.current) return;
      const pos = clampPanel(e.clientX - dragOffset.current.x, e.clientY - dragOffset.current.y);
      livePos.current = pos;
      panelRef.current.style.left = `${pos.x}px`;
      panelRef.current.style.top = `${pos.y}px`;
    };
    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
      if (livePos.current) setPanelPos({ ...livePos.current });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [clampPanel]);

  // Touch drag — same approach
  const onTouchDragStart = useCallback(
    (e: React.TouchEvent) => {
      const t = e.touches[0];
      dragging.current = true;
      dragOffset.current = { x: t.clientX - (livePos.current?.x ?? 0), y: t.clientY - (livePos.current?.y ?? 0) };
    },
    [],
  );

  useEffect(() => {
    const onMove = (e: TouchEvent) => {
      if (!dragging.current || !panelRef.current) return;
      const t = e.touches[0];
      const pos = clampPanel(t.clientX - dragOffset.current.x, t.clientY - dragOffset.current.y);
      livePos.current = pos;
      panelRef.current.style.left = `${pos.x}px`;
      panelRef.current.style.top = `${pos.y}px`;
    };
    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
      if (livePos.current) setPanelPos({ ...livePos.current });
    };
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
    return () => { window.removeEventListener("touchmove", onMove); window.removeEventListener("touchend", onUp); };
  }, [clampPanel]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() }]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", content: getResponse(trimmed), timestamp: new Date() }]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // Panel style — draggable position
  const getSmallStyle = (): React.CSSProperties => {
    if (!panelPos) return {};
    return { position: "fixed", left: panelPos.x, top: panelPos.y, width: chatW, height: chatH, zIndex: 60 };
  };

  return (
    <>
      {/* Chat Panel */}
      {open && (
        <div
          ref={panelRef}
          style={getSmallStyle()}
          className="flex flex-col bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden"
        >
          {/* Header — draggable */}
          <div
            onMouseDown={onDragStart}
            onTouchStart={onTouchDragStart}
            className="flex items-center gap-2.5 px-4 py-3 bg-white border-b border-gray-100 shrink-0 cursor-grab active:cursor-grabbing"
          >
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-900 leading-tight">AmBlue</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                <p className="text-[10px] text-gray-400">AI Agent · Online</p>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <button onClick={() => navigate({ to: "/amblue" })} title="Open full page"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setOpen(false)} title="Minimize"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => { setOpen(false); setMessages([]); }} title="Close"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-white">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3 px-2">
                <div className="h-11 w-11 rounded-2xl bg-primary/8 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Hey, I'm AmBlue</p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Ask me about costs, optimization, or automation.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-1">
                  {["💰 Cost summary", "⚡ Optimize", "🤖 What can you do?"].map((q) => (
                    <button key={q} onClick={() => setInput(q.replace(/^[^ ]+ /, ""))}
                      className="text-[11px] px-3 py-1.5 rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all shadow-sm"
                    >{q}</button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-3 w-3 text-primary" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[82%] rounded-2xl px-3 py-2.5 text-[13px] leading-relaxed border",
                  msg.role === "user"
                    ? "bg-gray-50 text-gray-800 border-gray-200"
                    : "bg-gray-50 text-gray-800 border-gray-200",
                )}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_strong]:text-gray-900 [&_table]:text-[11px] [&_table]:border-collapse [&_th]:px-2 [&_th]:py-1 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_td]:border [&_th]:border-gray-200 [&_td]:border-gray-200">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-semibold ring-2 ring-primary/20">S</div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-start">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="h-3 w-3 text-primary" />
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-2xl px-3 py-2.5">
                  <div className="flex gap-1 items-center h-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-gray-100 bg-white px-3 py-3">
            <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3 py-2 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/8 transition-all">
              <textarea ref={inputRef} value={input}
                onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 80) + "px"; }}
                onKeyDown={handleKeyDown}
                placeholder="Message AmBlue..." rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400 py-0.5 max-h-20 min-h-[22px] leading-relaxed"
              />
              <button onClick={handleSend} disabled={!input.trim()}
                className={cn("p-1.5 rounded-lg transition-all shrink-0",
                  input.trim() ? "bg-primary text-white hover:bg-primary/90" : "text-gray-300 cursor-not-allowed"
                )}
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed FAB — only when chat is closed */}
      {!open && (
        <button
          onClick={() => {
            const bounds = getContentBounds(sidebarWidth);
            const pos = { x: bounds.right - chatW - pad, y: bounds.bottom - chatH - pad };
            setPanelPos(pos);
            livePos.current = pos;
            setOpen(true);
          }}
          className="fixed bottom-5 right-5 z-[60] h-12 w-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
        >
          <Bot className="h-5 w-5 group-hover:scale-110 transition-transform" />
          <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping opacity-30 pointer-events-none" />
        </button>
      )}
    </>
  );
}
