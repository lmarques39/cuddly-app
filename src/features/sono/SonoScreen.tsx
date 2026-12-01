import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ManualEntryToggle } from '../../components/ManualEntryToggle';
import { SessionEntryRow } from '../../components/SessionEntryRow';
import { SessionTimesForm } from '../../components/SessionTimesForm';
import { spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, StatusCard, TrackerButton } from '../../components/TrackerUI';
import { formatClock, formatDuration } from '../../utils/time';
import { useNow } from '../../utils/useNow';
import { entryDurationMs, runningElapsedMs, withEditedTimes } from '../../utils/sessionTime';
import { PauseContinueButton } from '../../components/PauseContinueButton';
import { useSono } from './useSono';
import { ScreenHeader } from '../../components/ScreenHeader';

/** Figma "Sono" (#114, the frame added for #36). */
export function SonoScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { entries, session, runningSince, start, stop, pause, resume, continueLast, addManual, remove, update } = useSono();
  const [editingId, setEditingId] = useState<string | null>(null);
  const now = useNow(runningSince != null ? 1000 : 30000);

  const elapsed = session ? runningElapsedMs(session, now) : 0;

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('sono.title')} />

            <StatusCard
              label={session?.pausedAt != null ? t('trackers.paused') : t('trackers.currentDuration')}
              value={formatDuration(elapsed)}
              detail={runningSince != null ? t('trackers.startedAt', { time: formatClock(runningSince) }) : null}
            />

            <TrackerButton
              label={runningSince == null ? t('sono.start') : t('sono.finish')}
              tone={runningSince == null ? 'start' : 'stop'}
              withTimerIcon={runningSince == null}
              onPress={runningSince == null ? start : stop}
            />

            <PauseContinueButton session={session} last={entries[0]} now={now} onPause={pause} onResume={resume} onContinue={continueLast} />

            {runningSince == null && <ManualEntryToggle onSave={addManual} />}

            <HistoryCardTop title={t('home.latestTitle')} />
          </View>
        }
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<HistoryCardEmpty text={t('trackers.none')} />}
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

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // No gap: the "Últimos registos" card is drawn across the list's rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
}));
