import { Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  muted: boolean;
  onToggle: () => void;
}

const SoundToggle = ({ muted, onToggle }: Props) => (
  <motion.button
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    onClick={onToggle}
    aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
    className="p-2 rounded-full bg-card/70 border border-border/40 text-foreground hover:brightness-125 transition"
  >
    {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
  </motion.button>
);

export default SoundToggle;
