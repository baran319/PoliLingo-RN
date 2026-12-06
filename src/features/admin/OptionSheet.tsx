import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppColors, FontFamily } from '@/theme';

export type Option = { key: string; label: string; sub?: string; color?: string };

type Props = { visible: boolean; title: string; subtitle?: string; options: Option[]; emptyText?: string; onSelect: (key: string) => void; onClose: () => void };

/** Basit alt sayfa seçici (durum değiştirme, örnek sipariş için hizmet seçimi). */
export function OptionSheet({ visible, title, subtitle, options, emptyText, onSelect, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <ScrollView style={{ maxHeight: 360 }}>
          {options.length === 0 ? <Text style={styles.empty}>{emptyText ?? 'Seçenek yok.'}</Text> : null}
          {options.map((o) => (
            <Pressable key={o.key} onPress={() => onSelect(o.key)} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, o.color ? { color: o.color } : null]}>{o.label}</Text>
                {o.sub ? <Text style={styles.sub}>{o.sub}</Text> : null}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: AppColors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  title: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary, marginTop: 4 },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: AppColors.divider },
  label: { fontFamily: FontFamily.semiBold, fontSize: 16, color: AppColors.textPrimary },
  sub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 2 },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, paddingVertical: 20, textAlign: 'center' },
});
