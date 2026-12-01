import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, Text, View } from 'react-native';
import { fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';

const BABY_FACE = require('../../assets/design/baby_face.png');

/**
 * Long titles ("Privacidade e dados", "Introdução alimentar") step down
 * from the Figma's 35pt so they fit on one line — adjustsFontSizeToFit
 * doesn't work on web.
 */
function fontSizeFor(text: string): number {
  if (text.length <= 10) return 35;
  if (text.length <= 14) return 28;
  if (text.length <= 18) return 23;
  return 19;
}

type Props = {
  name: string;
  /** Shows the back arrow — on screens pushed onto a stack. */
  onBack?: () => void;
};

/** The pale-yellow banner with the baby's face and a name or title — tops every screen (Figma Dashboard, #114). */
export function NameBanner({ name, onBack }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={[styles.banner, onBack && styles.withBack]}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.backLabel')}
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="arrow-back" size={26} color={colors.backArrow} />
        </Pressable>
      )}
      <Image source={BABY_FACE} style={styles.face} accessibilityIgnoresInvertColors />
      <Text
        accessibilityRole="header"
        style={[styles.name, { fontSize: fontSizeFor(name) }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {name}
      </Text>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  banner: {
    minHeight: 58,
    paddingVertical: 4,
    marginHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.banner,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.bannerOutline,
    boxShadow: colors.bannerShadow,
  },
  withBack: { paddingLeft: 44 },
  back: { position: 'absolute', left: 10, top: 0, bottom: 0, justifyContent: 'center' },
  face: { width: 43, height: 44 },
  name: { flexShrink: 1, fontFamily: fontFamily.bodyExtraBold, color: colors.ink },
}));
