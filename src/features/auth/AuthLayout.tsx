import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { HeaderArt } from '../../components/HeaderArt';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';

const LOGO = require('../../../assets/cuddly-logo.png'); // 289×265
const ART = require('../../../assets/design/topo_ecra.png');
const ART_ASPECT = 1293 / 526;
const FRAME_WIDTH = 402;
/** Side margin of the Figma sign-up frames. */
export const AUTH_INSET = 23;

/**
 * The Figma logo's "breathing" (Pagina Inicial, #114): it grows to 1.2× and
 * springs back. The Figma loops it every 7s, but WCAG 2.1 2.2.2 asks that
 * movement that starts by itself stop within 5s or be pausable — so it
 * plays once, a second after the screen opens. Skipped under reduced motion.
 */
function PulsingLogo({ width, height }: { width: number; height: number }) {
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    const useNativeDriver = Platform.OS !== 'web';
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (reduce || cancelled) return;
        loop = Animated.sequence([
          Animated.delay(1000),
          Animated.timing(scale, { toValue: 1.2, duration: 300, easing: Easing.bezier(0.15, 0.85, 0.3, 1), useNativeDriver }),
          Animated.delay(200),
          Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver }),
        ]);
        loop.start();
      });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [scale]);
  return <Animated.Image source={LOGO} style={{ width, height, transform: [{ scale }] }} accessibilityLabel="Cuddly" resizeMode="contain" />;
}

/**
 * The doodles again along the bottom, turned upside down (Figma Pagina
 * Inicial, #114) — 119pt of them show on the 402pt-wide frame.
 */
function BottomArt() {
  const { width } = useWindowDimensions();
  const s = width / FRAME_WIDTH;
  const artWidth = 437 * s;
  return (
    <View style={{ height: 119 * s, marginHorizontal: -AUTH_INSET, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image
        source={ART}
        resizeMode="contain"
        style={{ position: 'absolute', top: 0, left: -27 * s, width: artWidth, height: artWidth / ART_ASPECT, transform: [{ rotate: '180deg' }] }}
      />
    </View>
  );
}

type Props = {
  /** The big pulsing logo of the login screen, or the smaller still one of the sign-up steps. */
  logo?: 'large' | 'small';
  bottomArt?: boolean;
  /** Shows a back arrow over the doodles. */
  onBack?: () => void;
  /** Pinned under the content — the main button and "passo 1 de 2". */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** Shell of the sign-in / sign-up screens, as in the Figma frames (#114). */
export function AuthLayout({ logo = 'small', bottomArt = false, onBack, footer, children }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const s = width / FRAME_WIDTH;
  const topInset = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const large = logo === 'large';
  const logoTop = Math.max(topInset + spacing.sm, (large ? 118 : 109) * s);

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={[styles.scroll, !bottomArt && [styles.scrollPadded, { paddingBottom: spacing.lg + bottomInset }]]} keyboardShouldPersistTaps="handled">
        <HeaderArt />
        <View style={[styles.logoWrap, { paddingTop: logoTop }]}>
          {large ? <PulsingLogo width={170} height={156} /> : <Image source={LOGO} style={{ width: 121, height: 111 }} accessibilityLabel="Cuddly" resizeMode="contain" />}
        </View>
        <View style={styles.body}>{children}</View>
        <View style={styles.spacer} />
        {footer && <View style={styles.footer}>{footer}</View>}
        {bottomArt && <BottomArt />}
      </ScrollView>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.backLabel')}
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [styles.back, { top: topInset + spacing.sm }, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="arrow-back" size={24} color={colors.backArrow} />
        </Pressable>
      )}
    </KeyboardAvoidingScreen>
  );
}

/** "Sobre ti" + its one-line explanation. */
export function AuthTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const styles = useStyles();
  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function AuthLabel({ children, centered }: { children: React.ReactNode; centered?: boolean }) {
  const styles = useStyles();
  return <Text style={[styles.label, centered && styles.labelCentered]}>{children}</Text>;
}

export function AuthError({ message }: { message: string }) {
  const styles = useStyles();
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

/** "passo 1 de 2" under the main button. */
export function AuthStep({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.step}>{children}</Text>;
}

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1, paddingHorizontal: AUTH_INSET },
  scrollPadded: { paddingBottom: spacing.lg },
  logoWrap: { alignItems: 'center' },
  body: { marginTop: 17, gap: spacing.md },
  spacer: { flex: 1, minHeight: spacing.lg },
  footer: { alignItems: 'center', gap: spacing.lg },
  back: {
    position: 'absolute',
    left: spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.banner,
    borderWidth: 1,
    borderColor: colors.bannerOutline,
  },
  title: { fontFamily: fontFamily.bodyExtraBold, fontSize: 20, color: colors.ink },
  subtitle: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink },
  label: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, marginBottom: 4 },
  labelCentered: { textAlign: 'center', textTransform: 'uppercase' },
  step: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink, textAlign: 'center' },
  errorBox: {
    backgroundColor: colors.coralBg,
    borderWidth: 1.5,
    borderColor: colors.coral,
    borderRadius: radii.button,
    padding: spacing.md,
  },
  errorText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.errorInk },
}));
