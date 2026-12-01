import { useTranslation } from 'react-i18next';
import i18n, { currentLocale } from '../../i18n';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { BigButton } from '../../components/BigButton';
import { Card } from '../../components/Card';
import { StatusCard, TrackerButton } from '../../components/TrackerUI';
import { RemoveEntryButton } from '../../components/RemoveEntryButton';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { FoodEntry, FoodReaction } from '../../types/records';
import { parseDayOnly } from '../../utils/time';
import { useNow } from '../../utils/useNow';
import { useSavedFlash } from '../../utils/useSavedFlash';
import { useFoods } from './useFoods';
import { ScreenHeader } from '../../components/ScreenHeader';

const DAY_MS = 24 * 60 * 60 * 1000;

type DayOption = 'today' | 'yesterday' | 'custom';

const REACTIONS: FoodReaction[] = ['nenhuma', 'ligeira', 'forte'];

// Saved as free text in the chosen language (it's a note, shown as-is).
const PREPARATIONS = ['puree', 'porridge', 'pieces'] as const;

function reactionLabel(reaction: FoodReaction): string {
  return i18n.t(`foods.reactions.${reaction}`);
}

function formatDay(epochMs: number): string {
  return new Date(epochMs).toLocaleDateString(currentLocale(), { day: '2-digit', month: 'long' });
}

/** "DD/MM" for reopening an entry's day in the "Outro dia" field. */
function dayLabel(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Midday of that day — the hour a food was tried doesn't matter, and noon keeps it on the right day across DST shifts. */
function middayOf(dayMs: number): number {
  const d = new Date(dayMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0).getTime();
}

/**
 * Introdução alimentar (#11, #104): log each new food the baby tries and
 * whether it caused a reaction — the list a pediatrician asks for. Foods
 * with a reaction are pulled to the top so they're never buried.
 */
export function FoodsScreen() {
  const { t } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const { entries, withReaction, isAlreadyIntroduced, save, update, remove } = useFoods();
  const saved = useSavedFlash();
  const now = useNow(60000);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [food, setFood] = useState('');
  const [dayOption, setDayOption] = useState<DayOption>('today');
  const [customDate, setCustomDate] = useState('');
  const [preparation, setPreparation] = useState('');
  const [reaction, setReaction] = useState<FoodReaction>('nenhuma');
  const [reactionNotes, setReactionNotes] = useState('');

  const dayMs = dayOption === 'today' ? now : dayOption === 'yesterday' ? now - DAY_MS : parseDayOnly(customDate, now);
  const customDateInvalid = dayOption === 'custom' && customDate.trim().length > 0 && dayMs == null;
  const editing = entries.find((e) => e.id === editingId) ?? null;
  // Only warn for a *different* entry with the same food — not the one being edited.
  const duplicate = food.trim().length > 0 && isAlreadyIntroduced(food) && (!editing || editing.food.trim().toLowerCase() !== food.trim().toLowerCase());
  const canSave = food.trim().length > 0 && dayMs != null;

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFood('');
    setDayOption('today');
    setCustomDate('');
    setPreparation('');
    setReaction('nenhuma');
    setReactionNotes('');
  };

  const submit = async () => {
    if (!canSave || dayMs == null) return;
    const notes = reaction !== 'nenhuma' ? reactionNotes.trim() : '';
    const fields = {
      food: food.trim(),
      introducedAt: middayOf(dayMs),
      reaction,
      ...(preparation.trim() ? { preparation: preparation.trim() } : {}),
      ...(notes ? { reactionNotes: notes } : {}),
    };
    if (editingId != null) {
      update({ id: editingId, ...fields });
    } else {
      await save(fields);
    }
    resetForm();
    saved.flash();
  };

  const startEdit = (entry: FoodEntry) => {
    setEditingId(entry.id);
    setFood(entry.food);
    setDayOption('custom');
    setCustomDate(dayLabel(entry.introducedAt));
    setPreparation(entry.preparation ?? '');
    setReaction(entry.reaction);
    setReactionNotes(entry.reactionNotes ?? '');
    setFormOpen(true);
  };

  const removeEntry = (id: string) => {
    remove(id);
    if (editingId === id) resetForm();
  };

  const renderEntry = (entry: FoodEntry) => (
    <View key={entry.id} style={[styles.row, entry.reaction !== 'nenhuma' && styles.rowWithReaction]}>
      <Pressable style={styles.rowText} onPress={() => startEdit(entry)} accessibilityLabel={t('foods.editA11y', { food: entry.food })}>
        <Text style={styles.rowTitle}>{entry.food}</Text>
        <Text style={styles.rowDetail}>
          {formatDay(entry.introducedAt)}
          {entry.preparation ? ` · ${entry.preparation}` : ''}
          {` · ${t('common.tapToEdit')}`}
        </Text>
        {entry.reaction !== 'nenhuma' && (
          <Text style={styles.reactionText}>
            {t('foods.reactionLine', { level: reactionLabel(entry.reaction).toLowerCase() })}
            {entry.reactionNotes ? `: ${entry.reactionNotes}` : ''}
          </Text>
        )}
      </Pressable>
      <RemoveEntryButton onRemove={() => removeEntry(entry.id)} />
    </View>
  );

  const withoutReaction = entries.filter((e) => e.reaction === 'nenhuma');

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('foods.title')} inset={23} />

        <StatusCard
          label={t('foods.introduced')}
          value={String(entries.length)}
          detail={withReaction.length > 0 ? t('foods.withReactionCount', { count: withReaction.length }) : null}
        />

        {saved.visible && <Text style={styles.savedLabel}>{t('common.saved')}</Text>}

        {formOpen ? (
          <Card style={{ gap: spacing.md }}>
            <View style={styles.banner}>
              <Text style={styles.bannerLabel}>{editingId != null ? t('foods.editing') : t('foods.new')}</Text>
              <Pressable onPress={resetForm} hitSlop={8}>
                <Text style={styles.bannerCancel}>{t('common.cancel')}</Text>
              </Pressable>
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('foods.food')}</Text>
              <TextInput
                value={food}
                onChangeText={setFood}
                placeholder={t('foods.foodPlaceholder')}
                placeholderTextColor={colors.inkMuted}
                style={styles.input}
              />
              {duplicate && <Text style={styles.hint}>{t('foods.duplicate')}</Text>}
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('common.day')}</Text>
              <View style={styles.pillRow}>
                {(['today', 'yesterday', 'custom'] as DayOption[]).map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: dayOption === option }}
                    onPress={() => setDayOption(option)}
                    style={[styles.pill, dayOption === option && styles.pillOn]}
                  >
                    <Text style={[styles.pillLabel, dayOption === option && styles.pillLabelOn]}>
                      {option === 'today' ? t('common.today') : option === 'yesterday' ? t('common.yesterday') : t('common.otherDay')}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {dayOption === 'custom' && (
                <TextInput
                  value={customDate}
                  onChangeText={setCustomDate}
                  placeholder="DD/MM"
                  placeholderTextColor={colors.inkMuted}
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                  style={styles.input}
                />
              )}
              {customDateInvalid && <Text style={styles.fieldError}>{t('common.invalidDate')}</Text>}
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('foods.preparation')}</Text>
              <View style={styles.pillRow}>
                {PREPARATIONS.map((prepKey) => {
                  const option = t(`foods.preparations.${prepKey}`);
                  return (
                    <Pressable
                      key={prepKey}
                      accessibilityRole="button"
                      accessibilityState={{ selected: preparation === option }}
                      onPress={() => setPreparation((prev) => (prev === option ? '' : option))}
                      style={[styles.pill, preparation === option && styles.pillOn]}
                    >
                      <Text style={[styles.pillLabel, preparation === option && styles.pillLabelOn]}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <Text style={styles.fieldLabel}>{t('foods.reaction')}</Text>
              <View style={styles.pillRow}>
                {REACTIONS.map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: reaction === option }}
                    onPress={() => setReaction(option)}
                    style={[
                      styles.pill,
                      reaction === option && (option === 'nenhuma' ? styles.pillOn : styles.pillReactionOn),
                    ]}
                  >
                    <Text style={[styles.pillLabel, reaction === option && styles.pillLabelOn]}>{t(`foods.reactions.${option}`)}</Text>
                  </Pressable>
                ))}
              </View>
              {reaction !== 'nenhuma' && (
                <TextInput
                  value={reactionNotes}
                  onChangeText={setReactionNotes}
                  placeholder={t('foods.reactionNotesPlaceholder')}
                  placeholderTextColor={colors.inkMuted}
                  multiline
                  style={[styles.input, styles.notesInput]}
                />
              )}
            </View>

            <BigButton
              label={editingId != null ? t('foods.saveChanges') : t('foods.save')}
              background={colors.go}
              foreground={colors.goInk}
              onPress={submit}
              disabled={!canSave}
              style={styles.mainButton}
              labelStyle={styles.mainButtonLabel}
            />
          </Card>
        ) : (
          <TrackerButton label={t('foods.add')} onPress={() => setFormOpen(true)} />
        )}

        {entries.length === 0 ? (
          <Text style={type.caption}>{t('foods.empty')}</Text>
        ) : (
          <>
            {withReaction.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('foods.withReaction')}</Text>
                {withReaction.map(renderEntry)}
              </View>
            )}
            {withoutReaction.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('foods.withoutReaction')}</Text>
                {withoutReaction.map(renderEntry)}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

