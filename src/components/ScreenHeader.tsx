import { NavigationContext, NavigationRouteContext } from '@react-navigation/native';
import React, { useContext } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { spacing } from '../theme/tokens';
import { HeaderArt, headerArtHeight } from './HeaderArt';
import { NameBanner } from './NameBanner';

type Props = {
  /** What the yellow banner says — the screen's (translated) title, or the baby's name on Início. */
  title: string;
  /** The horizontal padding of the container it sits in, so the doodles can still reach both screen edges. */
  inset?: number;
};

/**
 * The top of every in-app screen (#114): the Figma doodle band behind the
 * yellow name banner, with a back arrow on screens pushed onto a stack.
 *
 * Must be the first thing in the screen, with no top padding or safe-area
 * inset above it — it handles the status bar itself so the doodles can run
 * up behind it, as in the Figma frames.
 */
export function ScreenHeader({ title, inset = spacing.lg }: Props) {
  const { width } = useWindowDimensions();
  // Read through the contexts, not the hooks that throw without a provider,
  // so a screen rendered on its own (tests) still works.
  const topInset = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const navigation = useContext(NavigationContext);
  const route = useContext(NavigationRouteContext);
  const state = navigation?.getState();
  const canGoBack = navigation != null && state?.type === 'stack' && route != null && state.routes[0]?.key !== route.key;

  // The banner sits over the lower half of the doodles (75pt down on the
  // 402pt-wide Figma frame) — but never under the status bar.
  const bannerTop = Math.max(topInset + spacing.sm, 75 * (width / 402));
  return (
    <View
      style={{
        marginHorizontal: -inset,
        paddingHorizontal: inset,
        paddingTop: bannerTop,
        minHeight: Math.max(headerArtHeight(width), bannerTop + 58 + spacing.md),
      }}
    >
      <HeaderArt />
      <NameBanner name={title} onBack={canGoBack ? () => navigation.goBack() : undefined} />
    </View>
  );
}
