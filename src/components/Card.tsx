import React from 'react';
import { View, ViewProps } from 'react-native';
import { radii, spacing } from '../theme/tokens';
import { createStyles } from '../theme/ThemeProvider';

export function Card({ style, ...rest }: ViewProps) {
  const styles = useStyles();
  return <View style={[styles.card, style]} {...rest} />;
}

// Figma (#114): thin grey outline, 30 radius and a soft inner shadow on the
// top-left edge — the "pressed into the page" look of every panel.
const useStyles = createStyles((colors, type) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    boxShadow: colors.cardInnerShadow,
    padding: spacing.lg,
  },
}));
