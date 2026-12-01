import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Image, ImageSourcePropType, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily, spacing } from '../theme/tokens';
import { createStyles } from '../theme/ThemeProvider';
import { RootTabParamList } from './types';

// Figma tab icons (#114) at the size each one is drawn in the Dashboard frame.
const TAB_ICON: Record<keyof RootTabParamList, { source: ImageSourcePropType; width: number; height: number }> = {
  Início: { source: require('../../assets/design/tab_home.png'), width: 51, height: 47 },
  Registar: { source: require('../../assets/design/tab_registar.png'), width: 46, height: 48 },
  Histórico: { source: require('../../assets/design/tab_historico.png'), width: 51, height: 51 },
  Perfil: { source: require('../../assets/design/tab_perfil.png'), width: 50, height: 49 },
};

/**
 * The Figma tab bar (#114): the label sits above a hand-drawn icon, on the
 * same white as the screen, with no divider line. The default React
 * Navigation bar can't put the label on top, hence a small custom one —
 * same tabPress/tabLongPress events, so the per-tab listeners still fire.
 */
export function CuddlyTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - spacing.sm, spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
        const icon = TAB_ICON[route.name as keyof RootTabParamList];

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={onLongPress}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Text style={styles.label} numberOfLines={1}>
              {label}
            </Text>
            <View style={styles.iconBox}>
              <Image source={icon.source} style={{ width: icon.width, height: icon.height }} resizeMode="contain" />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  bar: { flexDirection: 'row', backgroundColor: colors.paper, paddingTop: spacing.sm },
  tab: { flex: 1, alignItems: 'center', gap: 4 },
  pressed: { opacity: 0.6 },
  label: { fontFamily: fontFamily.bodyExtraBold, fontSize: 12, color: colors.ink },
  iconBox: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
}));
