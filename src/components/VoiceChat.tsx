import { Mic, MicOff, PhoneOff, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useVoiceChat } from '@/hooks/useVoiceChat';

interface Props {
  roomCode: string;
  peerId: string;
}

const VoiceChat = ({ roomCode, peerId }: Props) => {
  const { enabled, connected, muted, error, start, stop, toggleMute, remoteAudioRef } =
    useVoiceChat(roomCode, peerId);

  return (
    <div className="glass rounded-2xl border border-border/30 px-3 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-bold text-foreground">🎙️ Voice</span>
        {enabled ? (
          <span
            className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border ${
              connected
                ? 'bg-success/20 border-success/50 text-success animate-pulse'
                : 'bg-warning/20 border-warning/50 text-warning'
            }`}
          >
            {connected ? 'Live' : 'Connecting…'}
          </span>
        ) : (
          <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border bg-muted/30 border-border/40 text-muted-foreground">
            Off
          </span>
        )}
        {error && (
          <span className="text-[10px] text-destructive truncate">{error}</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {enabled && (
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={toggleMute}
            aria-label={muted ? 'Unmute mic' : 'Mute mic'}
            className={`p-2 rounded-full border transition ${
              muted
                ? 'bg-destructive/20 border-destructive/50 text-destructive'
                : 'bg-primary/20 border-primary/50 text-primary'
            }`}
          >
            {muted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          </motion.button>
        )}
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={enabled ? stop : start}
          aria-label={enabled ? 'Hang up' : 'Start voice chat'}
          className={`p-2 rounded-full border transition ${
            enabled
              ? 'bg-destructive/20 border-destructive/50 text-destructive'
              : 'bg-success/20 border-success/50 text-success'
          }`}
        >
          {enabled ? <PhoneOff className="size-4" /> : <Phone className="size-4" />}
        </motion.button>
      </div>

      {/* Hidden audio element for remote stream */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />
    </div>
  );
};

export default VoiceChat;
