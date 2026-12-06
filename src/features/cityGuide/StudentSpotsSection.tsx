import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, onSnapshot, query, serverTimestamp, Timestamp, where } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useServices } from '@/features/services/servicesApi';
import { db } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { dateLabel, SpotSuggestionSheet, type SpotSuggestion } from './SpotSuggestionSheet';

type Spot = { id: string; name: string; category: string; address: string; rating: number; visitDate: Date | null };
type State = { city: string; spots: Spot[] | null; error: boolean };

type Props = { city: string; onOpenMap: (query: string) => void };

/** Flutter StudentSpotsSection: student_spots canlı listesi + öneri formu. */
export function StudentSpotsSection({ city, onOpenMap }: Props) {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const { data: services } = useServices(true);
  const localHelp = services?.find((s) => s.category === 'city') ?? null;
  const [state, setState] = useState<State>({ city: '', spots: null, error: false });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const q = query(collection(db, 'student_spots'), where('city', '==', city));
    return onSnapshot(
      q,
      (snap) => {
        const spots = snap.docs.map((d) => {
          const data = d.data();
          const visited = data.visitedAt;
          return {
            id: d.id,
            name: typeof data.name === 'string' ? data.name : '',
            category: typeof data.category === 'string' ? data.category : 'other',
            address: typeof data.address === 'string' ? data.address : '',
            rating: typeof data.rating === 'number' ? data.rating : 0,
            visitDate: visited instanceof Timestamp ? visited.toDate() : null,
          } satisfies Spot;
        });
        spots.sort((a, b) => (b.visitDate?.getTime() ?? 0) - (a.visitDate?.getTime() ?? 0));
        setState({ city, spots, error: false });
      },
      () => setState({ city, spots: null, error: true }),
    );
  }, [city]);

  // Şehir değişince eski şehrin listesini gösterme (yükleniyor durumuna dön)
  const current = state.city === city ? state : { city, spots: null, error: false };

  const openSheet = () => {
    if (!user) {
      showToast(t('student_spots.sign_in_required'));
      return;
    }
    setSheetOpen(true);
  };

  const submit = async (s: SpotSuggestion) => {
    setSheetOpen(false);
    try {
      await addDoc(collection(db, 'student_spots'), {
        city,
        name: s.name,
        category: s.category,
        address: s.address,
        rating: s.rating,
        visitedAt: Timestamp.fromDate(s.visitedAt),
        createdAt: serverTimestamp(),
      });
      showToast(t('student_spots.submitted'));
    } catch (e) {
      const err = e as { message?: string; code?: string };
      showToast(t('student_spots.submit_error', { error: err.message ?? err.code ?? '' }));
    }
  };

  return (
    <View>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{t('student_spots.title')}</Text>
        <Pressable onPress={openSheet} style={styles.suggest} hitSlop={6}>
          <Ionicons name="add-circle-outline" size={18} color={AppColors.primary} />
          <Text style={styles.suggestText}>{t('student_spots.suggest')}</Text>
        </Pressable>
      </View>
      <Text style={styles.disclaimer}>{t('student_spots.disclaimer')}</Text>
      <View style={{ height: 10 }} />

      {current.error ? (
        <Notice text={t('student_spots.load_error')} />
      ) : current.spots === null ? (
        <ActivityIndicator color={AppColors.primary} style={{ marginVertical: 16 }} />
      ) : current.spots.length === 0 ? (
        <Notice text={t('student_spots.empty')} />
      ) : (
        <View style={{ gap: 10 }}>
          {current.spots.map((s) => {
            const recent = s.visitDate ? (now - s.visitDate.getTime()) / 86400000 <= 60 : false;
            const tone = recent ? AppColors.success : AppColors.warning;
            return (
              <View key={s.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Ionicons name="location-outline" size={24} color={AppColors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{s.name}</Text>
                    <Text style={styles.category}>{t(`student_spots.categories.${s.category}`)}</Text>
                  </View>
                  <Ionicons name="star" size={22} color="#F9A825" />
                  <Text style={styles.name}>{s.rating.toFixed(1)}</Text>
                </View>
                <Text style={styles.indiv}>{t('student_spots.individual_rating')}</Text>
                {s.address ? <Text style={styles.address}>{s.address}</Text> : null}
                {s.visitDate ? (
                  <View style={styles.visit}>
                    <Ionicons name="refresh-outline" size={16} color={tone} />
                    <Text style={[styles.visitText, { color: tone }]}>{t('student_spots.last_visited', { date: dateLabel(s.visitDate) })}</Text>
                  </View>
                ) : null}
                <View style={styles.actions}>
                  {localHelp ? (
                    <Pressable onPress={() => router.push({ pathname: '/services/[id]', params: { id: localHelp.id } })} style={styles.mapBtn} hitSlop={6}>
                      <Ionicons name="people-outline" size={18} color={AppColors.primary} />
                      <Text style={styles.suggestText}>{t('services.local_assist')}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => onOpenMap(`${s.name} ${s.address} ${city} Türkiye`)} style={styles.mapBtn} hitSlop={6}>
                    <Ionicons name="map-outline" size={18} color={AppColors.primary} />
                    <Text style={styles.suggestText}>{t('city_guide.open_map')}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <SpotSuggestionSheet visible={sheetOpen} onSubmit={submit} onClose={() => setSheetOpen(false)} />
    </View>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontFamily: FontFamily.bold, fontSize: 17, color: AppColors.textPrimary },
  suggest: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
  suggestText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
  disclaimer: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textSecondary },
  card: { backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  category: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 4 },
  indiv: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint, marginTop: 4 },
  address: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, marginTop: 8 },
  visit: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  visitText: { fontFamily: FontFamily.semiBold, fontSize: 12 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  notice: { backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border, padding: 14 },
  noticeText: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
});
