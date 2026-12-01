import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { ChoiceButton } from '../../components/ChoiceButton';
import { TextField } from '../../components/TextField';
import { spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { AuthError, AuthLabel, AuthLayout, AuthStep, AuthTitle } from './AuthLayout';

export type ParentRole = 'mae' | 'pai' | 'cuidador';

export type ParentInfo = {
  name: string;
  role: ParentRole;
  email: string;
  phone: string;
};

type Props = {
  // Already captured on the previous screen (account creation) — shown
  // read-only here instead of asked again.
  email: string;
  onContinue: (parent: ParentInfo) => void;
  error?: string | null;
};

/** Translation key of each role's label (#118) — render with t(ROLE_LABEL[role]). */
export const ROLE_LABEL = {
  mae: 'auth.parent.roles.mae',
  pai: 'auth.parent.roles.pai',
  cuidador: 'auth.parent.roles.cuidador',
} as const satisfies Record<ParentRole, string>;

export function RegisterParentScreen({ email, onContinue, error }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [name, setName] = useState('');
  const [role, setRole] = useState<ParentRole>('mae');
  const [phone, setPhone] = useState('');

  const canContinue = name.trim().length > 0;

  return (
    <AuthLayout
      footer={
        <>
          <BigButton
            label={t('common.continue')}
            background={colors.surface}
            foreground={colors.ink}
            onPress={() => canContinue && onContinue({ name: name.trim(), role, email, phone: phone.trim() })}
            disabled={!canContinue}
            style={styles.mainButton}
            labelStyle={styles.mainButtonLabel}
          />
          <AuthStep>{t('auth.step', { step: 1, total: 2 })}</AuthStep>
        </>
      }
    >
      <AuthTitle title={t('auth.parent.title')} subtitle={t('auth.parent.subtitle')} />

      {error && <AuthError message={error} />}

      <View>
        <AuthLabel>{t('auth.parent.name')}</AuthLabel>
        <TextField value={name} onChangeText={setName} placeholder={t('auth.parent.namePlaceholder')} accessibilityLabel={t('auth.parent.name')} autoComplete="name" />
      </View>

      <View>
        <AuthLabel>{t('auth.parent.role')}</AuthLabel>
        <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={t('auth.parent.role')}>
          {ROLE_ORDER.map((r) => (
            <ChoiceButton key={r} label={t(ROLE_LABEL[r])} selected={role === r} onPress={() => setRole(r)} fontSize={20} />
          ))}
        </View>
      </View>

      <View>
        <AuthLabel>{t('auth.email')}</AuthLabel>
        {/* Already given when the account was made — shown, not asked again. */}
        <TextField value={email} editable={false} accessibilityLabel={t('auth.parent.account')} />
      </View>

      <View>
        <AuthLabel>{t('auth.parent.phone')}</AuthLabel>
        <TextField value={phone} onChangeText={setPhone} placeholder="+351" accessibilityLabel={t('auth.parent.phone')} keyboardType="phone-pad" autoComplete="tel" />
      </View>
    </AuthLayout>
  );
}

// Pai · Mãe · Cuidador, as in the Figma "registo" frame.
const ROLE_ORDER: ParentRole[] = ['pai', 'mae', 'cuidador'];

const useStyles = createStyles(() => ({
  // Wraps rather than running off the edge — a picked option grows a ✓, and text may be enlarged (WCAG 1.4.4).
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingVertical: 4 },
  mainButton: { width: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 22 },
}));
