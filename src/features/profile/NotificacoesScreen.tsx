import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListCard, ListRow, Toggle } from '../../components/SettingsUI';
import { useNotificationPreferences } from '../notifications/useNotificationPreferences';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { NotificationPreferences } from '../../types/records';
import { useSavedFlash } from '../../utils/useSavedFlash';

/**
 * Figma "Notificações" (#114): one panel of reminders, each with its switch.
 * The Figma's "+ Adicionar lembrete" becomes "Guardar" — the app has these
 * three fixed reminders, not a list you add to. "Novidades da Cuddly" stays
 * off and disabled: it's genuine push (server-triggered), not a local
 * reminder — see #14.
 */
export function NotificacoesScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const { preferences, save } = useNotificationPreferences();
  const [draft, setDraft] = useState<NotificationPreferences>(preferences);
  const { visible: showSaved, flash } = useSavedFlash();

  useEffect(() => setDraft(preferences), [preferences]);

  const onSave = async () => {
    await save(draft);
    flash();
  };

  const numberField = (value: number, onChange: (n: number) => void, label: string) => (
    <TextInput
      value={String(value)}
      onChangeText={(v) => onChange(Number(v) || 0)}
      keyboardType="numeric"
      accessibilityLabel={label}
      style={styles.numberInput}
    />
  );

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('notificationsScreen.title')} inset={23} />

        <ListCard>
          <ListRow
            title={t('notificationsScreen.breastfeeding')}
            right={
              <Toggle
                label={t('notificationsScreen.breastfeeding')}
                value={draft.breastfeeding.enabled}
                onValueChange={(enabled) => setDraft((d) => ({ ...d, breastfeeding: { ...d.breastfeeding, enabled } }))}
              />
            }
          >
            <View style={styles.setting}>
              <Text style={styles.settingText}>{t('notificationsScreen.every')}</Text>
              {numberField(
                draft.breastfeeding.intervalHours,
                (intervalHours) => setDraft((d) => ({ ...d, breastfeeding: { ...d.breastfeeding, intervalHours } })),
                `${t('notificationsScreen.breastfeeding')}: ${t('notificationsScreen.every')}`,
              )}
              <Text style={styles.settingText}>{t('notificationsScreen.hoursUnit')}</Text>
            </View>
          </ListRow>

          <ListRow
            title={t('notificationsScreen.appointments')}
            right={
              <Toggle
                label={t('notificationsScreen.appointments')}
                value={draft.appointment.enabled}
                onValueChange={(enabled) => setDraft((d) => ({ ...d, appointment: { ...d.appointment, enabled } }))}
              />
            }
          >
            <View style={styles.setting}>
              {numberField(
                draft.appointment.daysBefore,
                (daysBefore) => setDraft((d) => ({ ...d, appointment: { ...d.appointment, daysBefore } })),
                `${t('notificationsScreen.appointments')}: ${t('notificationsScreen.daysBefore')}`,
              )}
              <Text style={styles.settingText}>{t('notificationsScreen.daysBefore')}</Text>
            </View>
          </ListRow>

          <ListRow
            title={t('notificationsScreen.daily')}
            right={
              <Toggle
                label={t('notificationsScreen.daily')}
                value={draft.dailySummary.enabled}
                onValueChange={(enabled) => setDraft((d) => ({ ...d, dailySummary: { ...d.dailySummary, enabled } }))}
              />
            }
          >
            <View style={styles.setting}>
              <Text style={styles.settingText}>{t('notificationsScreen.at')}</Text>
              {numberField(
                draft.dailySummary.hour,
                (hour) => setDraft((d) => ({ ...d, dailySummary: { ...d.dailySummary, hour } })),
                `${t('notificationsScreen.daily')}: ${t('notificationsScreen.at')}`,
              )}
              <Text style={styles.settingText}>{t('notificationsScreen.hoursUnit')}</Text>
            </View>
          </ListRow>

          <ListRow
            title={t('notificationsScreen.news')}
            detail={t('notificationsScreen.soon')}
            disabled
            right={<Toggle label={t('notificationsScreen.news')} value={false} onValueChange={() => {}} disabled />}
          />
        </ListCard>

        <BigButton
          label={t('common.save')}
          background={colors.go}
          foreground={colors.goInk}
          onPress={onSave}
          style={styles.saveButton}
          labelStyle={styles.saveLabel}
        />
        {showSaved && <Text style={styles.savedText}>{t('profile.savedOk')}</Text>}
        <Text style={styles.intro}>{t('notificationsScreen.intro')}</Text>
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 23, paddingBottom: spacing.xl, gap: spacing.lg },
  setting: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  settingText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.ink },
  numberInput: {
    width: 56,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.fieldBg,
    boxShadow: colors.fieldInnerShadow,
    textAlign: 'center',
    fontFamily: fontFamily.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  // Figma: the green "+ Adicionar lembrete", 287×47, centred.
  saveButton: { alignSelf: 'center', minWidth: 251, minHeight: 47, marginTop: spacing.sm },
  saveLabel: { fontSize: 22 },
  intro: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink, textAlign: 'center' },
  savedText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.accent, textAlign: 'center' },
}));
