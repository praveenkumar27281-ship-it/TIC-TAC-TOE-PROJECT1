import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export interface TalkMessage {
  id: number;
  text: string;
  from: 'ai' | 'you';
}

interface Props {
  messages: TalkMessage[];
  enabled: boolean;
  onToggle: () => void;
}

const AITrashTalk = ({ messages, enabled, onToggle }: Props) => {
  const [open, setOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="glass rounded-2xl border border-border/30 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-foreground">🤖 AI Banter</span>
          <button
            onClick={onToggle}
            className={`text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border transition ${
              enabled
                ? 'bg-primary/20 border-primary/50 text-primary'
                : 'bg-muted/30 border-border/40 text-muted-foreground'
            }`}
          >
            {enabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="text-xs text-muted-foreground hover:text-foreground transition"
        >
          {open ? '▾' : '▸'}
        </button>
      </div>

      {open && (
        <div ref={scrollRef} className="h-28 overflow-y-auto p-3 space-y-2 text-sm">
          {!enabled && (
            <p className="text-muted-foreground text-center text-xs pt-6">
              Banter is muted. Turn ON to hear the AI's thoughts.
            </p>
          )}
          {enabled && messages.length === 0 && (
            <p className="text-muted-foreground text-center text-xs pt-6">
              The AI is warming up its insults...
            </p>
          )}
          {enabled && (
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: m.from === 'ai' ? -12 : 12, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${m.from === 'ai' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-1.5 rounded-2xl text-xs leading-snug ${
                      m.from === 'ai'
                        ? 'bg-primary/15 border border-primary/30 text-foreground rounded-bl-sm'
                        : 'bg-destructive/15 border border-destructive/30 text-foreground rounded-br-sm'
                    }`}
                  >
                    <span className="font-semibold mr-1 opacity-70">
                      {m.from === 'ai' ? '🤖' : '🧑'}
                    </span>
                    {m.text}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      )}
    </div>
  );
};

export default AITrashTalk;
