import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Bell, Icon } from './Doodles';
import { Card, Txt } from './ui';
import { colors, popSmall } from '../theme';
import type { DateProposal } from '../lib/types';

/** 홈 맨 위의 띵동! 알림. ⌃로 접고 ⌄로 펼쳐요 */
export function DingdongCard({
  proposal,
  proposerName,
  onChoose,
  busy,
}: {
  proposal: DateProposal;
  proposerName: string;
  onChoose: (index: number) => void;
  busy?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const message = `${proposal.whenLabel} ${proposeVerb(proposal.category)}고 해요. 뭐 할까요?`;

  if (!open) {
    return (
      <Card variant="pink" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, minHeight: 52 }}>
        <Txt display size={17}>띵동!</Txt>
        <Txt size={13} numberOfLines={1} style={{ flex: 1 }}>{`${proposerName}님이 ${proposeVerb(proposal.category)}고 해요`}</Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="알림 펼치기" accessibilityState={{ expanded: false }} onPress={() => setOpen(true)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronDown" size={20} color={colors.ink} strokeWidth={2.2} />
        </Pressable>
      </Card>
    );
  }

  return (
    <Card variant="pink" accessibilityRole="alert" style={{ flexDirection: 'row', gap: 12, paddingTop: 14, paddingBottom: 16, paddingLeft: 16, paddingRight: 4 }}>
      <Bell size={40} />
      <View style={{ flex: 1, gap: 10 }}>
        <View>
          <Txt display size={18}>띵동! <Txt size={12} color={colors.sub}>방금</Txt></Txt>
          <Txt size={14} style={{ lineHeight: 20, marginTop: 2 }}>
            <Txt size={14} weight="bold">{proposerName}</Txt>님이 {message}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {proposal.options.map((opt, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              disabled={busy}
              onPress={() => onChoose(i)}
              style={{ ...popSmall, borderColor: colors.brown, shadowColor: colors.soft, flexGrow: 1, minHeight: 44, minWidth: 100, borderRadius: 14, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }}
            >
              <Txt display size={16}>{opt}</Txt>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="알림 접기" accessibilityState={{ expanded: true }} onPress={() => setOpen(false)} style={{ width: 44, height: 44, marginTop: -8, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="chevronUp" size={20} color={colors.ink} strokeWidth={2.2} />
      </Pressable>
    </Card>
  );
}

/** '영화' → '영화 보자' */
export function proposeVerb(category: string): string {
  const map: Record<string, string> = { 영화: '영화 보자', 맛집: '맛집 가자', 산책: '산책하자', 전시: '전시 보러 가자', 집콕: '집콕하자' };
  return map[category] ?? `${category} 하자`;
}
