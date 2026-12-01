import { useTranslation } from 'react-i18next';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { BigButton } from '../../components/BigButton';
import { Card } from '../../components/Card';
import { dateKey, MonthCalendar } from '../../components/MonthCalendar';
import { RemoveEntryButton } from '../../components/RemoveEntryButton';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { Appointment, AppointmentType } from '../../types/records';
import { useNow } from '../../utils/useNow';
import { cancelAppointmentReminder, scheduleAppointmentReminder } from '../notifications/reminderScheduling';
import { useNotificationPreferences } from '../notifications/useNotificationPreferences';
import { currentLocale } from '../../i18n';
import { APPOINTMENT_TYPES, appointmentDisplayTitle, appointmentTypeLabel } from './appointmentTypes';
import { useAppointments } from './useAppointments';
import { ScreenHeader } from '../../components/ScreenHeader';

/** Builds a local-time timestamp from a "YYYY-MM-DD" key and a "HH:MM" label. */
function combineDateAndTime(key: string, time: string): number | undefined {
  const [y, m, d] = key.split('-').map(Number);
  const timeMatch = time.trim().match(/^([0-2]?\d):([0-5]\d)$/);
  if (!y || !m || !d || !timeMatch) return undefined;
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  if (hour > 23) return undefined;
  return new Date(y, m - 1, d, hour, minute).getTime();
}

function formatDateLabel(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(currentLocale(), { day: '2-digit', month: 'long' });
}

