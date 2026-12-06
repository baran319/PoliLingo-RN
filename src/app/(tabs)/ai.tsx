import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUserDoc } from '@/features/home/useUserDoc';
import { consumeAiQuestion, consumeDocumentAnalysis, creditsOf, freeAiRemaining, NoCreditsError } from '@/features/services/servicesApi';
import { FREE_AI_QUESTIONS_PER_DAY } from '@/features/services/types';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily, Gradients } from '@/theme';

type Cta = { label: string; serviceId: string };
type Msg = { id: number; isUser: boolean; time: string; text?: string; key?: string; cta?: Cta; help?: boolean; image?: string; doc?: boolean };

const SUGGESTIONS = ['ai.s1', 'ai.s2', 'ai.s3', 'ai.s4', 'ai.s5', 'ai.s6'];

// Flutter ai_screen.dart anahtar kelime eşleşmesi (aynen)
const RULES: { key: string; words: string[] }[] = [
  { key: 'ai.response_residence', words: ['residence', 'ikamet', 'permit', 'إقامة', 'вид на жительство'] },
  { key: 'ai.response_bank', words: ['bank', 'account', 'banka', 'حساب', 'банков'] },
  { key: 'ai.response_hospital', words: ['hospital', 'doctor', 'health', 'hastane', 'مستشفى', 'больниц'] },
  { key: 'ai.response_transport', words: ['transport', 'metro', 'bus', 'istanbulkart', 'ulaşım', 'النقل', 'транспорт'] },
];

function responseKey(message: string): string {
  const lower = message.toLowerCase();
  return RULES.find((r) => r.words.some((w) => lower.includes(w)))?.key ?? 'ai.response_default';
}

