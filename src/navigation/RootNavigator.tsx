import { useTranslation } from 'react-i18next';
import { CommonActions } from '@react-navigation/native';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { View } from 'react-native';
import { ActiveSessionsBar } from '../features/activeSessions/ActiveSessionsBar';
import { useSessionNotificationTaps } from '../features/activeSessions/useSessionNotificationTaps';
import { AppointmentsScreen } from '../features/appointments/AppointmentsScreen';
import { BottleScreen } from '../features/bottle/BottleScreen';
import { BreastfeedingScreen } from '../features/breastfeeding/BreastfeedingScreen';
import { ContractionsScreen } from '../features/contractions/ContractionsScreen';
import { DiapersScreen } from '../features/diapers/DiapersScreen';
import { FoodsScreen } from '../features/foods/FoodsScreen';
import { PumpingScreen } from '../features/pumping/PumpingScreen';
import { BabyProfileScreen } from '../features/profile/BabyProfileScreen';
import { CuidadoresScreen } from '../features/profile/CuidadoresScreen';
import { NotificacoesScreen } from '../features/profile/NotificacoesScreen';
import { PerfilScreen } from '../features/profile/PerfilScreen';
import { PrivacidadeScreen } from '../features/profile/PrivacidadeScreen';
import { SonoScreen } from '../features/sono/SonoScreen';
import { HistoricoScreen } from '../screens/HistoricoScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { RegistarScreen } from '../screens/RegistarScreen';
import { ActiveSessionKind } from '../types/records';
import { CuddlyTabBar } from './CuddlyTabBar';
import { PerfilStackParamList, RegistarStackParamList, RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const RegistarStack = createNativeStackNavigator<RegistarStackParamList>();
const PerfilStack = createNativeStackNavigator<PerfilStackParamList>();

// Every screen draws its own ScreenHeader (doodles + banner, with the back
// arrow on pushed screens), so the native header is off throughout (#114).
function useNestedStackScreenOptions() {
  return { headerShown: false } as const;
}

function RegistarNavigator() {
  const nestedStackScreenOptions = useNestedStackScreenOptions();
  return (
    <RegistarStack.Navigator screenOptions={nestedStackScreenOptions}>
      <RegistarStack.Screen name="RegistarHub" component={RegistarScreen} options={{ headerShown: false }} />
      <RegistarStack.Screen name="Contrações" component={ContractionsScreen} />
      <RegistarStack.Screen name="Amamentação" component={BreastfeedingScreen} />
      <RegistarStack.Screen name="Biberão" component={BottleScreen} />
      <RegistarStack.Screen name="Fraldas" component={DiapersScreen} />
      <RegistarStack.Screen name="Sono" component={SonoScreen} />
      <RegistarStack.Screen name="Pumping" component={PumpingScreen} />
      <RegistarStack.Screen name="IntroducaoAlimentar" component={FoodsScreen} />
      <RegistarStack.Screen name="MarcarConsulta" component={AppointmentsScreen} />
    </RegistarStack.Navigator>
  );
}

function PerfilNavigator() {
  const nestedStackScreenOptions = useNestedStackScreenOptions();
  return (
    <PerfilStack.Navigator screenOptions={nestedStackScreenOptions}>
      <PerfilStack.Screen name="PerfilHub" component={PerfilScreen} options={{ headerShown: false }} />
      <PerfilStack.Screen name="PerfilDoBebe" component={BabyProfileScreen} />
      <PerfilStack.Screen name="ConsultasMedicas" component={AppointmentsScreen} />
      <PerfilStack.Screen name="Cuidadores" component={CuidadoresScreen} />
      <PerfilStack.Screen name="Notificacoes" component={NotificacoesScreen} />
      <PerfilStack.Screen name="PrivacidadeDados" component={PrivacidadeScreen} />
    </PerfilStack.Navigator>
  );
}

// Which Registar screen each running timer lives on (#100).
const SESSION_ROUTE: Record<ActiveSessionKind, keyof RegistarStackParamList> = {
  sono: 'Sono',
  breastfeeding: 'Amamentação',
  pumping: 'Pumping',
  contractions: 'Contrações',
};

/** The default tab bar with the "a decorrer" strip on top of it, so running timers show on every tab. */
function TabBarWithActiveSessions(props: BottomTabBarProps) {
  const focusedTab = props.state.routes[props.state.index];
  const nested = focusedTab.state;
  const focusedScreen = focusedTab.name === 'Registar' && nested?.index != null ? nested.routes[nested.index]?.name : null;
  const hideKind = (Object.keys(SESSION_ROUTE) as ActiveSessionKind[]).find((kind) => SESSION_ROUTE[kind] === focusedScreen) ?? null;
  // initial: false keeps RegistarHub underneath when the Registar stack
  // hasn't been opened yet — otherwise the timer becomes the stack's only
  // screen and there's no back button to the list of trackers (#121).
  const openSession = (kind: ActiveSessionKind) =>
    props.navigation.navigate('Registar', { screen: SESSION_ROUTE[kind], initial: false });
  // "Ver" on the Android notification (#101) lands in the same place as the bar.
  useSessionNotificationTaps(openSession);

  return (
    <View>
      <ActiveSessionsBar hideKind={hideKind} onOpen={openSession} />
      <CuddlyTabBar {...props} />
    </View>
  );
}

export function RootNavigator() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator tabBar={(props) => <TabBarWithActiveSessions {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Início"
        component={HomeScreen}
        options={{ title: t('tabs.home'), tabBarLabel: t('tabs.home') }}
      />
      <Tab.Screen
        name="Registar"
        component={RegistarNavigator}
        options={{ title: t('tabs.register'), tabBarLabel: t('tabs.register') }}
        listeners={({ navigation, route }) => ({
          // Leaving the tab resets its nested stack back to the hub screen —
          // otherwise React Navigation keeps you exactly where you were
          // (e.g. still on Notificações) the next time you tap this tab,
          // which reads as a stuck/broken back button.
          //
          // IMPORTANT: navigation.reset() here would reset the *tab*
          // navigator itself (collapsing it to a single route and breaking
          // the other tabs) — dispatch() with an explicit `target` set to
          // the nested stack's own state key routes the action to that
          // stack instead, leaving the tab navigator's own state untouched.
          blur: () => {
            const state = navigation.getState();
            const tabRoute = state.routes.find((r) => r.key === route.key);
            if (tabRoute?.state && tabRoute.state.index !== 0) {
              navigation.dispatch({
                ...CommonActions.reset({ index: 0, routes: [{ name: 'RegistarHub' }] }),
                target: tabRoute.state.key,
              });
            }
          },
        })}
      />
      <Tab.Screen
        name="Histórico"
        component={HistoricoScreen}
        options={{ title: t('tabs.history'), tabBarLabel: t('tabs.history') }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilNavigator}
        options={{ title: t('tabs.profile'), tabBarLabel: t('tabs.profile') }}
        listeners={({ navigation, route }) => ({
          blur: () => {
            const state = navigation.getState();
            const tabRoute = state.routes.find((r) => r.key === route.key);
            if (tabRoute?.state && tabRoute.state.index !== 0) {
              navigation.dispatch({
                ...CommonActions.reset({ index: 0, routes: [{ name: 'PerfilHub' }] }),
                target: tabRoute.state.key,
              });
            }
          },
        })}
      />
    </Tab.Navigator>
  );
}
