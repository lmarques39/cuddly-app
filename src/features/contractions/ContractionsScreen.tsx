import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ManualEntryToggle } from '../../components/ManualEntryToggle';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SessionEntryRow } from '../../components/SessionEntryRow';
import { SessionTimesForm } from '../../components/SessionTimesForm';
import { AlertCard, HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, StatusCard, TrackerButton } from '../../components/TrackerUI';
import { spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { formatClock, formatDuration } from '../../utils/time';
import { useNow } from '../../utils/useNow';
import { entryDurationMs, withEditedTimes } from '../../utils/sessionTime';
import { useContractions } from './useContractions';

/** Figma "Contrações" (#114). */
export function ContractionsScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { entries, runningSince, start, stop, addManual, remove, update, fiveOneOne } = useContractions();
  const [editingId, setEditingId] = useState<string | null>(null);
  const now = useNow(1000, runningSince != null);

  const elapsed = runningSince != null ? now - runningSince : 0;
  // Start to start, like every other time in the app (#122) — and how
  // contraction frequency is usually counted.
  const lastInterval = entries.length > 0 ? now - entries[0].startedAt : null;

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('contractions.title')} />

            <View style={styles.statsRow}>
              <StatusCard
                style={styles.stat}
                label={t('trackers.currentDuration')}
                value={formatDuration(elapsed)}
                detail={runningSince != null ? t('trackers.startedAt', { time: formatClock(runningSince) }) : null}
              />
              <StatusCard style={styles.stat} label={t('contractions.sinceLast')} value={lastInterval != null ? formatDuration(lastInterval) : '—'} />
            </View>

            <TrackerButton
              label={runningSince == null ? t('contractions.start') : t('contractions.stop')}
              tone={runningSince == null ? 'start' : 'stop'}
              withTimerIcon={runningSince == null}
              onPress={runningSince == null ? start : stop}
            />

            {fiveOneOne && <AlertCard message={t('contractions.fiveOneOne')} />}

            {runningSince == null && <ManualEntryToggle onSave={addManual} />}

            <HistoryCardTop title={t('home.latestTitle')} />
          </View>
        }
        data={entries}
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
                  update(withEditedTimes(item, startedAt, endedAt));
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <SessionEntryRow
                startedAt={item.startedAt}
                durationMs={entryDurationMs(item)}
                onPress={() => setEditingId(item.id)}
                onRemove={() => remove(item.id)}
              />
            )}
          </HistoryCardRow>
        )}
      />
    </KeyboardAvoidingScreen>
  );
}

// Figma frame: 23pt margins, the two panels 136pt wide side by side.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // No gap: the "Últimos registos" card is drawn across the list's rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
  statsRow: { flexDirection: 'row', gap: spacing.lg, paddingHorizontal: 19 },
  stat: { flex: 1 },
}));
