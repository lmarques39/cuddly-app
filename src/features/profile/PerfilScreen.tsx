import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { AppearancePicker } from '../../components/AppearancePicker';
import { LanguagePicker } from '../../components/LanguagePicker';
import { BigButton } from '../../components/BigButton';
import { IdentityCard, ListCard, ListRow } from '../../components/SettingsUI';
import { TextField } from '../../components/TextField';
import { IconAction } from '../../components/IconAction';
import { seedDemoData } from '../../dev/seedDemoData';
import { PerfilStackParamList } from '../../navigation/types';
import { clearAllLocalData } from '../../storage/storage';
import { clearFamilyData } from '../../storage/sync';
import { auth } from '../../services/firebase';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { signOutOfGoogle } from '../auth/useGoogleSignIn';
import { useSavedFlash } from '../../utils/useSavedFlash';
import { usesPassword } from './deleteAccount';
import { feedbackUrl } from './feedbackLink';
import { useCurrentMember } from './useCurrentMember';
import { ScreenHeader } from '../../components/ScreenHeader';

type Nav = NativeStackNavigationProp<PerfilStackParamList, 'PerfilHub'>;

const SETTINGS = [
  { label: 'profile.settings.baby', route: 'PerfilDoBebe' },
  { label: 'profile.settings.appointments', route: 'ConsultasMedicas' },
  { label: 'profile.settings.caregivers', route: 'Cuidadores' },
  { label: 'profile.settings.notifications', route: 'Notificacoes' },
  { label: 'profile.settings.privacy', route: 'PrivacidadeDados' },
] as const satisfies readonly { label: string; route: keyof PerfilStackParamList }[];

export function PerfilScreen() {
  const { t, i18n } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const navigation = useNavigation<Nav>();
  const [email, setEmail] = useState<string | null>(auth.currentUser?.email ?? null);
  const { member, updateName } = useCurrentMember();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const { visible: showSaved, flash } = useSavedFlash();

  useEffect(() => onAuthStateChanged(auth, (user) => setEmail(user?.email ?? null)), []);

  const startEditingName = () => {
    setNameDraft(member?.name ?? '');
    setEditingName(true);
  };

  const saveName = () => {
    if (!nameDraft.trim()) return;
    updateName(nameDraft.trim());
    setEditingName(false);
    flash();
  };

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      {/* Scrolls now that the list is longer — on a small phone "Terminar sessão" fell off the bottom. */}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('profile.title')} />

        <IdentityCard
          name={member?.name || t('profile.addName')}
          detail={`${email ?? t('profile.notSignedIn')}\n${
            auth.currentUser && !usesPassword(auth.currentUser) ? t('profile.googleAccount') : t('profile.passwordAccount')
          }`}
          right={editingName ? undefined : <IconAction kind="edit" onPress={startEditingName} />}
        >
          {editingName && (
            <View style={{ gap: spacing.sm }}>
              <TextField
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder={t('profile.namePlaceholder')}
                accessibilityLabel={t('profile.namePlaceholder')}
                autoFocus
                onSubmitEditing={saveName}
              />
              <View style={styles.nameEditActions}>
                <Pressable accessibilityRole="button" onPress={saveName} style={styles.smallButton}>
                  <Text style={styles.smallButtonLabel}>{t('common.save')}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setEditingName(false)} hitSlop={8}>
                  <Text style={type.caption}>{t('common.cancel')}</Text>
                </Pressable>
              </View>
            </View>
          )}
          {showSaved && <Text style={styles.savedText}>{t('profile.savedOk')}</Text>}
        </IdentityCard>

        <ListCard style={styles.list}>
          {SETTINGS.map((item) => (
            <ListRow key={item.route} title={t(item.label)} onPress={() => navigation.navigate(item.route)} />
          ))}
          {/* Opens the site's form (#132) — testers can report without a GitHub account. */}
          <ListRow
            title={t('profile.feedback')}
            detail={t('profile.feedbackHint')}
            accessibilityRole="link"
            onPress={() => Linking.openURL(feedbackUrl(i18n.language, Constants.expoConfig?.version))}
            right={<Text style={styles.external}>↗</Text>}
          />
        </ListCard>

        <AppearancePicker />
        <LanguagePicker />

        <BigButton
          label={t('profile.signOut')}
          background={colors.stopBg}
          foreground={colors.creamInk}
          onPress={async () => {
            await signOutOfGoogle();
            await signOut(auth);
          }}
          style={styles.logoutButton}
          labelStyle={styles.logoutLabel}
        />

        {(__DEV__ || process.env.EXPO_PUBLIC_ENABLE_DEV_TOOLS === 'true') && (
          <View style={{ gap: spacing.sm }}>
            <Text style={type.caption}>{t('profile.devTools')}</Text>
            <Pressable onPress={() => seedDemoData()} style={styles.devButton}>
              <Text style={styles.devLabel}>{t('profile.seedDemo')}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                clearAllLocalData();
                clearFamilyData();
              }}
              style={styles.devButton}
            >
              <Text style={styles.devLabel}>{t('profile.clearLocal')}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

const useStyles = createStyles((colors, type) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 23, paddingBottom: spacing.xl, gap: spacing.lg },
  list: { marginTop: spacing.md },
  external: { fontFamily: fontFamily.bodyExtraBold, fontSize: 18, color: colors.backArrow },
  // Figma: the pale-red "Terminar Sessão", 251×47, centred.
  logoutButton: { alignSelf: 'center', minWidth: 251, minHeight: 47, marginTop: spacing.sm },
  logoutLabel: { fontSize: 22 },
  devButton: {
    minHeight: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 13.5, color: colors.inkSecondary },
  nameEditActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  smallButton: { backgroundColor: colors.primary, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: 8 },
  smallButtonLabel: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.primaryInk },
  savedText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.accent, textAlign: 'center' },
}));
