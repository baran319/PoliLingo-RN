import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { AppColors, FontFamily, Radius } from '@/theme';

type Props = TextInputProps & {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  right?: React.ReactNode;
};

export function TextField({ label, icon, error, right, style, editable = true, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.box,
          focused && styles.focused,
          !!error && styles.errorBox,
          !editable && styles.readOnly,
        ]}>
        {icon ? <Ionicons name={icon} size={20} color={AppColors.textSecondary} /> : null}
        <TextInput
          {...rest}
          editable={editable}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={AppColors.textHint}
          style={[styles.input, style]}
        />
        {right}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.textSecondary,
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: AppColors.surfaceVariant,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 16,
    minHeight: 54,
  },
  focused: { borderColor: AppColors.primary, borderWidth: 2, paddingHorizontal: 15 },
  errorBox: { borderColor: AppColors.error },
  readOnly: { opacity: 0.85 },
  input: { flex: 1, fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary, paddingVertical: 14 },
  error: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.error, marginTop: 6, marginLeft: 4 },
});
