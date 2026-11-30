import React from 'react';
import { Pressable, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import { fontFamily, radii, spacing, touchTarget } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';

type Props = {
  label: string;
  onPress: () => void;
  background: string;
  foreground?: string;
  icon?: React.ReactNode;
  full?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  /** Can't be pressed yet (a form not filled in) — shown faded, announced as unavailable. */
  disabled?: boolean;
};

/** Large, one-hand-friendly tap target used for every primary action. */
export function BigButton({ label, onPress, background, foreground, icon, full, style, labelStyle, disabled }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const textColor = foreground ?? colors.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        full && styles.full,
        style,
      ]}
    >
      <View style={styles.row}>
        {icon}
        <Text style={[styles.label, { color: textColor }, labelStyle]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = createStyles((colors, type) => ({
  // Figma (#114): rounded rectangle, pale outline, soft drop shadow.
  button: {
    minHeight: touchTarget.minHeight,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.buttonOutline,
    boxShadow: colors.buttonShadow,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  full: { width: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontFamily: fontFamily.bodyExtraBold, fontSize: 17 },
}));
