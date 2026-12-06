import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { errorBorder, FormError } from '@/components/FormError';
import { submitOutdatedInfo } from '@/features/feedback/feedbackApi';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

type Props = { visible: boolean; onClose: () => void; uid: string; guideId: string; guideTitle: string };

/** "Bu bilgi güncel değil mi? Bildir" penceresi. */
export function ReportOutdatedSheet({ visible, onClose, uid, guideId, guideTitle }: Props) {
  const { t, i18n } = useTranslation();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setError(null);
    onClose();
  };

  const send = async () => {
    if (!text.trim()) return setError(t('guides.report_required'));
    setError(null);
    setBusy(true);
    try {
      await submitOutdatedInfo(uid, guideId, text, i18n.language);
      setText('');
      onClose();
      showToast(t('guides.report_sent'));
    } catch (e) {
      // Pencere açıkken toast arkada kalır; sunucu hatası da pencerenin içinde gösterilir
      setError(t('guides.report_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable style={{ flex: 1 }} onPress={close} />
        <View style={styles.sheet}>
          <Text style={styles.title}>{t('guides.report_title')}</Text>
          <Text style={styles.sub}>{guideTitle}</Text>
          <TextInput
            value={text}
            onChangeText={(v) => {
              setText(v);
              if (error) setError(null);
            }}
            placeholder={t('guides.report_hint')}
            placeholderTextColor={AppColors.textHint}
            maxLength={1000}
            multiline
            textAlignVertical="top"
            style={[styles.input, !!error && errorBorder]}
          />
          <FormError text={error} />
          <Button title={t('guides.report_send')} onPress={send} loading={busy} />
          <Button title={t('common.cancel')} variant="outline" onPress={close} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: AppColors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  title: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  sub: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  input: { height: 110, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, padding: 12, backgroundColor: AppColors.background, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
});
