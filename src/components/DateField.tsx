import React, { useState } from 'react';
import { Pressable, StyleProp, Text, TextStyle, View } from 'react-native';
import { fontFamily, spacing } from '../theme/tokens';
import { createStyles } from '../theme/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { currentLocale } from '../i18n';
import { dateKey, MonthCalendar } from './MonthCalendar';

type Props = {
  label: string;
  value?: number;
  onChange: (epochMs: number) => void;
  placeholder?: string;
  labelStyle?: StyleProp<TextStyle>;
};

function parseDateKey(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

function formatLong(epochMs: number): string {
  return new Date(epochMs).toLocaleDateString(currentLocale(), { day: '2-digit', month: 'long', year: 'numeric' });
}

/** Tap-to-open calendar date field — no typing, no juggling 20 taps to page months. */
export function DateField({ label, value, onChange, placeholder, labelStyle }: Props) {
  const { t } = useTranslation();
  const styles = useStyles();
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatLong(value) : (placeholder ?? t('common.chooseDate'))}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={styles.field}
      >
        <Text style={[styles.fieldText, !value && styles.fieldPlaceholder]}>
          {value ? formatLong(value) : (placeholder ?? t('common.chooseDate'))}
        </Text>
        <Text style={styles.chevron}>{open ? '▴' : '▾'}</Text>
      </Pressable>
      {open && (
        <View style={styles.calendarWrap}>
          <MonthCalendar
            markedDates={{}}
            selectedKey={value ? dateKey(value) : null}
            initialMonth={value ? new Date(value) : undefined}
            onSelectDate={(key) => {
              onChange(parseDateKey(key));
              setOpen(false);
            }}
          />
        </View>
      )}
    </View>
  );
}

const useStyles = createStyles((colors, type) => ({
  label: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.inkSecondary, marginBottom: spacing.xs },
  // Same pill as TextField (Figma, #114).
  field: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 25,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.fieldBg,
    boxShadow: colors.fieldInnerShadow,
    paddingHorizontal: spacing.md,
  },
  fieldText: { fontFamily: fontFamily.bodyMedium, fontSize: 16, color: colors.ink },
  fieldPlaceholder: { color: colors.inkMuted, fontFamily: fontFamily.body },
  chevron: { color: colors.inkMuted, fontSize: 13 },
  calendarWrap: { marginTop: spacing.sm },
}));
