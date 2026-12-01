import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton } from '../../components/BigButton';
import { IdentityCard } from '../../components/SettingsUI';
import { IconAction } from '../../components/IconAction';
import { inviteCaregiver } from '../caregivers/inviteCaregiver';
import { InviteCaregiverForm } from '../caregivers/InviteCaregiverForm';
import { removeCaregiver } from '../caregivers/removeCaregiver';
import { useCuidadores } from '../caregivers/useCuidadores';
import { ROLE_LABEL, ParentRole } from '../auth/RegisterParentScreen';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { Invite, Member } from '../../types/records';
import { confirmDestructive } from '../../utils/confirm';
import { formatSince } from '../../utils/time';
import { ScreenHeader } from '../../components/ScreenHeader';

type Row = { kind: 'member'; data: Member } | { kind: 'invite'; data: Invite };

export function CuidadoresScreen() {
  const { t } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const { members, pendingInvites, currentUid } = useCuidadores();
  const [inviting, setInviting] = useState(false);

  const rows: Row[] = [
    ...members.map((m): Row => ({ kind: 'member', data: m })),
    ...pendingInvites.map((i): Row => ({ kind: 'invite', data: i })),
  ];

  const handleInvite = async (email: string) => {
    await inviteCaregiver(email);
    setInviting(false);
  };

  const confirmRemove = async (member: Member) => {
    const confirmed = await confirmDestructive(
      t('caregivers.removeTitle'),
      t('caregivers.removeMessage', { name: member.name })
    );
    if (confirmed) removeCaregiver(member.id);
  };

  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <ScreenHeader title={t('caregivers.title')} inset={23} />

      <FlatList
        data={rows}
        keyExtractor={(row) => (row.kind === 'member' ? `member-${row.data.id}` : `invite-${row.data.id}`)}
        contentContainerStyle={{ gap: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.lg }}
        ListEmptyComponent={<Text style={type.caption}>{t('caregivers.empty')}</Text>}
        renderItem={({ item }) =>
          item.kind === 'member' ? (
            <IdentityCard
              compact
              name={item.data.name}
              detail={item.data.role in ROLE_LABEL ? t(ROLE_LABEL[item.data.role as ParentRole]) : item.data.role}
              right={
                item.data.id === currentUid ? (
                  <Text style={styles.you}>{t('caregivers.you')}</Text>
                ) : (
                  <IconAction kind="remove" onPress={() => confirmRemove(item.data)} />
                )
              }
            />
          ) : (
            <IdentityCard compact name={item.data.email} detail={t('caregivers.pending', { since: formatSince(item.data.invitedAt) })} />
          )
        }
      />

      <View style={styles.footer}>
        {inviting ? <InviteCaregiverForm onInvite={handleInvite} /> : null}
        <BigButton
          label={inviting ? t('common.close') : t('caregivers.invite')}
          background={colors.surface}
          foreground={colors.ink}
          onPress={() => setInviting((current) => !current)}
          style={styles.inviteButton}
          labelStyle={styles.inviteLabel}
        />
      </View>
    </SafeAreaView>
  );
}

// Figma "Cuidadores" (#114): one who-card per person — "Tu" on your own —
// and a white "Convidar cuidador" at the bottom.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: 23, gap: spacing.md },
  you: { fontFamily: fontFamily.bodyExtraBold, fontSize: 13, color: colors.ink },
  footer: { gap: spacing.sm, paddingBottom: spacing.md },
  inviteButton: { alignSelf: 'center', minWidth: 251, minHeight: 47 },
  inviteLabel: { fontSize: 20 },
}));