function timeNow(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function AiScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const profile = useUserDoc(user?.uid).data;
  const free = freeAiRemaining(profile);
  const extra = creditsOf(profile).aiQuestions;
  const docCredits = creditsOf(profile).documentAnalysis;
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => [{ id: 0, isUser: false, time: timeNow(), key: 'ai.welcome' }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<FlatList<Msg>>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const initials =
    (user?.displayName?.trim() || user?.email || 'S')
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const scrollEnd = () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);

  const addBot = (m: Partial<Msg>) => setMessages((list) => [...list, { id: nextId.current++, isUser: false, time: timeNow(), ...m }]);
  const addUser = (m: Partial<Msg>) => setMessages((list) => [...list, { id: nextId.current++, isUser: true, time: timeNow(), ...m }]);

  /** Sahte yazıyor gecikmesi (1.4 sn), sonra bot yanıtı. */
  const reply = (m: Partial<Msg>) => {
    setTyping(true);
    scrollEnd();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTyping(false);
      addBot(m);
      scrollEnd();
    }, 1400);
  };

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || busy || typing || !user) return;
    setBusy(true);
    try {
      await consumeAiQuestion(user.uid);
    } catch (e) {
      setBusy(false);
      if (e instanceof NoCreditsError) {
        setInput('');
        addUser({ text: msg });
        addBot({ key: 'ai.quota_exhausted', cta: { label: 'ai.buy_pack', serviceId: 'ai-pack-50' } });
        scrollEnd();
      } else {
        showToast(t('ai.quota_error'));
      }
      return;
    }
    setBusy(false);
    setInput('');
    addUser({ text: msg });
    reply({ key: responseKey(msg), help: true });
  };

  /** Kamera / dosya ile belge analizi: hak yoksa satın alma yönlendirmesi; hak, dosya seçildikten sonra düşer. Hiçbir şey yüklenmez. */
  const analyze = async (source: 'camera' | 'file') => {
    if (!user || busy || typing) return;
    if (docCredits <= 0) {
      addBot({ key: 'ai.doc_need_credit', cta: { label: 'ai.buy_doc', serviceId: 'doc-analysis' } });
      scrollEnd();
      return;
    }
    let name = '';
    let image: string | undefined;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return showToast(t('ai.camera_denied'));
      const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
      if (res.canceled) return;
      image = res.assets[0].uri;
      name = t('ai.photo');
    } else {
      const res = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'], copyToCacheDirectory: false });
      if (res.canceled) return;
      const asset = res.assets[0];
      name = asset.name;
      if (asset.mimeType?.startsWith('image/')) image = asset.uri;
    }
    setBusy(true);
    try {
      await consumeDocumentAnalysis(user.uid);
    } catch (e) {
      setBusy(false);
      if (e instanceof NoCreditsError) addBot({ key: 'ai.doc_need_credit', cta: { label: 'ai.buy_doc', serviceId: 'doc-analysis' } });
      else showToast(t('ai.quota_error'));
      return;
    }
    setBusy(false);
    addUser({ text: `📎 ${name}`, image });
    reply({ doc: true });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        <View style={styles.barRow}>
          <LinearGradient {...Gradients.ai} colors={[...Gradients.ai.colors]} style={styles.barIcon}>
            <MaterialCommunityIcons name="robot" size={20} color="#fff" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={styles.barTitle}>{t('ai.title')}</Text>
            <Text style={styles.barSub}>{t('ai.quota_line', { free, max: FREE_AI_QUESTIONS_PER_DAY, extra })}</Text>
          </View>
          <Pressable onPress={() => setMessages([])} hitSlop={8} style={{ padding: 8 }} accessibilityLabel={t('ai.clear')}>
            <Ionicons name="trash-outline" size={24} color={AppColors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {messages.length <= 1 ? (
        <View style={styles.suggest}>
          <Text style={styles.suggestTitle}>{t('ai.suggestions')}</Text>
          <View style={styles.chips}>
            {SUGGESTIONS.map((k) => (
              <Pressable key={k} onPress={() => void send(t(k))} style={styles.chip}>
                <Text style={styles.chipText}>{t(k)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => String(m.id)}
        contentContainerStyle={{ padding: 16 }}
        ListFooterComponent={typing ? <TypingIndicator /> : undefined}
        renderItem={({ item: m }) => (
          <View style={[styles.msgRow, m.isUser && { justifyContent: 'flex-end' }]}>
            {!m.isUser ? (
              <LinearGradient {...Gradients.ai} colors={[...Gradients.ai.colors]} style={styles.avatar}>
                <MaterialCommunityIcons name="robot" size={16} color="#fff" />
              </LinearGradient>
            ) : null}
            <View style={[styles.bubble, m.isUser ? styles.bubbleUser : styles.bubbleBot]}>
              {m.image ? <Image source={{ uri: m.image }} style={styles.thumb} /> : null}
              {m.doc ? <DocResult /> : <Text style={[styles.msgText, m.isUser && { color: '#fff' }]}>{m.key ? t(m.key) : m.text}</Text>}
              {m.cta ? (
                <Pressable onPress={() => router.push({ pathname: '/services/[id]', params: { id: m.cta!.serviceId } })} style={styles.cta}>
                  <Text style={styles.ctaText}>{t(m.cta.label)}</Text>
                </Pressable>
              ) : null}
              {m.help ? (
                <Pressable onPress={() => router.push('/services')} hitSlop={6} style={styles.helpLink}>
                  <Ionicons name="people-outline" size={14} color={AppColors.aiColor} />
                  <Text style={styles.helpText}>{t('ai.advanced_help')}</Text>
                </Pressable>
              ) : null}
              <Text style={[styles.msgTime, m.isUser && { color: 'rgba(255,255,255,0.54)' }]}>{m.time}</Text>
            </View>
            {m.isUser ? (
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{initials}</Text>
              </View>
            ) : null}
          </View>
        )}
      />

      <View style={styles.inputBar}>
        <Pressable onPress={() => analyze('camera')} style={styles.attach} accessibilityLabel={t('ai.camera')}>
          <Ionicons name="camera-outline" size={22} color={AppColors.aiColor} />
        </Pressable>
        <Pressable onPress={() => analyze('file')} style={styles.attach} accessibilityLabel={t('ai.file')}>
          <Ionicons name="document-attach-outline" size={22} color={AppColors.aiColor} />
        </Pressable>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => void send()}
          placeholder={t('ai.ask_anything')}
          placeholderTextColor={AppColors.textHint}
          style={styles.input}
          multiline
        />
        <Pressable onPress={() => void send()} style={styles.sendShadow}>
          <LinearGradient {...Gradients.ai} colors={[...Gradients.ai.colors]} style={styles.send}>
            <Ionicons name="send" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

/** Sabit örnek belge analizi sonucu (gerçek analiz yok, hiçbir şey yüklenmez). */
function DocResult() {
  const { t } = useTranslation();
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.docTitle}>{t('ai.doc_result_title')}</Text>
      <Text style={styles.docHead}>{t('ai.doc_translation_title')}</Text>
      <Text style={styles.msgText}>{t('ai.doc_translation')}</Text>
      <Text style={styles.docHead}>{t('ai.doc_explain_title')}</Text>
      <Text style={styles.msgText}>{t('ai.doc_explain')}</Text>
      <Text style={styles.docHead}>{t('ai.doc_checklist_title')}</Text>
      {['ai.doc_check_1', 'ai.doc_check_2', 'ai.doc_check_3'].map((k) => (
        <Text key={k} style={styles.msgText}>{`• ${t(k)}`}</Text>
      ))}
      <Text style={styles.docNote}>{t('ai.doc_disclaimer')}</Text>
    </View>
  );
}

function TypingIndicator() {
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(anim, { toValue: 1, duration: 1200, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [anim]);

  return (
    <View style={styles.msgRow}>
      <LinearGradient {...Gradients.ai} colors={[...Gradients.ai.colors]} style={styles.avatar}>
        <MaterialCommunityIcons name="robot" size={16} color="#fff" />
      </LinearGradient>
      <View style={[styles.bubble, styles.bubbleBot, styles.dots]}>
        {[0, 1, 2].map((i) => {
          const range = [0, i / 3, (i + 0.5) / 3, (i + 1) / 3, 1];
          return (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  opacity: anim.interpolate({ inputRange: range, outputRange: [0.4, 0.4, 1, 0.4, 0.4] }),
                  transform: [{ translateY: anim.interpolate({ inputRange: range, outputRange: [0, 0, -5, 0, 0] }) }],
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  bar: { backgroundColor: AppColors.surface },
  barRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  barIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary },
  barSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
  suggest: { backgroundColor: AppColors.surface, paddingHorizontal: 16, paddingBottom: 12 },
  suggestTitle: { fontFamily: FontFamily.semiBold, fontSize: 12, letterSpacing: 0.4, color: AppColors.textHint, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: AppColors.aiColorLight, borderWidth: 1, borderColor: 'rgba(108,63,251,0.3)' },
  chipText: { fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.aiColor },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 14 },
  avatar: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  userAvatar: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(21,101,192,0.15)', alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primary },
  bubble: { maxWidth: '78%', paddingHorizontal: 16, paddingVertical: 12, borderTopLeftRadius: 18, borderTopRightRadius: 18, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  bubbleUser: { backgroundColor: AppColors.primary, borderBottomLeftRadius: 18, borderBottomRightRadius: 4 },
  bubbleBot: { backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border, borderBottomLeftRadius: 4, borderBottomRightRadius: 18 },
  msgText: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 22, color: AppColors.textPrimary },
  msgTime: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textHint, marginTop: 4, alignSelf: 'flex-end' },
  thumb: { width: 160, height: 120, borderRadius: 10, marginBottom: 8 },
  cta: { marginTop: 10, alignSelf: 'flex-start', backgroundColor: AppColors.aiColor, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  ctaText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: '#fff' },
  helpLink: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  helpText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.aiColor },
  attach: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
  docTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  docHead: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.aiColor, marginTop: 4 },
  docNote: { fontFamily: FontFamily.regular, fontSize: 11, lineHeight: 16, color: AppColors.textHint, marginTop: 4 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: AppColors.aiColor },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 16, backgroundColor: AppColors.surface, borderTopWidth: 1, borderTopColor: AppColors.border },
  input: { flex: 1, maxHeight: 120, minHeight: 48, borderRadius: 24, backgroundColor: AppColors.surfaceVariant, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 14, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
  sendShadow: { borderRadius: 16, shadowColor: AppColors.aiColor, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  send: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
