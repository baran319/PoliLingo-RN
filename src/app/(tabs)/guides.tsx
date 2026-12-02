import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/placeholder/ComingSoon';

export default function Screen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('nav.guides')} emoji="📚" />;
}
