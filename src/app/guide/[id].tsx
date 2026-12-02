import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/placeholder/ComingSoon';
import { contentKey, findGuide } from '@/data/guides';

export default function GuideDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = findGuide(id);
  const title = guide ? t(`guide_content.${contentKey(guide.id)}.title`) : t('nav.guides');
  return <ComingSoon title={title} emoji={guide?.emoji ?? '📚'} back />;
}
