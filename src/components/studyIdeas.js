import { Box, Languages, Headphones } from 'lucide-react';

export const activities = [
  { name: 'Spatial', Icon: Box, description: 'Think in pictures and shapes.', detail: '3 sets · 15 questions per set', minutes: '45–65',
    tip: 'Draw a diagram', practice: 'Sketch the main idea from memory. Label the parts, then check your diagram against the lesson.' },
  { name: 'Linguistic', Icon: Languages, description: 'Connect words and meanings.', detail: '25 questions', minutes: 30,
    tip: 'Teach it in your own words', practice: 'Close the book and explain the topic to a friend in three sentences. Look up any words you got stuck on.' },
  { name: 'Musical', Icon: Headphones, description: 'Listen for patterns in sound.', detail: '20 questions', minutes: 30,
    tip: 'Make a rhythm', practice: 'Choose three key terms and clap a beat as you say them. Try recalling the terms later using just the beat.' },
];
