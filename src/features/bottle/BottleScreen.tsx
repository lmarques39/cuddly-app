import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { ChoiceButton } from '../../components/ChoiceButton';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { RemoveEntryButton } from '../../components/RemoveEntryButton';
import { TextField } from '../../components/TextField';
import { HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, TrackerButton } from '../../components/TrackerUI';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { BottleType } from '../../types/records';
import { formatClock } from '../../utils/time';
import { useBottle } from './useBottle';
import { ScreenHeader } from '../../components/ScreenHeader';

const TYPE_LABEL = {
  breastmilk: 'bottleTypes.breastmilk',
  formula: 'bottleTypes.formula',
  mixed: 'bottleTypes.mixed',
} as const satisfies Record<BottleType, string>;

/** Figma "Biberão" (#114). */
export function BottleScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { todayEntries, todayTotalMl, save, remove } = useBottle();
  const [amount, setAmount] = useState('');
  const [type_, setType] = useState<BottleType>('breastmilk');

  const canSave = Number(amount) > 0;

  const handleSave = async () => {
    if (!canSave) return;
    await save(Number(amount), type_);
    setAmount('');
  };

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('bottle.title')} />

            <View>
              <Text style={styles.label}>{t('trackers.amountMl')}</Text>
              <TextField
                value={amount}
                onChangeText={setAmount}
                keyboardType="number-pad"
                placeholder="120"
                accessibilityLabel={t('trackers.amountMl')}
                style={styles.amount}
              />
            </View>

            <View style={styles.types} accessibilityRole="radiogroup">
              {(Object.keys(TYPE_LABEL) as BottleType[]).map((bottleType) => (
                <ChoiceButton
                  key={bottleType}
                  label={t(TYPE_LABEL[bottleType])}
                  selected={type_ === bottleType}
                  onPress={() => setType(bottleType)}
                  style={styles.typeButton}
                />
              ))}
            </View>

            <TrackerButton label={t('bottle.save')} tone="start" disabled={!canSave} onPress={handleSave} />

            <HistoryCardTop title={t('home.latestTitle')} summary={t('bottle.today', { count: todayEntries.length, ml: todayTotalMl })} />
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
            <View style={styles.row}>
              <Text style={styles.rowTime}>{formatClock(item.at)}</Text>
              <Text style={styles.rowType}>{t(TYPE_LABEL[item.type])}</Text>
              <Text style={styles.rowTime}>{item.amountMl} ml</Text>
              <RemoveEntryButton onRemove={() => remove(item.id)} />
            </View>
          </HistoryCardRow>
        )}
      />
    </KeyboardAvoidingScreen>
  );
}

// Figma frame: the ml field full width, the three types stacked 206pt wide.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // The whole screen scrolls as one list. No gap: the history card is drawn across the rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
  label: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, marginBottom: 4 },
  amount: { fontFamily: fontFamily.bodyBold, fontSize: 18 },
  types: { alignItems: 'center', gap: spacing.lg },
  typeButton: { width: 206, flexGrow: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.softCardOutline,
  },
  rowTime: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  rowType: { flex: 1, fontFamily: fontFamily.bodyMedium, fontSize: 15, color: colors.ink },
}));
