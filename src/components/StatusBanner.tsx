import { cn } from '@/lib/utils';

interface StatusBannerProps {
  message: string;
  type?: 'info' | 'win' | 'draw' | 'waiting';
}

const StatusBanner = ({ message, type = 'info' }: StatusBannerProps) => {
  return (
    <div
      className={cn(
        'text-center py-3 px-6 rounded-2xl font-bold text-lg transition-all glass',
        type === 'win' && 'btn-success-gradient text-foreground animate-celebrate glow-green border-transparent',
        type === 'draw' && 'btn-warning-gradient text-warning-foreground glow-cyan border-transparent',
        type === 'waiting' && 'text-muted-foreground',
        type === 'info' && 'header-gradient text-foreground glow-cyan border-transparent',
      )}
    >
      {message}
    </div>
  );
};

export default StatusBanner;
