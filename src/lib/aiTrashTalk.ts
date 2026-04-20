// Sarcastic AI banter lines for single-player mode.
export type TalkEvent = 'start' | 'aiMove' | 'humanMove' | 'aiWin' | 'humanWin' | 'draw' | 'humanBlunder';

const lines: Record<TalkEvent, string[]> = {
  start: [
    "Oh, another challenger. How thrilling. 🥱",
    "Let's see how badly this goes for you.",
    "I'll go easy on you. (I won't.)",
  ],
  aiMove: [
    "Calculated. Predictable. Yawn.",
    "Did you even see that coming?",
    "I'm playing chess while you play checkers.",
    "Hmm, what would a human do? The opposite of that.",
    "Beep boop. Pain incoming.",
  ],
  humanMove: [
    "Bold move. Wrong, but bold.",
    "Interesting choice. Interesting in a sad way.",
    "Are you... trying? Just checking.",
    "I'm pretending that was strategic. You're welcome.",
  ],
  humanBlunder: [
    "Oh no. Oh nooo. That was rough.",
    "I felt that one in my circuits.",
    "Even my random number generator winced.",
  ],
  aiWin: [
    "GG. Or as you call it: skill issue.",
    "Another win for the silicon gods. 🤖",
    "Don't cry. Okay, cry a little.",
  ],
  humanWin: [
    "Wait, what? Recalculating reality...",
    "Fine. Enjoy this. It won't happen again.",
    "I let you win. Definitely. Yep.",
  ],
  draw: [
    "A draw. The participation trophy of games.",
    "Mediocrity, achieved together.",
    "Neither of us won. But spiritually, I did.",
  ],
};

export function pickLine(event: TalkEvent): string {
  const arr = lines[event];
  return arr[Math.floor(Math.random() * arr.length)];
}
