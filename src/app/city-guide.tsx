import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/placeholder/ComingSoon';

export default function CityGuideScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('city_guide.title')} emoji="🏙️" back />;
}
