import { Ionicons } from '@expo/vector-icons';
import { FirebaseError } from 'firebase/app';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { authErrorKey, sendPasswordResetEmail, signIn } from '@/features/auth/authService';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily, Gradients } from '@/theme';

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [obscure, setObscure] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const reportError = (e: unknown) =>
    showToast(t(e instanceof FirebaseError ? authErrorKey(e.code) : 'auth.err_generic'));

  const onLogin = async () => {
    const next: typeof errors = {};
    if (!email.trim() || !email.includes('@')) next.email = t('auth.invalid_email');
    if (!password) next.password = t('auth.password_required');
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/home');
    } catch (e) {
      reportError(e);
    } finally {
      setLoading(false);
    }
  };

  const onForgot = async () => {
    if (!email.trim() || !email.includes('@')) {
      setErrors({ email: t('auth.email_required') });
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(email);
      showToast(t('auth.reset_sent'));
    } catch (e) {
      reportError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient {...Gradients.primary} style={[styles.header, { paddingTop: insets.top }]}>
          <Pressable
            onPress={() => router.push({ pathname: '/language', params: { from: 'login' } })}
            hitSlop={10}
            style={[styles.langBtn, { top: insets.top + 12 }]}>
            <Text style={{ fontSize: 18 }}>🌐</Text>
          </Pressable>
          <View style={styles.logo}>
            <Text style={styles.logoText}>PL</Text>
          </View>
          <Text style={styles.title}>{t('auth.login_title')}</Text>
          <Text style={styles.subtitle}>{t('auth.login_subtitle')}</Text>
        </LinearGradient>

        <View style={styles.form}>
          <TextField
            icon="mail-outline"
            placeholder={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
          />
          <TextField
            icon="lock-closed-outline"
            placeholder={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={obscure}
            autoComplete="password"
            error={errors.password}
            right={
              <Pressable onPress={() => setObscure((o) => !o)} hitSlop={8}>
                <Ionicons name={obscure ? 'eye-outline' : 'eye-off-outline'} size={22} color={AppColors.textSecondary} />
              </Pressable>
            }
          />
          <Pressable onPress={onForgot} disabled={loading} style={styles.forgot}>
            <Text style={styles.link}>{t('auth.forgot_password')}</Text>
          </Pressable>
          <Button title={t('auth.login')} onPress={onLogin} loading={loading} />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>{t('auth.no_account')}</Text>
            <Pressable onPress={() => router.replace('/register')}>
              <Text style={[styles.switchText, styles.linkBold]}>{t('auth.sign_up')}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  header: {
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  langBtn: {
    position: 'absolute',
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontFamily: FontFamily.extraBold, fontSize: 28, color: '#fff' },
  title: { fontFamily: FontFamily.extraBold, fontSize: 26, color: '#fff', letterSpacing: -0.5, marginTop: 16 },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  form: { padding: 24, paddingTop: 32 },
  forgot: { alignSelf: 'flex-end', paddingVertical: 8, marginBottom: 8, marginTop: -6 },
  link: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
  linkBold: { fontFamily: FontFamily.bold, color: AppColors.primary },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' },
  switchText: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
});
