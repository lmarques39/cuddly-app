import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { ChoiceButton } from '../../components/ChoiceButton';
import { DateField } from '../../components/DateField';
import { TextField } from '../../components/TextField';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { AuthLabel, AuthLayout, AuthStep, AuthTitle } from './AuthLayout';
import { BabySex } from '../../types/records';

export type BabyInfo = {
  name: string;
  alreadyBorn: boolean;
  dueDate?: number;
  birthDate?: number;
  sex?: BabySex;
};

type Props = {
  onFinish: (baby: BabyInfo) => void;
};

export const SEX_LABEL = {
  menina: 'auth.baby.sexes.menina',
  menino: 'auth.baby.sexes.menino',
  prefiro_nao_dizer: 'auth.baby.sexes.prefiro_nao_dizer',
} as const satisfies Record<BabySex, string>;

export function RegisterBabyScreen({ onFinish }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [alreadyBorn, setAlreadyBorn] = useState(false);
  const [name, setName] = useState('');
  const [dateMs, setDateMs] = useState<number | undefined>(undefined);
  const [sex, setSex] = useState<BabySex | undefined>(undefined);

  const handleFinish = () => {
    onFinish({
      name: name.trim(),
      alreadyBorn,
      dueDate: alreadyBorn ? undefined : dateMs,
      birthDate: alreadyBorn ? dateMs : undefined,
      sex,
    });
  };

  return (
    <AuthLayout
      footer={
        <>
          <BigButton
            label={t('auth.baby.finish')}
            background={colors.goSoft}
            foreground={colors.goInk}
            onPress={handleFinish}
            style={styles.mainButton}
            labelStyle={styles.mainButtonLabel}
          />
          <AuthStep>{t('auth.step', { step: 2, total: 2 })}</AuthStep>
        </>
      }
    >
      <AuthTitle title={t('auth.baby.title')} subtitle={t('auth.baby.subtitle')} />

      <View>
        <AuthLabel>{t('auth.baby.born')}</AuthLabel>
        <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={t('auth.baby.born')}>
          <ChoiceButton label={t('auth.baby.yes')} selected={alreadyBorn} onPress={() => setAlreadyBorn(true)} />
          <ChoiceButton label={t('auth.baby.notYet')} selected={!alreadyBorn} onPress={() => setAlreadyBorn(false)} />
        </View>
      </View>

      <View>
        <AuthLabel>{t('auth.baby.nickname')}</AuthLabel>
        <TextField value={name} onChangeText={setName} placeholder={t('common.optional')} accessibilityLabel={t('auth.baby.nickname')} style={styles.nameInput} />
      </View>

      <DateField
        label={alreadyBorn ? t('auth.baby.birthDate') : t('auth.baby.dueDate')}
        value={dateMs}
        onChange={setDateMs}
        placeholder={alreadyBorn ? t('auth.baby.whenBorn') : t('auth.baby.duePlaceholder')}
        labelStyle={styles.dateLabel}
      />

      <View>
        <AuthLabel>{t('auth.baby.sex')}</AuthLabel>
        <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={t('auth.baby.sex')}>
          {(Object.keys(SEX_LABEL) as BabySex[]).map((s) => (
            <ChoiceButton key={s} label={t(SEX_LABEL[s])} selected={sex === s} onPress={() => setSex(s)} fontSize={s === 'prefiro_nao_dizer' ? 15 : 20} />
          ))}
        </View>
      </View>
    </AuthLayout>
  );
}

const useStyles = createStyles((colors) => ({
  // Wraps rather than running off the edge — a picked option grows a ✓, and text may be enlarged (WCAG 1.4.4).
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingVertical: 4 },
  nameInput: { textAlign: 'center', fontFamily: fontFamily.bodyBold, fontSize: 18 },
  // Same as AuthLabel — DateField's own label is the small grey caption used elsewhere.
  dateLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink, marginBottom: 4 },
  mainButton: { width: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 22 },
}));
