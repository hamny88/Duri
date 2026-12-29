import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Divider, Empty, Header, PopButton, Screen, Tag, Txt } from '@/components/ui';
import { Bell, Icon } from '@/components/Doodles';
import { useCouple } from '@/lib/session';
import { useProposals } from '@/lib/data';
import { koreanDate } from '@/lib/dates';
import { colors } from '@/theme';
import type { DateProposal } from '@/lib/types';

const STATUS: Record<DateProposal['status'], { label: string; color: string }> = {
  pending: { label: '기다리는 중', color: colors.yellowLight },
  chosen: { label: '확정', color: colors.mint },
  countered: { label: '다른 거 제안', color: colors.blue },
  expired: { label: '응답 시간 지남', color: colors.beige },
};

/** 데이트 탭: 띵동! 보내기 + 지난 제안·데이트 로그 */
export default function Dates() {
  const router = useRouter();
  const { uid, coupleId, myName, partnerName } = useCouple();
  const { data } = useProposals(coupleId);
  const now = new Date();

  return (
    <Screen>
      <Header title="데이트" doodle={<Bell size={36} />} />
      <PopButton label="띵동! 보내기" icon={<Icon name="plus" size={18} color={colors.ink} strokeWidth={2.6} />} onPress={() => router.push('/propose')} />

      <View style={{ gap: 10 }}>
        <Txt display size={22}>우리의 데이트 로그</Txt>
        <Card style={{ paddingHorizontal: 16 }}>
          {data.length === 0 && <Empty text="아직 제안이 없어요. 띵동! 해 보세요" />}
          {data.map((p, i) => {
            const status = p.status === 'pending' && new Date(p.deadline) < now ? 'expired' : p.status;
            const s = STATUS[status];
            return (
              <View key={p.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Txt weight="medium">
                      {status === 'chosen' && p.chosenIndex != null ? `${p.category} · ${p.options[p.chosenIndex]}` : `${p.category} · ${p.options.join(' / ')}`}
                    </Txt>
                    <Txt size={12} color={colors.sub}>{`${koreanDate(p.date)} · ${p.proposerId === uid ? myName : partnerName} 제안`}</Txt>
                  </View>
                  <Tag label={s.label} color={s.color} />
                </View>
              </View>
            );
          })}
        </Card>
      </View>
    </Screen>
  );
}
