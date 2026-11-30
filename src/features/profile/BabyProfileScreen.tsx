import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { ChoiceButton } from '../../components/ChoiceButton';
import { DateField } from '../../components/DateField';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ScreenHeader } from '../../components/ScreenHeader';
import { IdentityCard } from '../../components/SettingsUI';
import { TextField } from '../../components/TextField';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { BabySex } from '../../types/records';
import { useSavedFlash } from '../../utils/useSavedFlash';
import { SEX_LABEL } from '../auth/RegisterBabyScreen';
import { useBabyProfile } from './useBabyProfile';

/**
 * Figma "Perfil do bebé" (#114): the who-card, "O bebé já nasceu?", name,
 * the one date that matters (birth, or the due date while still pregnant),
 * sex and a green "Guardar alterações". Answering "Sim" with a birth date is
 * what switches the app to Pós-parto.
 */
export function BabyProfileScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const { profile, mode, save } = useBabyProfile();
  const [born, setBorn] = useState(false);
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState<number | undefined>(undefined);
  const [birthDate, setBirthDate] = useState<number | undefined>(undefined);
  const [sex, setSex] = useState<BabySex | undefined>(undefined);
  const { visible: showSaved, flash } = useSavedFlash();

  useEffect(() => {
    setBorn(profile?.birthDate != null);
    setName(profile?.name ?? '');
    setDueDate(profile?.dueDate);
    setBirthDate(profile?.birthDate);
    setSex(profile?.sex);
  }, [profile]);

  // "Sim" without a birth date would leave the app in Grávida — ask for it first.
  const canSave = !born || birthDate != null;

  const onSave = async () => {
    if (!canSave) return;
    await save({
      // Keep what this form doesn't edit (weight, height) instead of dropping it.
      ...profile,
      name: name.trim() || undefined,
      dueDate,
      birthDate: born ? birthDate : undefined,
      sex,
    });
    flash();
  };

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('babyProfile.title')} inset={23} />

        <IdentityCard name={profile?.name?.trim() || t('home.theBaby')} detail={t(`babyProfile.modes.${mode}`)} />

        <View>
          <Text style={styles.label}>{t('auth.baby.born')}</Text>
          <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={t('auth.baby.born')}>
            <ChoiceButton label={t('auth.baby.yes')} selected={born} onPress={() => setBorn(true)} />
            <ChoiceButton label={t('auth.baby.notYet')} selected={!born} onPress={() => setBorn(false)} />
          </View>
        </View>

        <View>
          <Text style={styles.label}>{t('auth.baby.nickname')}</Text>
          <TextField
            value={name}
            onChangeText={setName}
            placeholder={t('common.optional')}
            accessibilityLabel={t('auth.baby.nickname')}
            style={styles.nameInput}
          />
        </View>

        {born ? (
          <DateField
            label={t('auth.baby.birthDate')}
            value={birthDate}
            onChange={setBirthDate}
            placeholder={t('auth.baby.whenBorn')}
            labelStyle={styles.label}
          />
        ) : (
          <DateField
            label={t('auth.baby.dueDate')}
            value={dueDate}
            onChange={setDueDate}
            placeholder={t('auth.baby.duePlaceholder')}
            labelStyle={styles.label}
          />
        )}

        <View>
          <Text style={styles.label}>{t('auth.baby.sex')}</Text>
          <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={t('auth.baby.sex')}>
            {(Object.keys(SEX_LABEL) as BabySex[]).map((s) => (
              <ChoiceButton
                key={s}
                label={t(SEX_LABEL[s])}
                selected={sex === s}
                onPress={() => setSex(s)}
                fontSize={s === 'prefiro_nao_dizer' ? 15 : 20}
              />
            ))}
          </View>
        </View>

        <BigButton
          label={t('babyProfile.saveChanges')}
          background={colors.go}
          foreground={colors.goInk}
          onPress={onSave}
          disabled={!canSave}
          style={styles.saveButton}
          labelStyle={styles.saveLabel}
        />
        {!canSave && <Text style={styles.hint}>{t('babyProfile.needBirthDate')}</Text>}
        {showSaved && <Text style={styles.savedText}>{t('profile.savedOk')}</Text>}
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 23, paddingBottom: spacing.xl, gap: spacing.lg },
  label: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, marginBottom: 4 },
  // Wraps rather than running off the edge — a picked option grows a ✓, and text may be enlarged (WCAG 1.4.4).
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingVertical: 4 },
  nameInput: { textAlign: 'center', fontFamily: fontFamily.bodyBold, fontSize: 18 },
  saveButton: { alignSelf: 'center', minWidth: 251, minHeight: 47, marginTop: spacing.sm },
  saveLabel: { fontSize: 22 },
  hint: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.inkSecondary, textAlign: 'center' },
  savedText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.accent, textAlign: 'center' },
}));
