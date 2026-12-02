import { AppColors } from '@/theme';

/** Flutter community_screen.dart sahte verisi (sabit İngilizce metinler). */
export type Post = { author: string; initials: string; color: string; time: string; content: string; likes: number; comments: number; tag: string; tagColor: string; liked: boolean };
export type CommunityEvent = { title: string; date: string; location: string; attendees: number; emoji: string; color: string };
export type Group = { name: string; members: number; emoji: string; desc: string; color: string; joined: boolean };

export const POSTS: Post[] = [
  { author: 'Sarah M.', initials: 'SM', color: '#6C3FFB', time: '2h ago', likes: 34, comments: 12, tag: 'Residence', tagColor: AppColors.primary, liked: false,
    content: 'Just got my residence permit approved! It took exactly 3 weeks. The appointment was at Fatih immigration office. The staff were very helpful 🎉' },
  { author: 'Ahmed K.', initials: 'AK', color: '#00ACC1', time: '5h ago', likes: 28, comments: 8, tag: 'Banking', tagColor: AppColors.secondary, liked: true,
    content: 'Quick tip: Garanti BBVA opened my account in just 45 minutes with only my passport + tax number. Way faster than I expected. Highly recommend them for internationals!' },
  { author: 'Maria L.', initials: 'ML', color: '#2E7D32', time: '1d ago', likes: 15, comments: 23, tag: 'Health', tagColor: AppColors.sosColor, liked: false,
    content: 'Does anyone know if the Cerrahpaşa hospital has English-speaking doctors? I need to see a specialist and my Turkish is very basic 😅' },
  { author: 'Lena V.', initials: 'LV', color: '#FF6F00', time: '2d ago', likes: 67, comments: 19, tag: 'City Life', tagColor: AppColors.communityColor, liked: false,
    content: "Istanbul is incredible! Just did the Bosphorus cruise for the first time. If you haven't done it yet - it's only 25 TL and the views are amazing. Perfect for getting to know the city 🌊" },
];

export const EVENTS: CommunityEvent[] = [
  { title: 'Language Exchange Night', date: 'Sat, Oct 25 • 19:00', location: 'Kadıköy Cultural Center, Istanbul', attendees: 47, emoji: '🗣️', color: AppColors.aiColor },
  { title: 'Erasmus Welcome Party', date: 'Sun, Oct 26 • 20:00', location: 'Bogazici University Campus', attendees: 120, emoji: '🎉', color: AppColors.communityColor },
  { title: 'Turkish Cooking Class', date: 'Wed, Oct 29 • 15:00', location: 'Beyoğlu, Istanbul', attendees: 18, emoji: '🍽️', color: AppColors.guidesColor },
  { title: 'Bosphorus Boat Tour', date: 'Sat, Nov 1 • 10:00', location: 'Eminönü Pier, Istanbul', attendees: 35, emoji: '⛵', color: AppColors.secondary },
];

export const GROUPS: Group[] = [
  { name: 'Istanbul Students', members: 1240, emoji: '🏙️', desc: 'General group for all students in Istanbul', color: AppColors.primary, joined: true },
  { name: 'Erasmus Turkey', members: 890, emoji: '🇪🇺', desc: 'Erasmus exchange students across Turkey', color: AppColors.aiColor, joined: true },
  { name: 'Arabic Speakers 🇸🇦', members: 456, emoji: '🌙', desc: 'Community for Arabic-speaking students', color: AppColors.secondary, joined: false },
  { name: 'Ankara Students', members: 620, emoji: '🏛️', desc: 'Students based in the capital Ankara', color: AppColors.guidesColor, joined: false },
  { name: 'Football League', members: 180, emoji: '⚽', desc: 'Weekly football matches for international students', color: AppColors.communityColor, joined: false },
];
