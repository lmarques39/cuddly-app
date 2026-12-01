import { useTranslation } from 'react-i18next';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { useBabyProfile } from '../features/profile/useBabyProfile';
import { RegistarStackParamList } from '../navigation/types';
import { domainColors, fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles } from '../theme/ThemeProvider';

type Nav = NativeStackNavigationProp<RegistarStackParamList, 'RegistarHub'>;

// Figma "Registar-pós parto" illustrations (#114), at the size they're drawn there.
type Art = { image: ImageSourcePropType; width: number; height: number } | { icon: keyof typeof Ionicons.glyphMap; color: string };

const ART = {
  breastfeeding: { image: require('../../assets/design/tracker_breastfeeding.png'), width: 69, height: 71 },
  bottle: { image: require('../../assets/design/tracker_bottle.png'), width: 36, height: 71 },
  pumping: { image: require('../../assets/design/tracker_pumping.png'), width: 41, height: 58 },
  diapers: { image: require('../../assets/design/tracker_diapers.png'), width: 57, height: 42 },
  appointment: { image: require('../../assets/design/tracker_appointment.png'), width: 50, height: 52 },
  contraction: { image: require('../../assets/design/contraction_timer.png'), width: 32, height: 35 },
  // No Figma illustration for these two yet — an icon in the tracker's colour.
  sleep: { icon: 'moon', color: domainColors.sleep.bg },
  foods: { icon: 'nutrition', color: domainColors.foods.bg },
} satisfies Record<string, Art>;

function ArtView({ art }: { art: Art }) {
  if ('icon' in art) return <Ionicons name={art.icon} size={56} color={art.color} />;
  return <Image source={art.image} style={{ width: art.width, height: art.height }} accessibilityIgnoresInvertColors />;
}

/** A white card with its name on top and the illustration under it (Figma Registar, #114). */
function HubTile({ label, art, onPress }: { label: string; art: Art; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <Text style={styles.tileLabel}>{label}</Text>
      <View style={styles.tileArt}>
        <ArtView art={art} />
      </View>
    </Pressable>
  );
}

export function RegistarScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const navigation = useNavigation<Nav>();
  const { mode, refresh } = useBabyProfile();

  useFocusEffect(useCallback(() => refresh(), [refresh]));

  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={t('registar.title')} />
        <Text style={styles.prompt}>{mode === 'gravida' ? t('registar.promptPregnant') : t('registar.prompt')}</Text>

        {mode === 'gravida' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('registar.contraction')}
            onPress={() => navigation.navigate('Contrações')}
            style={({ pressed }) => [styles.contraction, pressed && styles.pressed]}
          >
            <ArtView art={ART.contraction} />
            <Text style={styles.contractionLabel}>{t('registar.contraction')}</Text>
          </Pressable>
        ) : (
          <View style={styles.grid}>
            <HubTile label={t('registar.breastfeed')} art={ART.breastfeeding} onPress={() => navigation.navigate('Amamentação')} />
            <HubTile label={t('registar.bottle')} art={ART.bottle} onPress={() => navigation.navigate('Biberão')} />
            <HubTile label={t('registar.pumping')} art={ART.pumping} onPress={() => navigation.navigate('Pumping')} />
            <HubTile label={t('registar.diaper')} art={ART.diapers} onPress={() => navigation.navigate('Fraldas')} />
            <HubTile label={t('registar.sleep')} art={ART.sleep} onPress={() => navigation.navigate('Sono')} />
            <HubTile label={t('registar.newFood')} art={ART.foods} onPress={() => navigation.navigate('IntroducaoAlimentar')} />
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('registar.appointment')}
          onPress={() => navigation.navigate('MarcarConsulta')}
          style={({ pressed }) => [styles.appointment, pressed && styles.pressed]}
        >
          <Text style={styles.appointmentLabel}>{t('registar.appointment')}</Text>
          <ArtView art={ART.appointment} />
          <Text style={styles.appointmentHint}>{t('registar.appointmentHint')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Figma frame (402×874): tiles 139×154 with 30pt between them and 32pt
// between rows, the consulta card full width (357×118).
const useStyles = createStyles((colors) => {
  const card = {
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.choiceOutline,
    boxShadow: colors.buttonShadow,
  } as const;
  return {
    screen: { flex: 1, backgroundColor: colors.paper },
    content: { paddingHorizontal: 23, paddingBottom: spacing.xl },
    prompt: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink, marginBottom: 30 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 30, rowGap: 32, paddingHorizontal: 24 },
    tile: { ...card, flexBasis: '40%', flexGrow: 1, minHeight: 154, paddingTop: 13, paddingHorizontal: spacing.sm, alignItems: 'center' },
    tileLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 17, color: colors.ink, textAlign: 'center' },
    tileArt: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm },
    contraction: {
      ...card,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: 47,
      paddingHorizontal: spacing.xl,
    },
    contractionLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 22, color: colors.ink },
    appointment: { ...card, marginTop: 39, minHeight: 118, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, alignItems: 'center', gap: 4 },
    appointmentLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 25, color: colors.ink },
    appointmentHint: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink, textAlign: 'center' },
    pressed: { opacity: 0.85 },
  };
});
