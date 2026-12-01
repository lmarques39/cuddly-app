import React from 'react';
import { Image, StyleProp, Text, View, ViewStyle } from 'react-native';
import { fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';
import { BigButton } from './BigButton';

/**
 * Building blocks of the Figma tracker frames (#114) — Contrações,
 * Amamentação, Biberão, Fraldas, Sono — shared so the six tracker screens
 * (Extração included, which has no frame) look like one family.
 */

const TIMER_ICON = require('../../assets/design/contraction_timer.png');

/** The pale-blue panel: "A decorrer – lado esquerdo / 00:00:00", "Última muda / Há 22 min". */
export function StatusCard({ label, value, detail, style }: { label: string; value: string; detail?: string | null; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.status, style]}>
      <Text style={styles.statusLabel}>{label}</Text>
      <Text style={styles.statusValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
      {detail ? <Text style={styles.statusDetail}>{detail}</Text> : null}
    </View>
  );
}

type Tone = 'neutral' | 'start' | 'stop';

/**
 * The big 251pt-wide button: white for a plain action (Xixi, Guardar), pink
 * to start a timer, red to end it ("Terminar"). A timed tracker's start
 * button can carry the hand-drawn stopwatch.
 */
export function TrackerButton({
  label,
  onPress,
  tone = 'neutral',
  withTimerIcon,
  disabled,
  wide,
  width,
}: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  withTimerIcon?: boolean;
  disabled?: boolean;
  /** Full width instead of the Figma's 251pt. */
  wide?: boolean;
  /** Another fixed width — Fraldas' buttons are 206pt. */
  width?: number;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const background = tone === 'start' ? colors.startBg : tone === 'stop' ? colors.stopBg : colors.surface;
  const foreground = tone === 'neutral' ? colors.ink : colors.creamInk;
  return (
    <BigButton
      label={label}
      onPress={onPress}
      background={background}
      foreground={foreground}
      disabled={disabled}
      icon={withTimerIcon ? <Image source={TIMER_ICON} style={styles.timerIcon} accessibilityIgnoresInvertColors /> : undefined}
      style={[styles.button, width != null && { width }, wide && styles.wide]}
      labelStyle={styles.buttonLabel}
    />
  );
}

/** The 5-1-1 warning — a red-tinted card. */
export function AlertCard({ message }: { message: string }) {
  const styles = useStyles();
  return (
    <View style={styles.alert} accessibilityRole="alert">
      <Text style={styles.alertText}>{message}</Text>
    </View>
  );
}

/*
 * "Últimos registos:" — one outlined card around a FlatList's rows. The
 * list stays virtualised (and an edited row can still scroll above the
 * keyboard), so the card is drawn in three slices: the top (title) goes at
 * the end of ListHeaderComponent, each row is wrapped in HistoryCardRow, and
 * HistoryCardBottom is the ListFooterComponent. The list itself must have no
 * gap between items, or the slices come apart.
 */
export function HistoryCardTop({ title, summary }: { title: string; summary?: string | null }) {
  const styles = useStyles();
  return (
    <View style={styles.historyTop}>
      <Text style={styles.historyTitle} accessibilityRole="header">
        {title}
      </Text>
      {summary ? <Text style={styles.historySummary}>{summary}</Text> : null}
    </View>
  );
}

export function HistoryCardRow({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return <View style={styles.historyRow}>{children}</View>;
}

export function HistoryCardBottom() {
  const styles = useStyles();
  return <View style={styles.historyBottom} />;
}

/** The empty-state line, already inside the card. */
export function HistoryCardEmpty({ text }: { text: string }) {
  const styles = useStyles();
  return (
    <HistoryCardRow>
      <Text style={styles.historyEmpty}>{text}</Text>
    </HistoryCardRow>
  );
}

// Figma measures: panels 357pt wide with 15 radius, the button 251×47,
// the history card's outline #757575 with a 30 radius. The history card is
// sliced, so it can't use the Card's inset shadow: see historyBottom.
const useStyles = createStyles((colors) => ({
  status: {
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.button,
    backgroundColor: colors.statusBg,
    boxShadow: colors.statusShadow,
  },
  statusLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, textAlign: 'center' },
  statusValue: { fontFamily: fontFamily.bodyBold, fontSize: 25, color: colors.ink, fontVariant: ['tabular-nums'] },
  statusDetail: { fontFamily: fontFamily.bodyBold, fontSize: 14, color: colors.ink, textAlign: 'center' },

  // At least the Figma's 251pt, wider when the label needs it ("Iniciar contração" + stopwatch).
  button: { alignSelf: 'center', minWidth: 251, maxWidth: '100%', minHeight: 47 },
  wide: { alignSelf: 'stretch', width: undefined },
  buttonLabel: { fontSize: 22 },
  timerIcon: { width: 32, height: 35 },

  alert: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.alertBg,
    boxShadow: colors.cardInnerShadow,
  },
  alertText: { fontFamily: fontFamily.bodyBold, fontSize: 18, color: colors.ink, textAlign: 'center' },

  historyTop: {
    marginTop: spacing.md,
    paddingTop: 13,
    paddingHorizontal: 16,
    paddingBottom: spacing.xs,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
  },
  historyTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  historySummary: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink },
  historyRow: {
    paddingHorizontal: 16,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
  },
  historyEmpty: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.inkSecondary, paddingVertical: spacing.sm },
  historyBottom: {
    minHeight: 24,
    borderBottomLeftRadius: radii.card,
    borderBottomRightRadius: radii.card,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
    // Only the last slice casts the soft drop shadow (as the Perfil/Notificações
    // list cards do): an inset shadow on the top slice alone stopped under the
    // title on Android, leaving the rows unshaded (#165).
    boxShadow: colors.softCardShadow,
  },
}));
