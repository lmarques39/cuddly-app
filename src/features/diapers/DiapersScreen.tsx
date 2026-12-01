import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RemoveEntryButton } from '../../components/RemoveEntryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { HistoryCardBottom, HistoryCardEmpty, HistoryCardRow, HistoryCardTop, StatusCard, TrackerButton } from '../../components/TrackerUI';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { DiaperType } from '../../types/records';
import { formatClock, formatSince } from '../../utils/time';
import { useDiapers } from './useDiapers';

const TYPE_LABEL = { wet: 'diaperTypes.wet', dirty: 'diaperTypes.dirty', both: 'diaperTypes.both' } as const satisfies Record<DiaperType, string>;

/** Figma "Fraldas" (#114): one tap on Xixi / Cocó / Ambos logs the change. */
export function DiapersScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { todayEntries, lastEntry, register, remove } = useDiapers();
  const [, forceTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title={t('diapers.title')} />

            <StatusCard
              label={t('diapers.lastChange')}
              value={lastEntry ? formatSince(lastEntry.at) : t('diapers.none')}
              detail={lastEntry ? t('diapers.typeAt', { type: t(TYPE_LABEL[lastEntry.type]), time: formatClock(lastEntry.at) }) : null}
            />

            <View style={styles.buttons}>
              {(['wet', 'dirty', 'both'] as DiaperType[]).map((diaperType) => (
                <TrackerButton key={diaperType} label={t(TYPE_LABEL[diaperType])} width={206} onPress={() => register(diaperType)} />
              ))}
            </View>

            <HistoryCardTop title={t('home.latestTitle')} summary={t('diapers.today', { count: todayEntries.length })} />
          </View>
        }
        data={todayEntries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<HistoryCardEmpty text={t('trackers.noneToday')} />}
        ListFooterComponent={<HistoryCardBottom />}
        renderItem={({ item }) => (
          <HistoryCardRow>
            <View style={styles.row}>
              <Text style={styles.rowTime}>{formatClock(item.at)}</Text>
              <Text style={styles.rowType}>{t(TYPE_LABEL[item.type])}</Text>
              <RemoveEntryButton onRemove={() => remove(item.id)} />
            </View>
          </HistoryCardRow>
        )}
      />
    </SafeAreaView>
  );
}

// Figma frame: the three buttons 206pt wide, 33pt apart.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  // No gap: the "Últimos registos" card is drawn across the list's rows.
  list: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  header: { gap: spacing.lg },
  buttons: { gap: spacing.lg },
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
