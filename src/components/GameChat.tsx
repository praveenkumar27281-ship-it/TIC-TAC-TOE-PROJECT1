import { useState } from 'react';

interface Message {
  text: string;
  sender: string;
  time: string;
}

const GameChat = ({ playerName }: { playerName: string }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      { text: input.trim(), sender: playerName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setInput('');
  };

  return (
    <div className="w-full max-w-[320px] mx-auto mt-4 bg-card/60 rounded-xl border border-border/30 overflow-hidden">
      <div className="h-24 overflow-y-auto p-2 space-y-1 text-xs">
        {messages.length === 0 && (
          <p className="text-muted-foreground text-center pt-4">No messages yet</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className="flex gap-1">
            <span className="font-semibold text-accent">{m.sender}:</span>
            <span className="text-foreground">{m.text}</span>
          </div>
        ))}
      </div>
      <div className="flex border-t border-border/30">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none"
        />
        <button
          onClick={sendMessage}
          className="px-4 py-2 btn-primary-gradient text-foreground font-semibold text-sm hover:brightness-110 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default GameChat;