const useStyles = createStyles((colors, type) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { gap: spacing.lg, paddingHorizontal: 23, paddingBottom: spacing.xl },
  fieldLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  mainButton: { alignSelf: 'center', minWidth: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 20 },
  savedLabel: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink, textAlign: 'center' },
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceSunken,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bannerLabel: { fontFamily: fontFamily.bodyBold, fontSize: 12.5, color: colors.ink },
  bannerCancel: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.errorInk },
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
  notesInput: { minHeight: 64, textAlignVertical: 'top' },
  hint: { marginTop: spacing.xs, fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.inkSecondary },
  fieldError: { marginTop: spacing.xs, fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.errorInk },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  // Same look as ChoiceButton: white with a soft shadow, the picked one green.
  pill: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.choiceOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.buttonShadow,
  },
  pillOn: { backgroundColor: colors.go, borderColor: colors.inkBorder, borderWidth: 2 },
  pillReactionOn: { backgroundColor: colors.dangerBg, borderColor: colors.dangerOutline, borderWidth: 2 },
  pillLabel: { fontFamily: fontFamily.bodyBold, fontSize: 14, color: colors.ink },
  pillLabelOn: { fontFamily: fontFamily.bodyExtraBold },
  section: { gap: spacing.sm },
  sectionTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  // The Histórico entry pill.
  row: {
    minHeight: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingLeft: 18,
    paddingRight: 18,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.cardOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.cardInnerShadow,
  },
  rowWithReaction: { borderColor: colors.dangerOutline, borderWidth: 2 },
  rowTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  rowDetail: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink },
  rowText: { flex: 1 },
  reactionText: { fontFamily: fontFamily.bodyBold, fontSize: 12.5, color: colors.errorInk },
}));
