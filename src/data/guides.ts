import { AppColors } from '@/theme';

/** Rehberlerin resmî kaynak bağlantıları en son bu tarihte elle kontrol edildi (gg.aa.yyyy). Kontrol edince güncelle. */
export const GUIDES_LAST_VERIFIED = '06.12.2026';

export type GuideStep = { title: string; description: string };
export type GuideResource = { title: string; url: string };

// Flutter guides_screen.dart `mockGuides` ile aynı veri. title/description/steps/documents/duration/sources İngilizce yedek metindir;
// ekranda gösterilen metinler `guide_content.<contentKey>.*` anahtarlarından gelir (title, description, step_N, step_N_desc, doc_N, duration, source_N);
// anahtarı olmayan rehber/dil bu İngilizce metne düşer. Belge sırası değişmemeli: ilerleme dizin sırasıyla kaydedilir.
export type Guide = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: 'residence' | 'banking' | 'education' | 'health' | 'transport';
  color: string;
  bgColor: string;
  duration: string;
  documents: string[];
  steps: GuideStep[];
  sources: GuideResource[];
};

export const GUIDES: Guide[] = [
  {
    id: '1',
    title: 'Residence Permit',
    description: 'Get your ikamet izni to legally live in Turkey',
    emoji: '🏠',
    category: 'residence',
    color: AppColors.primary,
    bgColor: AppColors.surfaceVariant,
    duration: '2–4 weeks',
    documents: [
      'Valid passport + copies of all pages',
      '4 biometric photos (white background)',
      'Proof of address (Adrese Dayalı Nüfus)',
      'Health insurance certificate',
      'Bank statement (last 3 months)',
      'Filled application form',
    ],
    steps: [
      { title: 'Get a tax number', description: 'Visit any Vergi Dairesi with your passport. It\'s free and takes 5 minutes.' },
      { title: 'Get health insurance', description: 'Purchase private health insurance valid in Turkey (e.g., Güneş Sigorta, Allianz).' },
      { title: 'Register your address', description: 'Go to the local Muhtarlık with your passport and rental contract to register your address.' },
      { title: 'Schedule appointment online', description: 'Visit e-ikamet.goc.gov.tr and book your appointment at the nearest immigration office.' },
      { title: 'Prepare your documents', description: 'Gather all required documents. Make copies of your passport pages.' },
      { title: 'Attend appointment', description: 'Attend the appointment with your documents. Check the current fee and appointment instructions on the official website.' },
    ],
    sources: [
      { title: 'e-İkamet residence permit application', url: 'https://e-ikamet.goc.gov.tr/' },
      { title: 'Directorate of Migration Management', url: 'https://www.goc.gov.tr/' },
    ],
  },
  {
    id: '2',
    title: 'Bank Account Opening',
    description: 'Open a Turkish bank account for daily transactions',
    emoji: '🏦',
    category: 'banking',
    color: AppColors.secondary,
    bgColor: AppColors.buddyColorLight,
    duration: '1 day',
    documents: [
      'Valid passport',
      'Turkish tax number (Vergi No)',
      'Turkish phone number',
      'Residence permit or valid visa',
    ],
    steps: [
      { title: 'Get a tax number', description: 'Visit any Vergi Dairesi. It\'s free and takes 5 minutes with your passport.' },
      { title: 'Get a Turkish SIM card', description: 'Buy a SIM from Turkcell, Vodafone, or Türk Telekom with your passport.' },
      { title: 'Visit a bank branch', description: 'Ask your chosen bank which documents it currently accepts for international students.' },
      { title: 'Set up internet banking', description: 'Activate your mobile app with your Turkish phone number.' },
    ],
    sources: [
      { title: 'Banks Association of Türkiye', url: 'https://www.tbb.org.tr/' },
      { title: 'Banking Regulation and Supervision Agency', url: 'https://www.bddk.org.tr/' },
      { title: 'Revenue Administration (Gelir İdaresi Başkanlığı)', url: 'https://www.gib.gov.tr/' },
    ],
  },
  {
    id: '3',
    title: 'University Registration',
    description: 'Complete your enrollment and get your student documents',
    emoji: '🎓',
    category: 'education',
    color: AppColors.guidesColor,
    bgColor: AppColors.guidesColorLight,
    duration: '1–2 days',
    documents: [
      'Admission or acceptance letter',
      'Passport and copies',
      'Education documents requested by your university',
      'Residence/visa documents if requested',
    ],
    steps: [
      { title: 'Check the university’s enrollment instructions', description: 'Follow the dates and document list published by your own university.' },
      { title: 'Prepare and submit the requested documents', description: 'Submit documents through the stated online system or Student Affairs Office.' },
      { title: 'Confirm enrollment and get your student number', description: 'Ask the university how to access the student portal and enrollment certificate.' },
      { title: 'Ask about student card collection', description: 'Check your university’s instructions for student ID application and collection.' },
    ],
    sources: [
      { title: 'Council of Higher Education (YÖK)', url: 'https://www.yok.gov.tr/' },
    ],
  },
  {
    id: '4',
    title: 'SGK Health Registration',
    description: 'Register for Turkish social security & health insurance',
    emoji: '🏥',
    category: 'health',
    color: AppColors.sosColor,
    bgColor: AppColors.sosColorLight,
    duration: '1 week',
    documents: [
      'Passport',
      'Residence permit',
      'University enrollment document',
      'Tax number',
    ],
    steps: [
      { title: 'Check eligibility', description: 'Eligibility and application deadlines can vary. Confirm your situation with SGK or your university.' },
      { title: 'Visit your university health center', description: 'Ask about SGK student registration at the health center or student affairs.' },
      { title: 'Submit application', description: 'Fill the SGK registration form with your university\'s support.' },
      { title: 'Get your SGK number', description: 'Ask how to verify your registration and which health services are covered.' },
    ],
    sources: [
      { title: 'Social Security Institution (SGK)', url: 'https://www.sgk.gov.tr/' },
      { title: 'Directorate of Migration Management', url: 'https://www.goc.gov.tr/' },
    ],
  },
  {
    id: '5',
    title: 'Istanbul Kart (Transport Card)',
    description: 'Set up your public transport card',
    emoji: '🚇',
    category: 'transport',
    color: AppColors.accent,
    bgColor: AppColors.communityColorLight,
    duration: '30 minutes',
    documents: [
      'Student ID (for blue student card)',
      'Passport',
      'Payment method accepted by the card issuer',
    ],
    steps: [
      { title: 'Buy Istanbul Kart', description: 'Check current card types and prices through Istanbulkart’s official channels.' },
      { title: 'Apply for student discount', description: 'Check current eligibility and application requirements on the official Istanbulkart website.' },
      { title: 'Top up & start using', description: 'Use official top-up channels and check current fares before travelling.' },
    ],
    sources: [
      { title: 'Istanbulkart official website', url: 'https://www.istanbulkart.istanbul/' },
      { title: 'Istanbul Metropolitan Municipality', url: 'https://www.ibb.istanbul/' },
    ],
  },
];

/** Flutter GuideModel.progressKey */
export function progressKey(id: string): string {
  switch (id) {
    case '1': return 'residencePermit';
    case '2': return 'bankAccount';
    case '3': return 'universityRegistration';
    default: return `guide_${id}`;
  }
}

/** Flutter GuideModel.contentKey: çeviri dosyasındaki `guide_content.<key>` */
export function contentKey(id: string): string {
  switch (id) {
    case '1': return 'residence';
    case '2': return 'bank';
    case '3': return 'university';
    case '4': return 'health';
    case '5': return 'transport';
    default: return id;
  }
}

export function findGuide(id: string): Guide | undefined {
  return GUIDES.find((g) => g.id === id);
}
