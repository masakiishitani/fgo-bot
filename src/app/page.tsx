"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          history: messages,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "エラーが発生しました。もう一度お試しください。" },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.response },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "通信エラーが発生しました。" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#1a237e] to-[#0d47a1]">
      {/* Header */}
      <header className="bg-[#0a1628]/80 border-b border-amber-500/40 p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500">
            ✦ FGO 伏線・謎解説ボット ✦
          </h1>
          <p className="text-blue-200/70 text-sm mt-1">
            第2部終章に向けた伏線・謎について質問できます（ネタバレ注意）
          </p>
        </div>
      </header>

      {/* Chat Area */}
      <main className="max-w-4xl mx-auto p-4 pb-32">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚜️</div>
            <h2 className="text-xl text-amber-300/90 mb-4">FGOの伏線について聞いてみよう</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
              {[
                "ビーストⅦって何？",
                "被検体:Eの正体は？",
                "白紙化地球の仕組みは？",
                "グランドサーヴァントについて教えて",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="p-3 bg-blue-900/40 hover:bg-blue-800/50 rounded-lg text-blue-100 text-sm text-left transition-colors border border-amber-500/30 hover:border-amber-400/50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] p-4 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-br-md shadow-lg shadow-amber-900/30"
                    : "bg-[#1a237e]/80 text-blue-50 rounded-bl-md border border-amber-500/30 shadow-lg shadow-blue-900/30"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#1a237e]/80 text-blue-50 p-4 rounded-2xl rounded-bl-md border border-amber-500/30">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0a1628]/95 border-t border-amber-500/40 p-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="FGOの伏線について質問してください..."
            className="flex-1 bg-[#1a237e]/60 text-white placeholder-blue-300/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 border border-amber-500/30"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed text-blue-900 font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-amber-900/30"
          >
            送信
          </button>
        </div>
      </div>
    </div>
  );
}
