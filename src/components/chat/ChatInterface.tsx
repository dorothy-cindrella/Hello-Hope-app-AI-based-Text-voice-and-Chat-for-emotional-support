
import { useState, useRef, useEffect } from "react";
import { API_BASE } from "@/config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Send, Loader2, Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content:
      "Hello! 🌿 I'm Hope, your supportive companion. How are you feeling today?",
  },
];

function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();

  /* Auto scroll */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Speech recognition */
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      setInput(event.results[0][0].transcript);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
  }, []);

  /* Text-to-speech */
  const speak = (text: string) => {
    if (!window?.speechSynthesis) return;
    window?.speechSynthesis?.cancel();
    window.speechSynthesis.speak(
      new SpeechSynthesisUtterance(text)
    );
  };

  const toggleMic = () => {
    if (!recognitionRef.current) return;

    if (isListening) recognitionRef.current.stop();
    else recognitionRef.current.start();

    setIsListening(!isListening);
  };

  /* SEND MESSAGE */
  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userText = input.trim();

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userText,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user?.id,
          message: userText,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Backend error:", text);
        throw new Error("Chat request failed");
      }

      const data = await res.json();

      const replyText =
        data?.reply ?? "I'm here with you 💚 Tell me a bit more.";

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: replyText,
      };

      setMessages(prev => [...prev, botMessage]);
      speak(replyText);
    } catch (err) {
      console.error("Chat error:", err);

      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content:
            "Sorry, I’m having trouble responding right now. Please try again 💚",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Card className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-3",
              msg.role === "user" && "flex-row-reverse"
            )}
          >
            <div
              className={cn(
                "max-w-[75%] rounded-xl p-3",
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              )}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Hope is typing...
          </div>
        )}

        <div ref={messagesEndRef} />
      </Card>

      <div className="flex gap-2 mt-4">
        <input
          className="flex-1 border rounded-xl p-3"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSend()}
          placeholder="Share your thoughts..."
        />

        <Button
          onClick={toggleMic}
          variant="outline"
          size="icon"
          disabled={loading}
        >
          {isListening ? (
            <MicOff className="text-red-500" />
          ) : (
            <Mic />
          )}
        </Button>

        <Button onClick={handleSend} disabled={loading}>
          <Send />
        </Button>
      </div>
    </div>
  );
}

export default ChatInterface;
