import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { TextField } from '../../components/TextField';
import { fontFamily } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { AuthError, AuthLabel, AuthLayout, AuthTitle } from '../auth/AuthLayout';

type Props = {
  inviterName: string | null;
  defaultName: string;
  onAccept: (name: string) => Promise<void>;
  onDecline: () => void;
  error?: string | null;
};

/**
 * Shown instead of the normal "criar a tua família" onboarding when a brand
 * new sign-up's email matches a pending invite (see App.tsx's routeNewUser).
 * acceptInvite() needs a name — defaultName comes from the Google profile
 * when signing in via OAuth, but stays editable either way.
 */
export function AcceptInviteScreen({ inviterName, defaultName, onAccept, onDecline, error }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [name, setName] = useState(defaultName);
  const [accepting, setAccepting] = useState(false);

  const canAccept = name.trim().length > 0 && !accepting;

  const handleAccept = async () => {
    if (!canAccept) return;
    setAccepting(true);
    try {
      await onAccept(name.trim());
    } finally {
      setAccepting(false);
    }
  };

  return (
    <AuthLayout
      footer={
        <>
          <BigButton
            label={accepting ? t('caregivers.accept.accepting') : t('caregivers.accept.accept')}
            background={colors.goSoft}
            foreground={colors.goInk}
            onPress={handleAccept}
            disabled={!canAccept}
            style={styles.mainButton}
            labelStyle={styles.mainButtonLabel}
          />
          <Pressable onPress={onDecline} hitSlop={12}>
            <Text style={styles.link}>{t('caregivers.accept.decline')}</Text>
          </Pressable>
        </>
      }
    >
      <AuthTitle
        title={t('caregivers.accept.title')}
        subtitle={inviterName ? t('caregivers.accept.byName', { name: inviterName }) : t('caregivers.accept.anonymous')}
      />

      {error && <AuthError message={error} />}

      <View>
        <AuthLabel>{t('caregivers.accept.name')}</AuthLabel>
        <TextField value={name} onChangeText={setName} placeholder={t('caregivers.accept.namePlaceholder')} accessibilityLabel={t('caregivers.accept.name')} autoComplete="name" />
      </View>
    </AuthLayout>
  );
}

const useStyles = createStyles((colors) => ({
  mainButton: { width: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 22 },
  link: { fontFamily: fontFamily.bodyBold, fontSize: 14, color: colors.primary, textAlign: 'center' },
}));