function formatAppointment(epochMs: number): string {
  return new Date(epochMs).toLocaleString(currentLocale(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function timeLabel(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function AppointmentsScreen() {
  const { t } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const { appointments, save: saveAppointment, remove: removeAppointment, update: updateAppointment } = useAppointments();
  const { preferences } = useNotificationPreferences();
  const [appointmentType, setAppointmentType] = useState<AppointmentType | null>(null);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const now = useNow(60000);
  const todayKey = dateKey(now);
  const formDateKey = selectedKey ?? todayKey;

  const markedDates = useMemo(() => {
    const counts: Record<string, number> = {};
    appointments.forEach((a) => {
      const key = dateKey(a.scheduledAt);
      counts[key] = (counts[key] ?? 0) + 1;
    });
    return counts;
  }, [appointments]);

  const sorted = [...appointments].sort((a, b) => a.scheduledAt - b.scheduledAt);
  const visible = selectedKey ? sorted.filter((a) => dateKey(a.scheduledAt) === selectedKey) : sorted;
  const upcoming = visible.filter((a) => a.scheduledAt >= now);
  const past = visible.filter((a) => a.scheduledAt < now).reverse();

  const scheduledAt = combineDateAndTime(formDateKey, time);
  // 'outra' needs its own free-text title; any other type's label *is* the title.
  const title = appointmentType === 'outra' ? customTitle.trim() : appointmentType ? appointmentTypeLabel(appointmentType) : '';
  const canSave = title.length > 0 && scheduledAt != null;
  const timeInvalid = time.trim().length > 0 && scheduledAt == null;

  const resetForm = () => {
    setAppointmentType(null);
    setTypeMenuOpen(false);
    setCustomTitle('');
    setTime('');
    setNotes('');
    setEditingId(null);
    setFormOpen(false);
  };

  const save = async () => {
    if (!canSave || scheduledAt == null || appointmentType == null) return;
    const trimmedNotes = notes.trim();
    const fields = { title, type: appointmentType, scheduledAt, ...(trimmedNotes ? { notes: trimmedNotes } : {}) };

    if (editingId != null) {
      // Keep anything this form doesn't edit (e.g. location) instead of dropping it.
      const { notes: _oldNotes, ...existing } = appointments.find((a) => a.id === editingId) ?? { id: editingId };
      const updated: Appointment = { ...existing, id: editingId, ...fields };
      updateAppointment(updated);
      // Not awaited — like the scheduleAppointmentReminder call below,
      // expo-notifications throws UnavailabilityError on web, and this must
      // never block resetForm()/the rest of the save.
      cancelAppointmentReminder(editingId);
      if (preferences.appointment.enabled) {
        scheduleAppointmentReminder(updated, preferences.appointment.daysBefore);
      }
      resetForm();
      return;
    }

    const created = await saveAppointment(fields);
    if (preferences.appointment.enabled) {
      scheduleAppointmentReminder(created, preferences.appointment.daysBefore);
    }
    resetForm();
  };

  const startEdit = (appointment: Appointment) => {
    setEditingId(appointment.id);
    // Entries from before #82 have no type — reopen them as 'outra' with their title as the free text.
    const existingType = appointment.type ?? 'outra';
    setAppointmentType(existingType);
    setCustomTitle(existingType === 'outra' ? appointment.title : '');
    setTypeMenuOpen(false);
    setSelectedKey(dateKey(appointment.scheduledAt));
    setTime(timeLabel(appointment.scheduledAt));
    setNotes(appointment.notes ?? '');
    setFormOpen(true);
  };

  const removeAppointmentAndReminder = (id: string) => {
    removeAppointment(id);
    cancelAppointmentReminder(id);
    if (editingId === id) resetForm();
  };

  const renderAppointment = (item: Appointment) => (
    <View key={item.id} style={styles.row}>
      <View style={[styles.bullet, item.scheduledAt < now && styles.bulletPast]} />
      <Pressable style={styles.rowText} onPress={() => startEdit(item)}>
        <Text style={styles.rowTitle}>{appointmentDisplayTitle(item)}</Text>
        <Text style={styles.rowDetail}>{formatAppointment(item.scheduledAt)} · {t('common.tapToEdit')}</Text>
        {item.notes ? (
          <Text style={styles.rowDetail} numberOfLines={2}>
            {item.notes}
          </Text>
        ) : null}
      </Pressable>
      <RemoveEntryButton onRemove={() => removeAppointmentAndReminder(item.id)} />
    </View>
  );

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('appointments.title')} inset={23} />

        <MonthCalendar
          markedDates={markedDates}
          selectedKey={selectedKey}
          onSelectDate={(key) => setSelectedKey((prev) => (prev === key ? null : key))}
        />

        {selectedKey && (
          <Pressable onPress={() => setSelectedKey(null)} style={styles.clearFilter}>
            <Text style={styles.clearFilterLabel}>{t('appointments.seeAll')}</Text>
          </Pressable>
        )}

        {formOpen ? (
          <Card style={{ gap: spacing.md }}>
            <View style={styles.editingBanner}>
              <Text style={styles.editingBannerLabel}>{editingId != null ? t('appointments.editing') : t('appointments.new')}</Text>
              <Pressable onPress={resetForm} hitSlop={8}>
                <Text style={styles.editingBannerCancel}>{t('common.cancel')}</Text>
              </Pressable>
            </View>

            <Text style={[type.caption, styles.formTarget]}>
              {t('appointments.bookingFor')}<Text style={styles.formTargetBold}>{formatDateLabel(formDateKey)}</Text>
              {!selectedKey && t('appointments.todayHint')}
            </Text>

            <View>
              <Text style={styles.fieldLabel}>{t('appointments.type')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('appointments.type')}
                onPress={() => setTypeMenuOpen((open) => !open)}
                style={[styles.input, styles.select]}
              >
                <Text style={appointmentType ? styles.selectValue : styles.selectPlaceholder}>
                  {appointmentType ? appointmentTypeLabel(appointmentType) : t('common.choose')}
                </Text>
                <Text style={styles.selectValue}>{typeMenuOpen ? '▴' : '▾'}</Text>
              </Pressable>
              {typeMenuOpen && (
                <View style={styles.menu}>
                  {APPOINTMENT_TYPES.map((value) => ({ value, label: appointmentTypeLabel(value) })).map((option) => (
                    <Pressable
                      key={option.value}
                      accessibilityRole="menuitem"
                      onPress={() => {
                        setAppointmentType(option.value);
                        setTypeMenuOpen(false);
                      }}
                      style={[styles.menuItem, appointmentType === option.value && styles.menuItemOn]}
                    >
                      <Text style={[styles.menuItemLabel, appointmentType === option.value && styles.menuItemLabelOn]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {appointmentType === 'outra' && (
                <TextInput
                  value={customTitle}
                  onChangeText={setCustomTitle}
                  placeholder={t('appointments.otherPlaceholder')}
                  placeholderTextColor={colors.inkMuted}
                  style={[styles.input, { marginTop: spacing.sm }]}
                />
              )}
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('appointments.time')}</Text>
              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="HH:MM"
                placeholderTextColor={colors.inkMuted}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
                style={styles.input}
              />
              {timeInvalid && <Text style={styles.fieldError}>{t('common.invalidTime')}</Text>}
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('appointments.notes')}</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder={t('appointments.notesPlaceholder')}
                placeholderTextColor={colors.inkMuted}
                multiline
                style={[styles.input, styles.notesInput]}
              />
            </View>

            <BigButton
              label={editingId != null ? t('appointments.saveChanges') : t('appointments.book')}
              background={colors.go}
              foreground={colors.goInk}
              onPress={save}
              disabled={!canSave}
              style={styles.mainButton}
              labelStyle={styles.mainButtonLabel}
            />
          </Card>
        ) : (
          <BigButton
            label={t('appointments.add')}
            background={colors.surface}
            foreground={colors.ink}
            onPress={() => setFormOpen(true)}
            style={styles.mainButton}
            labelStyle={styles.mainButtonLabel}
          />
        )}

        {visible.length === 0 ? (
          <Text style={type.caption}>
            {selectedKey ? t('appointments.noneOnDay') : t('appointments.none')}
          </Text>
        ) : (
          <View style={{ gap: spacing.md }}>
            {upcoming.length > 0 && <Text style={styles.listTitle}>{t('appointments.upcoming')}</Text>}
            {upcoming.map(renderAppointment)}
            {past.length > 0 && <Text style={styles.listTitle}>{t('appointments.past')}</Text>}
            {past.map(renderAppointment)}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

const useStyles = createStyles((colors, type) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { gap: spacing.lg, paddingHorizontal: 23, paddingBottom: spacing.xl },
  // The Figma field: a pill with a thin outline and a soft inner shadow (as TextField).
  input: {
    minHeight: 46,
    borderRadius: 23,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.fieldBg,
    boxShadow: colors.fieldInnerShadow,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
    fontFamily: fontFamily.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  fieldLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  mainButton: { alignSelf: 'center', minWidth: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 20 },
  listTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink, marginBottom: -spacing.xs },
  // Figma "Próximas consultas": outlined pills with a pink bullet.
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingLeft: 14,
    paddingRight: 18,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.cardInnerShadow,
  },
  bullet: { width: 11, height: 11, borderRadius: 5.5, backgroundColor: colors.bullet },
  bulletPast: { backgroundColor: colors.surfaceSunken },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 14, color: colors.ink },
  rowDetail: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink },
  clearFilter: { alignSelf: 'flex-start' },
  clearFilterLabel: { fontFamily: fontFamily.bodyBold, fontSize: 12.5, color: colors.primary },
  formTarget: { backgroundColor: colors.surfaceSunken, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  editingBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceSunken,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  editingBannerLabel: { fontFamily: fontFamily.bodyBold, fontSize: 12.5, color: colors.ink },
  editingBannerCancel: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.errorInk },
  formTargetBold: { fontFamily: fontFamily.bodyBold, color: colors.ink },
  select: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectValue: { fontFamily: fontFamily.bodyMedium, fontSize: 15, color: colors.ink },
  selectPlaceholder: { fontFamily: fontFamily.bodyMedium, fontSize: 15, color: colors.inkMuted },
  menu: {
    marginTop: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  menuItem: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  menuItemOn: { backgroundColor: colors.primary },
  menuItemLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.ink },
  menuItemLabelOn: { color: colors.primaryInk, fontFamily: fontFamily.bodyBold },
  notesInput: { minHeight: 72, textAlignVertical: 'top' },
  fieldError: { fontFamily: fontFamily.bodyMedium, fontSize: 12, color: colors.errorInk, marginTop: spacing.xs },
}));
