import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton } from '../../components/BigButton';
import { Card } from '../../components/Card';
import { useNotificationPreferences } from '../notifications/useNotificationPreferences';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { NotificationPreferences } from '../../types/records';
import { useSavedFlash } from '../../utils/useSavedFlash';
import { ScreenHeader } from '../../components/ScreenHeader';

/**
 * Deliberately simple UI, no Figma frame changed here — matches the 3 real
 * toggles. t('notificationsScreen.news') from the Figma is left out on purpose:
 * it's genuine push (server-triggered), not a local reminder — see #14.
 */
export function NotificacoesScreen() {
  const { t } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const { preferences, save } = useNotificationPreferences();
  const [draft, setDraft] = useState<NotificationPreferences>(preferences);
  const { visible: showSaved, flash } = useSavedFlash();

  useEffect(() => setDraft(preferences), [preferences]);

  const onSave = async () => {
    await save(draft);
    flash();
  };

  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <ScreenHeader title={t('notificationsScreen.title')} />
      <Text style={type.caption}>{t('notificationsScreen.intro')}</Text>

      <Card style={styles.row}>
        <View style={styles.rowText}>
          <Text style={type.body}>{t('notificationsScreen.breastfeeding')}</Text>
          <Text style={type.caption}>{t('notificationsScreen.every')}</Text>
        </View>
        <TextInput
          value={String(draft.breastfeeding.intervalHours)}
          onChangeText={(v) => setDraft((d) => ({ ...d, breastfeeding: { ...d.breastfeeding, intervalHours: Number(v) || 0 } }))}
          keyboardType="numeric"
          style={styles.hoursInput}
        />
        <Text style={type.caption}>{t('notificationsScreen.hoursUnit')}</Text>
        <Switch
          value={draft.breastfeeding.enabled}
          onValueChange={(enabled) => setDraft((d) => ({ ...d, breastfeeding: { ...d.breastfeeding, enabled } }))}
        />
      </Card>

      <Card style={styles.row}>
        <View style={styles.rowText}>
          <Text style={type.body}>{t('notificationsScreen.appointments')}</Text>
          <Text style={type.caption}>{t('notificationsScreen.daysBefore')}</Text>
        </View>
        <TextInput
          value={String(draft.appointment.daysBefore)}
          onChangeText={(v) => setDraft((d) => ({ ...d, appointment: { ...d.appointment, daysBefore: Number(v) || 0 } }))}
          keyboardType="numeric"
          style={styles.hoursInput}
        />
        <Switch
          value={draft.appointment.enabled}
          onValueChange={(enabled) => setDraft((d) => ({ ...d, appointment: { ...d.appointment, enabled } }))}
        />
      </Card>

      <Card style={styles.row}>
        <View style={styles.rowText}>
          <Text style={type.body}>{t('notificationsScreen.daily')}</Text>
          <Text style={type.caption}>{t('notificationsScreen.at')}</Text>
        </View>
        <TextInput
          value={String(draft.dailySummary.hour)}
          onChangeText={(v) => setDraft((d) => ({ ...d, dailySummary: { ...d.dailySummary, hour: Number(v) || 0 } }))}
          keyboardType="numeric"
          style={styles.hoursInput}
        />
        <Text style={type.caption}>{t('notificationsScreen.hoursUnit')}</Text>
        <Switch
          value={draft.dailySummary.enabled}
          onValueChange={(enabled) => setDraft((d) => ({ ...d, dailySummary: { ...d.dailySummary, enabled } }))}
        />
      </Card>

      <Card style={styles.disabledRow}>
        <View style={styles.rowText}>
          <Text style={[type.body, { color: colors.inkMuted }]}>{t('notificationsScreen.news')}</Text>
          <Text style={type.caption}>{t('notificationsScreen.soon')}</Text>
        </View>
        <Switch value={false} disabled />
      </Card>

      <BigButton label={t('common.save')} background={colors.primary} foreground={colors.primaryInk} onPress={onSave} full />
      {showSaved && <Text style={styles.savedText}>{t('profile.savedOk')}</Text>}
    </SafeAreaView>
  );
}

const useStyles = createStyles((colors, type) => ({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disabledRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, opacity: 0.6 },
  rowText: { flex: 1 },
  hoursInput: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    width: 48,
    textAlign: 'center',
    fontFamily: fontFamily.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  savedText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.accent, textAlign: 'center' },
}));
