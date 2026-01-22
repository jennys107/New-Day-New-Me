
import { ChapterSize } from './types';

export const COLORS = {
  bg: '#FDF7ED',
  navy: '#212344',
  teal: '#87A99C',
  pink: '#EFA7B4',
  white: '#FFFFFF'
};

export const THEME_COLORS = [
  { name: 'Soft Pink', value: '#EFA7B4' },
  { name: 'Muted Teal', value: '#87A99C' },
  { name: 'Deep Navy', value: '#212344' },
  { name: 'Creamy White', value: '#FDF7ED' },
  { name: 'Golden Sun', value: '#F9D98C' }
];

export const CHAPTER_OPTIONS: { size: ChapterSize; label: string; description: string }[] = [
  { size: 3, label: "3 Days", description: "A teeny-tiny start. Just a few wiggles." },
  { size: 5, label: "5 Days", description: "A gentle rhythm. Like a morning stretch." },
  { size: 7, label: "Weekly", description: "A steady little path. No rush, just moving." },
  { size: 10, label: "Monthly", description: "A real deep dive into simply showing up." }
];

export const REASSURANCES = [
  "This counts. It really, truly does.",
  "You showed up! High five!",
  "Quiet progress is still progress.",
  "Simply existing is quite enough today.",
  "Look at you go, tiny step by tiny step.",
  "Be kind to your wobbly lines today.",
  "There is no hurry in our cozy corner.",
  "Each small act is a high-five for your future self.",
  "Your pace is a masterpiece.",
  "Tiny victories are the best flavor of victory.",
  "You're doing great, even if you just blinked today.",
  "Psst... you're doing better than you think."
];

export const SUCCESS_FEEDBACK = [
  "Magnificent!",
  "Bunny-approved!",
  "Hooray for you!",
  "Stellar work!",
  "Look at that sparkle!",
  "You're a tiny-win wizard!",
  "Gently done!",
  "Absolutely smashing."
];

export const COMPLETION_PHRASES = [
  "Focus complete! You're a star.",
  "A masterpiece of showing up.",
  "You held space for this. How lovely.",
  "Tiny victory secured! Hooray!",
  "Look at that! You saw it through.",
  "A quiet accomplishment for the books."
];
