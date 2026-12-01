import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { ChoiceButton } from '../../components/ChoiceButton';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ManualEntryToggle } from '../../components/ManualEntryToggle';
import { OptionPills } from '../../components/OptionPills';
import { SessionEntryRow } from '../../components/SessionEntryRow';
import { SessionTimesForm } from '../../components/SessionTimesForm';
import { spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, StatusCard, TrackerButton } from '../../components/TrackerUI';
import { formatClock, formatDuration } from '../../utils/time';
import { useNow } from '../../utils/useNow';
import { entryDurationMs, runningElapsedMs, withEditedTimes } from '../../utils/sessionTime';
import { PauseContinueButton } from '../../components/PauseContinueButton';
import { useBreastfeeding } from './useBreastfeeding';
import { ScreenHeader } from '../../components/ScreenHeader';

const SIDE_LABEL = { left: 'breastfeeding.sides.left', right: 'breastfeeding.sides.right' } as const;

/** Figma "Amamentação" (#114). */
export function BreastfeedingScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { entries, todayEntries, todayDurationMs, session, running, start, stop, pause, resume, continueLast, addManual, remove, update, suggestedSide } =
    useBreastfeeding();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSide, setEditSide] = useState<'left' | 'right'>('left');
  const [selectedSide, setSelectedSide] = useState<'left' | 'right'>(suggestedSide);
  const now = useNow(running != null ? 1000 : 30000);

  // Keeps the side toggle following the app's suggestion (e.g. it flips
  // after a feed ends) until the person taps the other side themselves.
  // Not touched in this pass — react-hooks/set-state-in-effect flags it,
  // but reworking it risks changing that behavior; left as follow-up.
  useEffect(() => setSelectedSide(suggestedSide), [suggestedSide]);

  const elapsed = session ? runningElapsedMs(session, now) : 0;

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('breastfeeding.title')} />

            <View style={styles.sideRow} accessibilityRole="radiogroup">
              {(['left', 'right'] as const).map((side) => (
                <ChoiceButton
                  key={side}
                  label={t(SIDE_LABEL[side])}
                  selected={(running?.side ?? selectedSide) === side}
                  disabled={running != null}
                  onPress={() => setSelectedSide(side)}
                />
              ))}
            </View>

            <StatusCard
              label={
                session?.pausedAt != null
                  ? t('trackers.paused')
                  : running != null
                    ? t('breastfeeding.running', { side: t(running.side === 'left' ? 'side.left' : 'side.right') })
                    : t('breastfeeding.ready')
              }
              value={formatDuration(elapsed)}
              detail={running != null ? t('trackers.startedAt', { time: formatClock(running.startedAt) }) : null}
            />

            <TrackerButton
              label={running == null ? t('breastfeeding.start') : t('breastfeeding.finish')}
              tone={running == null ? 'start' : 'stop'}
              withTimerIcon={running == null}
              onPress={() => {
                if (running == null) {
                  start(selectedSide);
                  return;
                }
                // The feeding reminder restarts by itself (ActiveSessionsProvider, #123).
                stop();
              }}
            />

            <PauseContinueButton session={session} last={entries[0]} now={now} onPause={pause} onResume={resume} onContinue={continueLast} />

            {running == null && (
              <ManualEntryToggle onSave={(startedAt, endedAt) => addManual(selectedSide, startedAt, endedAt)} />
            )}

            <HistoryCardTop
              title={t('home.latestTitle')}
              summary={t('breastfeeding.today', { count: todayEntries.length, duration: formatDuration(todayDurationMs) })}
            />
          </View>
        }
        data={todayEntries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<HistoryCardEmpty text={t('trackers.noneToday')} />}
        ListFooterComponent={<HistoryCardBottom />}
        renderItem={({ item }) => (
          <HistoryCardRow>
            {editingId === item.id ? (
              <SessionTimesForm
                heading={t('trackers.editing')}
                initial={item}
                onSave={(startedAt, endedAt) => {
                  update({ ...withEditedTimes(item, startedAt, endedAt), side: editSide });
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
                extraFields={
                  <OptionPills options={['left', 'right'] as const} value={editSide} onChange={setEditSide} label={(s) => t(SIDE_LABEL[s])} />
                }
              />
            ) : (
              <SessionEntryRow
                startedAt={item.startedAt}
                durationMs={entryDurationMs(item)}
                detail={t(item.side === 'left' ? 'csv.leftBreast' : 'csv.rightBreast')}
                onPress={() => {
                  setEditingId(item.id);
                  setEditSide(item.side);
                }}
                onRemove={() => remove(item.id)}
              />
            )}
          </HistoryCardRow>
        )}
      />
    </KeyboardAvoidingScreen>
  );
}

// Figma frame: 23pt margins; Esquerdo / Direito 154pt each.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // The whole screen scrolls as one list, so a row being edited can move up
  // above the keyboard. No gap: the history card is drawn across the rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
  sideRow: { flexDirection: 'row', gap: spacing.lg, paddingHorizontal: 8 },
}));
