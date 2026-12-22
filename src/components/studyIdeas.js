import { Box, Languages, Headphones } from 'lucide-react';

export const activities = [
  { name: 'Spatial', Icon: Box, measures: 'Shapes, movement and position', detail: '15 questions per set', minutes: '45 to 65', mode: 'watching a visual explanation',
    leads: 'If this is your highest score, study starts with videos and main ideas.',
    tip: 'Draw a diagram', practice: 'Sketch the main idea from memory. Label the parts, then check your diagram against the lesson.' },
  { name: 'Linguistic', Icon: Languages, measures: 'Word meanings and how words connect', detail: '25 questions', minutes: '30', mode: 'reading a written explanation',
    leads: 'If this is your highest score, study starts with a written explanation.',
    tip: 'Teach it in your own words', practice: 'Close the book and explain the topic to a friend in three sentences. Look up any words you got stuck on.' },
  { name: 'Musical', Icon: Headphones, measures: 'Timing, melody and small changes in sound', detail: '20 questions', minutes: '30', mode: 'following a song',
    leads: 'If this is your highest score, study starts with a sing-along.',
    tip: 'Make a rhythm', practice: 'Choose three key terms and clap a beat as you say them. Try recalling the terms later using just the beat.' },
];
