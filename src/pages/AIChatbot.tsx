import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Bot,
  User,
  Loader2,
  Trash2,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const AIChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const apiKey = "AIzaSyANrEkE-TjP6YVlKARnyeQLNlh8uBBUFZM";

      if (!apiKey) {
        throw new Error("Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env file");
      }

      // Build conversation history for context
      const conversationHistory = messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

      // Add the new user message
      conversationHistory.push({
        role: "user",
        parts: [{ text: userMessage.content }],
      });

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: conversationHistory,
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 2048,
            },
            systemInstruction: {
              parts: [{
                text: `You are a helpful AI study assistant for Note Oasis, an educational platform. Your role is to:
- Help students understand complex topics
- Answer questions about any subject
- Provide explanations, examples, and study tips
- Be encouraging and supportive
- Format responses clearly with bullet points or numbered lists when appropriate
- Keep responses concise but comprehensive`
              }]
            }
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait a moment and try again.");
        }
        
        throw new Error(
          errorData.error?.message || 
          `API Error: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      const assistantContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!assistantContent) {
        throw new Error("No response from AI. Please try again.");
      }

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: assistantContent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Error sending message:", err);
      const errorMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: err instanceof Error 
          ? `Error: ${err.message}` 
          : "Sorry, something went wrong. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const formatMessage = (content: string) => {
    // Advanced markdown-like formatting
    return content.split('\n').map((line, i) => {
      let isBullet = false;
      let isNumbered = false;
      let isHeading1 = false;
      let isHeading2 = false;
      let isHeading3 = false;
      
      let textContent = line;

      // Check block-level formatting
      if (textContent.startsWith('- ') || textContent.startsWith('* ')) {
        isBullet = true;
        textContent = textContent.substring(2);
      } else if (/^\d+\.\s/.test(textContent)) {
        isNumbered = true;
        textContent = textContent.replace(/^\d+\.\s/, '');
      } else if (textContent.startsWith('### ')) {
        isHeading3 = true;
        textContent = textContent.substring(4);
      } else if (textContent.startsWith('## ')) {
        isHeading2 = true;
        textContent = textContent.substring(3);
      } else if (textContent.startsWith('# ')) {
        isHeading1 = true;
        textContent = textContent.substring(2);
      }

      // Handle inline formatting
      let formattedText = textContent;
      // Handle bold
      formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Handle italic
      formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
      // Handle code
      formattedText = formattedText.replace(/`(.*?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>');

      // Return appropriate JSX
      if (isBullet) {
        return (
          <li key={i} className="ml-4 list-disc mt-1 marker:text-foreground">
            <span dangerouslySetInnerHTML={{ __html: formattedText }} />
          </li>
        );
      }
      if (isNumbered) {
        return (
          <li key={i} className="ml-4 list-decimal mt-1 marker:text-foreground">
            <span dangerouslySetInnerHTML={{ __html: formattedText }} />
          </li>
        );
      }
      if (isHeading1) {
        return <h1 key={i} className="text-2xl font-bold mt-5 mb-2" dangerouslySetInnerHTML={{ __html: formattedText }} />;
      }
      if (isHeading2) {
        return <h2 key={i} className="text-xl font-bold mt-4 mb-2" dangerouslySetInnerHTML={{ __html: formattedText }} />;
      }
      if (isHeading3) {
        return <h3 key={i} className="text-lg font-bold mt-3 mb-2" dangerouslySetInnerHTML={{ __html: formattedText }} />;
      }

      return (
        <p key={i} className={line === '' ? 'h-3' : 'mt-1.5'} dangerouslySetInnerHTML={{ __html: formattedText }} />
      );
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <Bot className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              AI Study Assistant
            </h1>
            <p className="text-muted-foreground mt-1 text-sm hidden sm:block">
              Ask me anything about your studies. I'm here to help!
            </p>
          </div>
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearChat}
              className="text-muted-foreground hover:text-red-500 w-full sm:w-auto"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Chat
            </Button>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-card rounded-xl border border-border shadow-card overflow-hidden flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-oasis flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl font-display font-semibold text-foreground mb-2">
                  Start a Conversation
                </h2>
                <p className="text-muted-foreground text-sm max-w-md mb-6">
                  I can help you understand complex topics, explain concepts, answer questions, and provide study tips.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 w-full max-w-lg">
                  {[
                    "Explain quantum physics simply",
                    "Help me understand calculus",
                    "What are study techniques?",
                    "Summarize World War II",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="px-4 py-3 bg-muted hover:bg-muted/80 rounded-lg text-sm text-left text-foreground transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex gap-3 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-oasis flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`relative max-w-[85%] sm:max-w-[80%] rounded-2xl px-3 sm:px-4 py-2 sm:py-3 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md"
                      }`}
                    >
                      <div className="text-sm leading-relaxed">
                        {message.role === "assistant" 
                          ? formatMessage(message.content)
                          : message.content
                        }
                      </div>
                      {message.role === "assistant" && (
                        <button
                          onClick={() => handleCopy(message.content, message.id)}
                          className="absolute -bottom-6 right-0 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                        >
                          {copiedId === message.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    {message.role === "user" && (
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-oasis flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 sm:p-4 border-t border-border">
            <div className="flex gap-2 sm:gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about your studies..."
                rows={1}
                className="flex-1 resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all"
                style={{ minHeight: "48px", maxHeight: "120px" }}
              />
              <Button
                variant="hero"
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="w-12 h-12 rounded-xl shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Press Enter to send, Shift + Enter for new line
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIChatbot;
