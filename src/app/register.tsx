import { Ionicons } from '@expo/vector-icons';
import { FirebaseError } from 'firebase/app';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { SearchablePickerSheet } from '@/components/SearchablePickerSheet';
import { TextField } from '@/components/TextField';
import { authErrorKey, register, updateProfilePhoto } from '@/features/auth/authService';
import { auth } from '@/lib/firebase';
import { COUNTRIES } from '@/data/countries';
import { UNIVERSITIES, type UniversityOption } from '@/data/universities';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily, Radius } from '@/theme';

type Errors = Partial<Record<'firstName' | 'lastName' | 'email' | 'password' | 'city', string>>;

export default function RegisterScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [obscure, setObscure] = useState(true);
  const [university, setUniversity] = useState<UniversityOption>(UNIVERSITIES[0]);
  const [city, setCity] = useState(UNIVERSITIES[0].city);
  const [country, setCountry] = useState('Germany');
  const [photo, setPhoto] = useState<{ uri: string; mimeType: string } | null>(null);
  const [picker, setPicker] = useState<'university' | 'country' | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const pickPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsEditing: false,
      });
      if (res.canceled || !res.assets[0]) return;
      const a = res.assets[0];
      setPhoto({ uri: a.uri, mimeType: a.mimeType ?? 'image/jpeg' });
    } catch {
      showToast(t('auth.gallery_error'));
    }
  };

  const onRegister = async () => {
    const next: Errors = {};
    if (!firstName.trim()) next.firstName = t('auth.enter_first_name');
    if (!lastName.trim()) next.lastName = t('auth.enter_last_name');
    if (!email.trim() || !email.includes('@')) next.email = t('auth.invalid_email');
    if (password.length < 6) next.password = t('auth.password_min');
    if (!city.trim()) next.city = t('auth.city_required');
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await register({
        firstName,
        lastName,
        email,
        password,
        country,
        university: university.name,
        city: city.trim(),
      });
      if (photo) {
        try {
          const blob = await (await fetch(photo.uri)).blob();
          await updateProfilePhoto(blob, photo.mimeType);
        } catch (e) {
          const msg = e instanceof FirebaseError ? (e.message || e.code) : String(e);
          showToast(t('auth.upload_photo_error', { error: msg }));
        }
      }
      router.replace('/home');
    } catch (e) {
      if (e instanceof FirebaseError && e.code.startsWith('auth/')) {
        showToast(t(authErrorKey(e.code)));
      } else if (e instanceof FirebaseError) {
        // Hesap açıldı ama Firestore profili yazılamadı (Flutter ile aynı davranış)
        showToast(t('auth.profile_save_error', { error: e.message || e.code }));
        if (auth.currentUser) router.replace('/home');
      } else {
        showToast(t('auth.account_create_failed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const selectField = (text: string, onPress: () => void) => (
    <Pressable onPress={onPress} disabled={loading} style={styles.select}>
      <Text style={styles.selectText}>{text}</Text>
      <Ionicons name="search" size={20} color={AppColors.textSecondary} />
    </Pressable>
  );
  const label = (s: string) => <Text style={styles.label}>{s}</Text>;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Pressable onPress={() => router.replace('/login')} hitSlop={10} style={styles.back}>
        <Ionicons name="arrow-back" size={24} color={AppColors.textPrimary} />
      </Pressable>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t('auth.register_title')}</Text>
          <Text style={styles.subtitle}>{t('auth.register_subtitle')}</Text>

          <TextField
            label={t('auth.first_name')}
            icon="person-outline"
            placeholder={t('auth.first_name_hint')}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            error={errors.firstName}
          />
          <TextField
            label={t('auth.last_name')}
            icon="person-outline"
            placeholder={t('auth.last_name_hint')}
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            error={errors.lastName}
          />

          {label(t('auth.profile_photo_optional'))}
          <View style={styles.photoRow}>
            <View style={styles.avatar}>
              {photo ? (
                <Image source={{ uri: photo.uri }} style={styles.avatarImg} contentFit="cover" />
              ) : (
                <Ionicons name="person-outline" size={32} color={AppColors.textHint} />
              )}
            </View>
            <Button
              variant="outline"
              title={photo ? t('auth.change_photo') : t('auth.choose_photo')}
              onPress={pickPhoto}
              disabled={loading}
              icon={<Ionicons name="camera-outline" size={20} color={AppColors.primary} />}
            />
          </View>

          <TextField
            label={t('auth.email')}
            icon="mail-outline"
            placeholder={t('auth.email_hint')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
          />
          <TextField
            label={t('auth.password')}
            icon="lock-closed-outline"
            placeholder={t('auth.password_hint')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={obscure}
            autoComplete="new-password"
            error={errors.password}
            right={
              <Pressable onPress={() => setObscure((o) => !o)} hitSlop={8}>
                <Ionicons name={obscure ? 'eye-outline' : 'eye-off-outline'} size={22} color={AppColors.textSecondary} />
              </Pressable>
            }
          />

          {label(t('auth.university'))}
          {selectField(university.name, () => setPicker('university'))}

          <TextField
            label={t('auth.city')}
            icon="business-outline"
            placeholder={t('auth.city_hint')}
            value={city}
            onChangeText={setCity}
            editable={!university.city}
            autoCapitalize="words"
            error={errors.city}
            right={university.city ? <Ionicons name="lock-closed-outline" size={18} color={AppColors.textSecondary} /> : null}
          />

          {label(t('auth.country'))}
          {selectField(country, () => setPicker('country'))}

          <Button title={t('auth.register')} onPress={onRegister} loading={loading} style={{ marginTop: 28 }} />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>{t('auth.have_account')}</Text>
            <Pressable onPress={() => router.replace('/login')}>
              <Text style={[styles.switchText, styles.linkBold]}>{t('auth.sign_in')}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <SearchablePickerSheet<UniversityOption>
        visible={picker === 'university'}
        title={t('auth.university')}
        options={UNIVERSITIES}
        label={(o) => o.name}
        selected={university}
        onSelect={(o) => {
          setUniversity(o);
          setCity(o.city);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
      <SearchablePickerSheet<string>
        visible={picker === 'country'}
        title={t('auth.country')}
        options={COUNTRIES}
        label={(o) => o}
        selected={country}
        onSelect={(o) => {
          setCountry(o);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  back: { paddingHorizontal: 20, paddingVertical: 12, alignSelf: 'flex-start' },
  content: { paddingHorizontal: 24, paddingBottom: 32 },
  title: { fontFamily: FontFamily.extraBold, fontSize: 30, color: AppColors.textPrimary, letterSpacing: -1 },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textSecondary, marginTop: 6, marginBottom: 28 },
  label: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textSecondary, letterSpacing: 0.3, marginBottom: 8 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: AppColors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 72, height: 72 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surfaceVariant,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  selectText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' },
  switchText: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  linkBold: { fontFamily: FontFamily.bold, color: AppColors.primary },
});
