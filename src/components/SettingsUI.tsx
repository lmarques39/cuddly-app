import React from 'react';
import { AccessibilityRole, Image, Pressable, StyleProp, Switch, Text, View, ViewStyle } from 'react-native';
import { fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';

/**
 * Building blocks of the Figma Perfil family (#114) — Perfil, Perfil do bebé,
 * Cuidadores, Notificações, Privacidade e dados — and the Histórico toggle.
 */

const ARROW = require('../../assets/design/arrow_right.png');
const CAMERA = require('../../assets/design/camera_circle.png');

/** The outlined panel of rows split by hairlines ("Perfil do bebé →", "Consultas médicas →", …). */
export function ListCard({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.listCard, style]}>
      {rows.map((row, index) => (
        <View key={index} style={index > 0 && styles.divider}>
          {row}
        </View>
      ))}
    </View>
  );
}

type RowProps = {
  title: string;
  detail?: string | null;
  /** Makes the whole row pressable, with the pink arrow (or `right`) at the end. */
  onPress?: () => void;
  /** Replaces the arrow — a switch, an external-link mark, an input. */
  right?: React.ReactNode;
  /** Something under the title and detail, still inside the row (an export button, a field). */
  children?: React.ReactNode;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
};

export function ListRow({ title, detail, onPress, right, children, accessibilityRole, disabled }: RowProps) {
  const styles = useStyles();
  const content = (
    <>
      <View style={styles.rowMain}>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
          {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
        </View>
        {right ?? (onPress ? <Image source={ARROW} style={styles.arrow} accessibilityIgnoresInvertColors /> : null)}
      </View>
      {children}
    </>
  );
  if (!onPress) return <View style={[styles.row, disabled && styles.disabled]}>{content}</View>;
  return (
    <Pressable
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {content}
    </Pressable>
  );
}

/** A Figma-coloured on/off switch, named for screen readers by the row it sits in. */
export function Toggle({ value, onValueChange, label, disabled }: { value: boolean; onValueChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      accessibilityLabel={label}
      trackColor={{ false: colors.surfaceSunken, true: colors.segmentBg }}
      thumbColor={colors.surface}
      ios_backgroundColor={colors.surfaceSunken}
      style={{ borderWidth: 1, borderColor: colors.inkBorder, borderRadius: 16 }}
    />
  );
}

/**
 * The white "who" card at the top of Perfil / Perfil do bebé and each
 * Cuidadores entry: the camera circle, the name in big type and an action on
 * the right. The circle stays decorative — the app has no photo upload yet,
 * so the Figma's "Alterar foto" isn't drawn.
 */
export function IdentityCard({
  name,
  detail,
  right,
  children,
  compact,
}: {
  name: string;
  detail?: string | null;
  right?: React.ReactNode;
  /** Below the name row — an inline name editor. */
  children?: React.ReactNode;
  /** Cuidadores' smaller cards. */
  compact?: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={[styles.identity, compact && styles.identityCompact]}>
      <View style={styles.identityRow}>
        <Image source={CAMERA} style={compact ? styles.cameraSmall : styles.camera} accessibilityIgnoresInvertColors />
        <View style={styles.identityText}>
          <Text style={[styles.identityName, compact && styles.identityNameCompact]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {name}
          </Text>
          {detail ? <Text style={styles.identityDetail}>{detail}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

/** "Linha do tempo | Tendências": one outlined pill, the picked half filled. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            aria-selected={on}
            onPress={() => onChange(option.value)}
            style={[styles.segment, on && styles.segmentOn]}
          >
            <Text style={styles.segmentLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The small white pill chips under the toggle (Todos, Contrações, …). Picked = green + ✓, as ChoiceButton. */
export function FilterChip({
  label,
  selected,
  onPress,
  swatch,
  role = 'radio',
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** A colour square — the series colour of a Tendências calendar pick. */
  swatch?: string;
  role?: 'radio' | 'checkbox';
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const labelStyle = [styles.chipLabel, selected && { color: colors.goInk }];
  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}
    >
      {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : selected ? <Text style={labelStyle}>✓</Text> : null}
      <Text style={labelStyle}>{label}</Text>
    </Pressable>
  );
}

// Figma measures: list panel 357pt wide, 15 radius, #757575 1pt outline and a
// soft drop shadow; rows ~56pt; who-card 15 radius with a soft drop shadow.
const useStyles = createStyles((colors) => ({
  listCard: {
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.softCardShadow,
    overflow: 'hidden',
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.cardOutline },
  row: { minHeight: 56, justifyContent: 'center', paddingVertical: spacing.sm, paddingLeft: 18, paddingRight: 24, gap: spacing.sm },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  rowDetail: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.ink },
  arrow: { width: 26, height: 17 },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.55 },

  identity: {
    minHeight: 99,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingLeft: 16,
    paddingRight: 20,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.softCardOutline,
    boxShadow: colors.softCardShadow,
  },
  identityCompact: { minHeight: 78, paddingVertical: spacing.sm, borderColor: colors.cardOutline },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  camera: { width: 52, height: 51 },
  cameraSmall: { width: 40, height: 39 },
  identityText: { flex: 1, alignItems: 'center' },
  identityName: { fontFamily: fontFamily.bodyExtraBold, fontSize: 30, color: colors.ink },
  identityNameCompact: { fontSize: 22 },
  identityDetail: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink, textAlign: 'center' },

  segmented: {
    flexDirection: 'row',
    minHeight: 53,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.softCardShadow,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 25, paddingHorizontal: spacing.sm },
  segmentOn: { backgroundColor: colors.segmentBg, borderWidth: 1, borderColor: colors.inkBorder },
  segmentLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 20, color: colors.ink },

  chip: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.choiceOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.pillShadow,
  },
  chipOn: { backgroundColor: colors.go, borderColor: colors.inkBorder },
  chipLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 13, color: colors.ink },
  swatch: { width: 11, height: 11, borderRadius: 3, borderWidth: 1, borderColor: colors.inkBorder },
}));
