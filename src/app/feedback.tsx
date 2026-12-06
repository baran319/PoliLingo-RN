import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { FEEDBACK_FEATURES, submitGeneralFeedback, type FeedbackFeature } from '@/features/feedback/feedbackApi';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

const FEATURE_LABEL: Record<FeedbackFeature, string> = {
  guides: 'nav.guides',
  ai: 'nav.ai',
  buddy: 'nav.buddy',
  sos: 'nav.sos',
  city: 'city_guide.title',
  community: 'nav.community',
  services: 'services.title',
};

/** Uygulama içi geri bildirim: yıldız, en çok işe yarayan özellik, serbest metin. */
export default function FeedbackScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user, ready } = useAuthStore();
  const [rating, setRating] = useState(0);
  const [feature, setFeature] = useState<FeedbackFeature | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);

  if (ready && !user) return <Redirect href="/login" />;

  const send = async () => {
    if (!user) return;
    if (rating < 1) return setRatingError(t('feedback.rating_required'));
    setBusy(true);
    try {
      await submitGeneralFeedback(user.uid, rating, feature, message, i18n.language);
      showToast(t('feedback.thanks'));
      if (router.canGoBack()) router.back();
      else router.replace('/home');
    } catch (e) {
      showToast(t('feedback.error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <AppHeader title={t('feedback.title')} back showHome />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{t('feedback.rating_label')}</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              key={n}
              onPress={() => {
                setRating(n);
                setRatingError(null);
              }} hitSlop={4}
              accessibilityLabel={`${n}`}>
              <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={38} color="#F9A825" />
            </Pressable>
          ))}
        </View>
        <FormError text={ratingError} />

        <Text style={styles.label}>{t('feedback.feature_label')}</Text>
        <View style={styles.chips}>
          {FEEDBACK_FEATURES.map((f) => {
            const on = f === feature;
            return (
              <Pressable key={f} onPress={() => setFeature(on ? null : f)} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && { color: '#fff' }]}>{t(FEATURE_LABEL[f])}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{t('feedback.message_label')}</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder={t('feedback.message_hint')}
          placeholderTextColor={AppColors.textHint}
          maxLength={1000}
          multiline
          textAlignVertical="top"
          style={styles.input}
        />
        <Button title={t('feedback.send')} onPress={send} loading={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  label: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  stars: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  chipOn: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textPrimary },
  input: { height: 120, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, padding: 12, backgroundColor: AppColors.surface, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
});
