import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppColors, FontFamily, Typography } from '@/theme';

type Props<T> = {
  visible: boolean;
  title: string;
  options: readonly T[];
  label: (option: T) => string;
  selected: T;
  onSelect: (option: T) => void;
  onClose: () => void;
};

/** Flutter _SearchablePickerSheet karşılığı: aranabilir alt sayfa seçici. */
export function SearchablePickerSheet<T>({ visible, title, options, label, selected, onSelect, onClose }: Props<T>) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => label(o).toLowerCase().includes(q));
  }, [options, label, query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={Typography.titleLarge}>{title}</Text>
          <View style={styles.search}>
            <Ionicons name="search" size={20} color={AppColors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('auth.search_options')}
              placeholderTextColor={AppColors.textHint}
              style={styles.searchInput}
              autoCorrect={false}
            />
          </View>
          {filtered.length === 0 ? (
            <Text style={styles.empty}>{t('auth.no_options_found')}</Text>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(o) => label(o)}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  style={styles.row}
                  onPress={() => {
                    setQuery('');
                    onSelect(item);
                  }}>
                  <Text style={styles.rowText}>{label(item)}</Text>
                  {label(item) === label(selected) ? (
                    <Ionicons name="checkmark" size={20} color={AppColors.primary} />
                  ) : null}
                </Pressable>
              )}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: {
    height: 540,
    maxHeight: '85%',
    backgroundColor: AppColors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  rowText: { fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary, flex: 1 },
  empty: { ...Typography.bodyMedium, textAlign: 'center', marginTop: 24 },
});
