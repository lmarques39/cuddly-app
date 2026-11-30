import { useTranslation } from 'react-i18next';
import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { ImageSourcePropType, ImageStyle, Pressable, StyleProp, ViewStyle } from 'react-native';
import { spacing } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';
import { TextField } from './TextField';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  icon?: ImageSourcePropType;
  iconStyle?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  /** The field's name for screen readers — the visible label above it. */
  accessibilityLabel?: string;
};

/** A password field with a toggle to reveal/hide what was typed (#79). */
export function PasswordField({ value, onChangeText, placeholder, icon, iconStyle, containerStyle, accessibilityLabel }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      accessibilityLabel={accessibilityLabel}
      secureTextEntry={!visible}
      autoCapitalize="none"
      icon={icon}
      iconStyle={iconStyle}
      containerStyle={[{ marginTop: spacing.xs }, containerStyle]}
      right={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          style={{ padding: spacing.xs }}
          accessibilityRole="button"
          accessibilityLabel={visible ? t('common.hidePassword') : t('common.showPassword')}
        >
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.inkMuted} />
        </Pressable>
      }
    />
  );
}
