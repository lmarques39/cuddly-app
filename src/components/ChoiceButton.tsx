import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleProp, Text, ViewStyle } from 'react-native';
import { fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** The Figma uses 22pt; rows with long labels ("Prefiro não dizer") pass less. */
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
  /** Locked — e.g. a breast side while that feed's timer runs. */
  disabled?: boolean;
};

/**
 * One option of a pick-one row — Pai / Mãe / Cuidador, Sim / Ainda não
 * (Figma registo frames, #114). The Figma doesn't draw a picked state, so the
 * picked one takes the Dashboard's green — plus a ✓ and a dark outline, so
 * it isn't told apart by colour alone (WCAG 2.1 1.4.1 / 1.4.11).
 */
export function ChoiceButton({ label, selected, onPress, fontSize = 22, style, disabled }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, selected && styles.selected, pressed && { opacity: 0.85 }, disabled && !selected && { opacity: 0.5 }, style]}
    >
      {selected && <Ionicons name="checkmark" size={Math.round(fontSize * 0.9)} color={colors.goInk} />}
      <Text style={[styles.label, selected && styles.selectedLabel, { fontSize }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  // Sized to its label and then sharing out the spare width, like the
  // Figma's Pai (narrow) / Cuidador (wide).
  button: {
    flexGrow: 1,
    flexBasis: 'auto',
    minHeight: 47,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.choiceOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.buttonShadow,
  },
  selected: { backgroundColor: colors.go, borderColor: colors.inkBorder, borderWidth: 2 },
  label: { flexShrink: 1, fontFamily: fontFamily.bodyExtraBold, color: colors.ink },
  selectedLabel: { color: colors.goInk },
}));
