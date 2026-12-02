import { Linking, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppHeader } from '@/components/AppHeader';
import { CITY_INFOS, normalizeCity } from '@/data/cities';
import { CityPickerSheet } from '@/features/cityGuide/CityPickerSheet';
import { ResourceCard, SectionHeader } from '@/features/cityGuide/ResourceCard';
import { StudentSpotsSection } from '@/features/cityGuide/StudentSpotsSection';
import { useUserDoc } from '@/features/home/useUserDoc';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

export default function CityGuideScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useUserDoc(user?.uid);
  const [selected, setSelected] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const profileCity = typeof profile?.city === 'string' ? profile.city.trim() : '';
  const university = typeof profile?.university === 'string' ? profile.university.trim() : '';
  const city = selected ?? (profileCity || 'İstanbul');
  const info = CITY_INFOS.find((c) => normalizeCity(c.name) === normalizeCity(city));

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showToast(t('city_guide.link_error'));
    }
  };
  const openMapQuery = (q: string) => openLink(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`);
  const openMapSearch = (place: string) => openMapQuery([university, place, city, 'Türkiye'].filter(Boolean).join(' '));

  const mapAction = t('city_guide.open_map');

  return (
    <View style={styles.screen}>
      <AppHeader title={t('city_guide.title')} back showHome />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={{ fontSize: 34 }}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>{t('city_guide.your_city')}</Text>
            <Text style={styles.heroCity}>{city}</Text>
          </View>
        </View>

        <Pressable onPress={() => setPickerOpen(true)} style={styles.picker}>
          <Ionicons name="search" size={22} color={AppColors.primary} />
          <Text style={styles.pickerCity}>{city}</Text>
          <Text style={styles.pickerChange}>{t('city_guide.change_city')}</Text>
        </Pressable>

        <SectionHeader icon="bus-outline" title={t('city_guide.transport')} />
        <ResourceCard
          icon="train-outline"
          title={info?.transportName ?? t('city_guide.local_transport')}
          description={
            info
              ? t('city_guide.transport_desc', { city: t(`city_guide.cities.${info.translationKey}`), provider: info.transportName })
              : t('city_guide.local_transport_desc', { city })
          }
          onPress={info ? () => openLink(info.transportUrl) : undefined}
        />

        <SectionHeader icon="business-outline" title={t('city_guide.official_services')} />
        <ResourceCard icon="globe-outline" title={t('city_guide.egov_title')} description={t('city_guide.egov_desc')} onPress={() => openLink('https://www.turkiye.gov.tr/')} />
        <ResourceCard icon="document-text-outline" title={t('city_guide.residence_title')} description={t('city_guide.residence_desc')} onPress={() => openLink('https://e-ikamet.goc.gov.tr/')} />

        <SectionHeader icon="school-outline" title={t('city_guide.student_life')} />
        <ResourceCard icon="headset-outline" title={t('city_guide.international_office')} description={t('city_guide.international_office_desc')} actionLabel={mapAction} onPress={() => openMapSearch('international student office')} />
        <ResourceCard icon="school" title={t('city_guide.student_affairs')} description={t('city_guide.student_affairs_desc')} actionLabel={mapAction} onPress={() => openMapSearch('university student affairs')} />
        <ResourceCard icon="restaurant-outline" title={t('city_guide.student_dining')} description={t('city_guide.student_dining_desc')} actionLabel={mapAction} onPress={() => openMapSearch('university student cafeteria')} />
        <ResourceCard icon="bed-outline" title={t('city_guide.student_housing')} description={t('city_guide.student_housing_desc')} actionLabel={mapAction} onPress={() => openMapSearch('student dormitory')} />

        <StudentSpotsSection city={city} onOpenMap={openMapQuery} />

        <SectionHeader icon="medkit-outline" title={t('city_guide.emergency')} />
        <ResourceCard icon="call-outline" title={t('city_guide.emergency_number')} description={t('city_guide.emergency_desc')} onPress={() => openLink('tel:112')} />

        <Text style={styles.disclaimer}>{t('city_guide.disclaimer')}</Text>
      </ScrollView>

      <CityPickerSheet
        visible={pickerOpen}
        current={city}
        onSelect={(c) => {
          setSelected(c);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 22, paddingBottom: 40 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, borderRadius: 22, backgroundColor: 'rgba(30,136,229,0.12)', borderWidth: 1, borderColor: 'rgba(30,136,229,0.25)' },
  heroLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  heroCity: { fontFamily: FontFamily.extraBold, fontSize: 22, color: AppColors.textPrimary, marginTop: 4 },
  picker: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  pickerCity: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 15, color: AppColors.textPrimary },
  pickerChange: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
  disclaimer: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18, color: AppColors.textSecondary },
});
