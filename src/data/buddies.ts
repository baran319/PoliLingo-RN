import { AppColors } from '@/theme';

export type Buddy = {
  id: string;
  name: string;
  initials: string;
  university: string;
  country: string;
  countryFlag: string;
  languages: string[];
  interests: string[];
  isVerified: boolean;
  rating: number;
  helped: number;
  bio: string;
  avatarColor: string;
  /** Örnek müsaitlik: buddy'nin her gün randevu verebildiği saatler (yerel saat, saat başı). */
  availableHours: number[];
};

// Flutter buddy_screen.dart `mockBuddies` ile aynı (backend yok, yerel örnek veri).
export const BUDDIES: Buddy[] = [
  {
    id: '1',
    name: 'Mert Yıldız',
    initials: 'MY',
    university: 'Istanbul University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Arabic'],
    interests: ['Photography', 'Football', 'Travel'],
    isVerified: true,
    rating: 4.9,
    helped: 34,
    bio:
      'Hi! I am a 4th year engineering student. I love helping international students settle in Istanbul. Ask me anything about residence permits, student life or Istanbul hidden gems!',
    avatarColor: AppColors.primary,
    availableHours: [17, 18, 19, 20],
  },
  {
    id: '2',
    name: 'Zeynep Ak',
    initials: 'ZA',
    university: 'Bogazici University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'French', 'German'],
    interests: ['Languages', 'Music', 'Cooking'],
    isVerified: true,
    rating: 4.8,
    helped: 52,
    bio:
      'Language enthusiast and 3rd year linguistics student. I can help you with Turkish bureaucracy, university registration, and making local friends!',
    avatarColor: AppColors.secondary,
    availableHours: [9, 10, 11, 12, 13],
  },
  {
    id: '3',
    name: 'Emre Demir',
    initials: 'ED',
    university: 'METU',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Russian'],
    interests: ['Technology', 'Gaming', 'Coffee'],
    isVerified: true,
    rating: 4.7,
    helped: 28,
    bio:
      'Software engineering student and tech enthusiast. I can help with university enrollment, finding apartments, and navigating Ankara city life.',
    avatarColor: '#6C3FFB',
    availableHours: [13, 14, 15, 16, 17],
  },
  {
    id: '4',
    name: 'Ayşe Kaya',
    initials: 'AK',
    university: 'Hacettepe University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Spanish'],
    interests: ['Art', 'Hiking', 'Yoga'],
    isVerified: false,
    rating: 4.6,
    helped: 15,
    bio:
      'Medical student passionate about helping others. I can guide you through health insurance registration and finding English-speaking doctors.',
    avatarColor: '#FF6F00',
    availableHours: [10, 11, 15, 16, 19, 20],
  },
];

export function findBuddy(id: string): Buddy | undefined {
  return BUDDIES.find((b) => b.id === id);
}
