import React, { useState, useEffect, useRef } from "react";
import { Mascot } from "page-mascot";
import { useLocation, useNavigate } from "react-router-dom";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Film,
  Calendar,
  Gift,
  Popcorn,
  ChevronDown,
  Bot,
  RotateCcw,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { movies, cinemas, concessions } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { API_BASE_URL } from "@/lib/api-config";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  suggestions?: { label: string; action: () => void }[];
}

export const GalaxyAssistant: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on internal portal routes to keep staff/admin workspace focused
  const isInternalRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/manager") ||
    location.pathname.startsWith("/staff");

  const [isOpen, setIsOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [showSpeechBubble, setShowSpeechBubble] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "assistant",
      text: "Xin chào! Mình là Galaxy Fox 🦊 - trợ lý ảo thông minh của Galaxy Cinema. Mình có thể giúp gì cho trải nghiệm xem phim của bạn hôm nay?",
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      suggestions: [
        {
          label: "🎬 Phim hot đang chiếu",
          action: () => handleSuggestedClick("Phim hot đang chiếu"),
        },
        {
          label: "📍 Rạp Galaxy gần nhất",
          action: () => handleSuggestedClick("Rạp Galaxy gần nhất"),
        },
        {
          label: "🍿 Bắp nước & Ưu đãi",
          action: () => handleSuggestedClick("Bắp nước & Ưu đãi"),
        },
        {
          label: "🎟️ Giá vé & Quy định tuổi",
          action: () => handleSuggestedClick("Giá vé & Quy định độ tuổi"),
        },
      ],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Hide speech bubble after 10 seconds automatically if not clicked
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSpeechBubble(false);
    }, 12000);
    return () => clearTimeout(timer);
  }, []);

  if (isInternalRoute) {
    return null;
  }

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    // AI Cinema Assistant Response Engine - Gọi API Gemini
    const fetchAiResponse = async () => {
      try {
        const chatHeaders: Record<string, string> = {
          "Content-Type": "application/json",
        };
        // ngrok's free tunnel serves an HTML notice to browser requests without this header.
        if (/^https:\/\/[^/]+\.ngrok-free\.(dev|app)(\/|$)/.test(API_BASE_URL)) {
          chatHeaders["ngrok-skip-browser-warning"] = "true";
        }
        const response = await fetch(`${API_BASE_URL}/chat`, {
          method: "POST",
          headers: chatHeaders,
          body: JSON.stringify({ message: query }),
        });

        const data = await response.json();
        
        let replyText = "Xin lỗi, hiện tại mạng đang bị chập chờn, bạn thử lại sau nhé 🦊";
        if (data.success && data.data && data.data.reply) {
          replyText = data.data.reply;
        }

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          sender: "assistant",
          text: replyText,
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (error) {
        console.error("AI Error:", error);
        setMessages((prev) => [...prev, {
          id: `assistant-error-${Date.now()}`,
          sender: "assistant",
          text: "Xin lỗi, Galaxy Fox đang bận một chút, vui lòng thử lại sau nhé!",
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }]);
      } finally {
        setIsTyping(false);
      }
    };

    fetchAiResponse();
  };

  const handleSuggestedClick = (text: string) => {
    handleSendMessage(text);
  };

  return (
    <>
      {/* Floating Mascot Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">
        {/* Interactive Speech Bubble */}
        {!isOpen && showSpeechBubble && (
          <div
            onClick={() => {
              setIsOpen(true);
              setShowSpeechBubble(false);
            }}
            className="mb-2 max-w-xs p-3 bg-card/95 backdrop-blur-md border border-primary/30 rounded-2xl shadow-2xl cursor-pointer transition-all hover:scale-105 hover:border-primary animate-in fade-in slide-in-from-bottom-3 duration-300 group"
          >
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Galaxy Fox sẵn sàng trợ giúp!
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Nhấp vào mình để tìm phim, rạp và nhận ưu đãi hot nhé 🦊
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSpeechBubble(false);
                }}
                className="text-muted-foreground hover:text-foreground ml-1 p-0.5 rounded-full"
                aria-label="Đóng thông báo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="absolute -bottom-1.5 right-10 w-3 h-3 bg-card border-r border-b border-primary/30 rotate-45" />
          </div>
        )}

        {/* Mascot Avatar Trigger */}
        {!isOpen && (
          <div className="relative group">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary/60 via-amber-500/40 to-primary/60 rounded-full blur-md opacity-70 group-hover:opacity-100 transition duration-300 animate-pulse pointer-events-none" />
            <div
              onClick={() => {
                setIsOpen(true);
                setShowSpeechBubble(false);
              }}
              className="relative cursor-pointer transition-transform duration-200 active:scale-95"
              title="Nhấp để trò chuyện cùng Galaxy Assistant"
            >
              {/* Mascot component tracking mouse cursor */}
              <Mascot
                directions="/mascots/fox-directions.webp"
                reactions="/mascots/fox-reactions.webp"
                size={110}
                className="drop-shadow-2xl"
                label="Galaxy Assistant Fox"
              />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-primary text-white text-[10px] font-bold rounded-full shadow-md whitespace-nowrap flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                <span>Trợ lý AI</span>
              </div>
            </div>
          </div>
        )}

        {isOpen && (
          <div className="w-[360px] sm:w-[410px] h-[580px] max-h-[85vh] bg-card border border-primary/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header with Prominently Rendered Mascot */}
            <div className="p-4 bg-gradient-to-r from-primary/15 via-background to-primary/10 border-b border-border/80 flex items-center justify-between relative">
              <div className="flex items-center gap-3">
                {/* Mascot rendered as the main character of Galaxy Assistant */}
                <div className="relative w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-primary/20 to-amber-500/10 border border-primary/30 flex items-center justify-center overflow-visible shadow-inner">
                  <div className="scale-75 -mt-2">
                    <Mascot
                      directions="/mascots/fox-directions.webp"
                      reactions="/mascots/fox-reactions.webp"
                      size={80}
                      label="Galaxy Assistant"
                    />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-background rounded-full" />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm tracking-tight text-foreground">
                      Galaxy Assistant
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                      AI Fox
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Trực tuyến • Hỗ trợ đặt vé & rạp
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setMessages([
                      {
                        id: `welcome-${Date.now()}`,
                        sender: "assistant",
                        text: "Cuộc trò chuyện đã được làm mới! Mình có thể giúp gì thêm cho bạn?",
                        timestamp: new Date().toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                        suggestions: [
                          {
                            label: "🎬 Phim hot",
                            action: () => handleSuggestedClick("Phim hot đang chiếu"),
                          },
                          {
                            label: "📍 Cụm rạp",
                            action: () => handleSuggestedClick("Rạp Galaxy gần nhất"),
                          },
                        ],
                      },
                    ]);
                  }}
                  title="Làm mới trò chuyện"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                  onClick={() => setIsOpen(false)}
                  title="Thu nhỏ"
                >
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[85%]",
                      msg.sender === "user"
                        ? "ml-auto items-end"
                        : "mr-auto items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "p-3 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-line",
                        msg.sender === "user"
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted text-foreground border border-border rounded-bl-none"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-muted-foreground/70 px-1 mt-1">
                      {msg.timestamp}
                    </span>

                    {/* Suggestions Buttons */}
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.suggestions.map((sug, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={sug.action}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 hover:border-primary/40 transition-all text-left"
                          >
                            {sug.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-muted/60 text-muted-foreground text-xs w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                    <span className="text-[11px] ml-1">Galaxy Fox đang phản hồi...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Quick Action Dock */}
            <div className="px-3 py-1.5 bg-muted/30 border-t border-border/40 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px]">
              <button
                type="button"
                onClick={() => handleSuggestedClick("Phim hot đang chiếu")}
                className="shrink-0 flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Film className="w-3 h-3 text-primary" /> Phim
              </button>
              <span className="text-muted-foreground/30">•</span>
              <button
                type="button"
                onClick={() => handleSuggestedClick("Rạp Galaxy gần nhất")}
                className="shrink-0 flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Compass className="w-3 h-3 text-primary" /> Rạp
              </button>
              <span className="text-muted-foreground/30">•</span>
              <button
                type="button"
                onClick={() => handleSuggestedClick("Bắp nước & Ưu đãi")}
                className="shrink-0 flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Popcorn className="w-3 h-3 text-primary" /> Bắp nước
              </button>
              <span className="text-muted-foreground/30">•</span>
              <button
                type="button"
                onClick={() => handleSuggestedClick("Ưu đãi khuyến mãi")}
                className="shrink-0 flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Gift className="w-3 h-3 text-primary" /> Ưu đãi
              </button>
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-card border-t border-border flex items-center gap-2"
            >
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Hỏi Galaxy Fox về phim, rạp, giá vé..."
                className="h-10 text-xs bg-background text-foreground caret-foreground placeholder:text-muted-foreground border-border focus-visible:ring-primary"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!inputValue.trim()}
                className="h-10 w-10 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-md disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        )}
      </div>
    </>
  );
};

export default GalaxyAssistant;

