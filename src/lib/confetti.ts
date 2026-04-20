import confetti from 'canvas-confetti';

export function fireWinConfetti() {
  const duration = 1200;
  const end = Date.now() + duration;

  const colors = ['#22d3ee', '#a855f7', '#ec4899', '#facc15', '#10b981'];

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.7 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();

  confetti({
    particleCount: 120,
    spread: 100,
    origin: { y: 0.6 },
    colors,
  });
}
