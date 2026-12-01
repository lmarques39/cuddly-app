import { useTranslation } from 'react-i18next';
import React, { useRef, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { ChoiceButton } from '../../components/ChoiceButton';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { TextField } from '../../components/TextField';
import { HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, StatusCard, TrackerButton } from '../../components/TrackerUI';
import { ManualEntryToggle } from '../../components/ManualEntryToggle';
import { OptionPills } from '../../components/OptionPills';
import { SessionEntryRow } from '../../components/SessionEntryRow';
import { SessionTimesForm } from '../../components/SessionTimesForm';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { formatClock, formatDuration } from '../../utils/time';
import { useNow } from '../../utils/useNow';
import { entryDurationMs, runningElapsedMs, withEditedTimes } from '../../utils/sessionTime';
import { PauseContinueButton } from '../../components/PauseContinueButton';
import { PumpingSide } from '../../types/records';
import { usePumping } from './usePumping';
import { ScreenHeader } from '../../components/ScreenHeader';

const SIDES: PumpingSide[] = ['left', 'right', 'both'];
const SIDE_LABEL = { left: 'pumping.sides.left', right: 'pumping.sides.right', both: 'pumping.sides.both' } as const satisfies Record<
  PumpingSide,
  string
>;
const SIDE_DETAIL = { left: 'csv.leftBreast', right: 'csv.rightBreast', both: 'csv.bothBreasts' } as const satisfies Record<PumpingSide, string>;

/**
 * Extração has no Figma frame (#45), so it borrows the other trackers'
 * (#114): side choices, the status panel, the pink/red main button and
 * the "Últimos registos" card.
 */
export function PumpingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const { entries, session, runningSince, runningSide, start, stop, pause, resume, continueLast, addManual, remove, update } = usePumping();
  const [selectedSide, setSelectedSide] = useState<PumpingSide>('both');
  const side = runningSide ?? selectedSide;
  const [showAmountError, setShowAmountError] = useState(false);
  const amountInputRef = useRef<TextInput>(null);
  const now = useNow(runningSince != null ? 1000 : 30000);
  const [amountMl, setAmountMl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editSide, setEditSide] = useState<PumpingSide>('both');
  const [manualAmountMl, setManualAmountMl] = useState('');

  const elapsed = session ? runningElapsedMs(session, now) : 0;
  const parsedAmount = Number(amountMl);
  const canStop = amountMl.trim().length > 0 && !Number.isNaN(parsedAmount) && parsedAmount > 0;

  // "Terminar" is never greyed out (#125) — without the ml it explains
  // what's missing instead of silently doing nothing.
  const handleStop = () => {
    if (!canStop) {
      setShowAmountError(true);
      amountInputRef.current?.focus();
      return;
    }
    stop(parsedAmount);
    setAmountMl('');
    setShowAmountError(false);
  };

  const parsedEditAmount = Number(editAmount);
  const canSaveEdit = editAmount.trim().length > 0 && !Number.isNaN(parsedEditAmount) && parsedEditAmount > 0;

  const saveEdit = (entry: (typeof entries)[number], startedAt: number, endedAt: number) => {
    update({ ...withEditedTimes(entry, startedAt, endedAt), amountMl: parsedEditAmount, side: editSide });
    setEditingId(null);
  };

  const parsedManualAmount = Number(manualAmountMl);
  const canSaveManual = manualAmountMl.trim().length > 0 && !Number.isNaN(parsedManualAmount) && parsedManualAmount > 0;

  const saveManual = (startedAt: number, endedAt: number) => {
    addManual(startedAt, endedAt, parsedManualAmount, selectedSide);
    setManualAmountMl('');
  };

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('pumping.title')} />

            <View style={styles.sideRow} accessibilityRole="radiogroup" accessibilityLabel={t('pumping.side')}>
              {SIDES.map((s) => (
                <ChoiceButton
                  key={s}
                  label={t(SIDE_LABEL[s])}
                  selected={side === s}
                  disabled={runningSince != null}
                  onPress={() => setSelectedSide(s)}
                  fontSize={18}
                />
              ))}
            </View>

            <StatusCard
              label={session?.pausedAt != null ? t('trackers.paused') : t('trackers.currentDuration')}
              value={formatDuration(elapsed)}
              detail={runningSince != null ? t('trackers.startedAt', { time: formatClock(runningSince) }) : null}
            />

            {runningSince != null && (
              <View>
                <Text style={styles.label}>{t('trackers.amountMl')}</Text>
                <TextField
                  ref={amountInputRef}
                  value={amountMl}
                  onChangeText={(text) => {
                    setAmountMl(text);
                    setShowAmountError(false);
                  }}
                  placeholder="120"
                  accessibilityLabel={t('trackers.amountMl')}
                  keyboardType="numeric"
                  containerStyle={showAmountError && { borderColor: colors.errorInk, borderWidth: 1.5 }}
                />
                {showAmountError && <Text style={styles.error}>{t('pumping.amountNeeded')}</Text>}
              </View>
            )}

            <TrackerButton
              label={runningSince == null ? t('pumping.start') : t('pumping.finish')}
              tone={runningSince == null ? 'start' : 'stop'}
              withTimerIcon={runningSince == null}
              onPress={runningSince == null ? () => start(selectedSide) : handleStop}
            />

            <PauseContinueButton
              session={session}
              last={entries[0]}
              now={now}
              onPause={pause}
              onResume={resume}
              onContinue={() => {
                // Offer the ml typed last time again, to add to or keep.
                const ml = continueLast();
                if (ml != null) setAmountMl(String(ml));
              }}
            />

            {runningSince == null && (
              <ManualEntryToggle
                onSave={saveManual}
                extraValid={canSaveManual}
                extraFields={
                  <View>
                    <Text style={styles.label}>{t('trackers.amountMl')}</Text>
                    <TextField
                      value={manualAmountMl}
                      onChangeText={setManualAmountMl}
                      placeholder="120"
                      accessibilityLabel={t('trackers.amountMl')}
                      keyboardType="numeric"
                    />
                  </View>
                }
              />
            )}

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
              onSave={(startedAt, endedAt) => saveEdit(item, startedAt, endedAt)}
              onCancel={() => setEditingId(null)}
              extraValid={canSaveEdit}
              extraFields={
                <>
                  <OptionPills options={SIDES} value={editSide} onChange={setEditSide} label={(s) => t(SIDE_LABEL[s])} />
                  <View>
                    <Text style={styles.label}>{t('trackers.amountMl')}</Text>
                    <TextField
                      value={editAmount}
                      onChangeText={setEditAmount}
                      placeholder="120"
                      accessibilityLabel={t('trackers.amountMl')}
                      keyboardType="numeric"
                    />
                  </View>
                </>
              }
            />
          ) : (
            <SessionEntryRow
              startedAt={item.startedAt}
              durationMs={entryDurationMs(item)}
              detail={[item.side && t(SIDE_DETAIL[item.side]), t('pumping.row', { ml: item.amountMl })].filter(Boolean).join(' · ')}
              onPress={() => {
                setEditingId(item.id);
                setEditAmount(String(item.amountMl));
                setEditSide(item.side ?? 'both');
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

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // The whole screen scrolls as one list, so a row being edited can move up
  // above the keyboard. No gap: the history card is drawn across the rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
  label: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, marginBottom: 4 },
  error: { marginTop: spacing.xs, fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.errorInk },
  sideRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
