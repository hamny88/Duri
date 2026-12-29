import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Bell, Icon } from './Doodles';
import { Card, Txt } from './ui';
import { colors, popSmall } from '../theme';
import type { DateProposal } from '../lib/types';

/** 홈 맨 위의 띵동! 알림. ⌃로 접고 ⌄로 펼쳐요 */
/** 카드 오른쪽 위 빨간 동그라미: 쌓인 띵동 개수 (2개 이상일 때만) */
function CountBadge({ count }: { count: number }) {
  if (count < 2) return null;
  return (
    <View
      accessibilityLabel={`띵동 ${count}개`}
      style={{ position: 'absolute', top: -10, right: -10, minWidth: 26, height: 26, borderRadius: 13, paddingHorizontal: 6, backgroundColor: '#E5484D', borderWidth: 2, borderColor: colors.brown, alignItems: 'center', justifyContent: 'center', zIndex: 2 }}
    >
      <Txt display size={14} color={colors.white}>{count}</Txt>
    </View>
  );
}

function deadlineLabel(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = `${d.getMinutes()}`.padStart(2, '0');
  return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${m}까지`;
}

/** 내가 보낸 띵동: 파트너 응답을 기다리는 중 (고를 수 없고 보기만) */
export function DingdongWaitingCard({ proposal, partnerName, count }: { proposal: DateProposal; partnerName: string; count: number }) {
  const [open, setOpen] = useState(true);
  return (
    <View>
      <CountBadge count={count} />
      {open ? (
        <Card variant="pink" accessibilityRole="summary" style={{ flexDirection: 'row', gap: 12, paddingTop: 14, paddingBottom: 16, paddingLeft: 16, paddingRight: 4, backgroundColor: colors.card }}>
          <Bell size={40} />
          <View style={{ flex: 1, gap: 8 }}>
            <View>
              <Txt display size={18}>띵동! <Txt size={12} color={colors.sub}>기다리는 중</Txt></Txt>
              <Txt size={14} style={{ lineHeight: 20, marginTop: 2 }}>
                <Txt size={14} weight="bold">{partnerName}</Txt>님의 응답을 기다리고 있어요...
              </Txt>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {proposal.options.map((opt, i) => (
                <View key={i} style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: colors.soft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Txt display size={14} color={colors.sub}>{opt}</Txt>
                </View>
              ))}
            </View>
            <Txt size={12} color={colors.sub}>{`${proposal.whenLabel} · ${proposal.category} · 응답 기한 ${deadlineLabel(proposal.deadline)}`}</Txt>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="접기" accessibilityState={{ expanded: true }} onPress={() => setOpen(false)} style={{ width: 44, height: 44, marginTop: -8, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chevronUp" size={20} color={colors.ink} strokeWidth={2.2} />
          </Pressable>
        </Card>
      ) : (
        <Card variant="pink" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, minHeight: 52, backgroundColor: colors.card }}>
          <Txt display size={17}>띵동!</Txt>
          <Txt size={13} numberOfLines={1} style={{ flex: 1 }}>{`${partnerName}님 응답을 기다리는 중`}</Txt>
          <Pressable accessibilityRole="button" accessibilityLabel="펼치기" accessibilityState={{ expanded: false }} onPress={() => setOpen(true)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chevronDown" size={20} color={colors.ink} strokeWidth={2.2} />
          </Pressable>
        </Card>
      )}
    </View>
  );
}

export function DingdongCard({
  proposal,
  proposerName,
  onChoose,
  busy,
  count = 1,
}: {
  proposal: DateProposal;
  proposerName: string;
  onChoose: (index: number) => void;
  busy?: boolean;
  /** 아직 답하지 않은 받은 띵동 개수 */
  count?: number;
}) {
  const [open, setOpen] = useState(true);
  const message = `${proposal.whenLabel} ${proposeVerb(proposal.category)}고 해요. 뭐 할까요?`;

  if (!open) {
    return (
      <View>
      <CountBadge count={count} />
      <Card variant="pink" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, minHeight: 52 }}>
        <Txt display size={17}>띵동!</Txt>
        <Txt size={13} numberOfLines={1} style={{ flex: 1 }}>{`${proposerName}님이 ${proposeVerb(proposal.category)}고 해요`}</Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="알림 펼치기" accessibilityState={{ expanded: false }} onPress={() => setOpen(true)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronDown" size={20} color={colors.ink} strokeWidth={2.2} />
        </Pressable>
      </Card>
      </View>
    );
  }

  return (
    <View>
    <CountBadge count={count} />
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
    </View>
  );
}

/** '영화' → '영화 보자' */
export function proposeVerb(category: string): string {
  const map: Record<string, string> = { 영화: '영화 보자', 맛집: '맛집 가자', 산책: '산책하자', 전시: '전시 보러 가자', 집콕: '집콕하자' };
  return map[category] ?? `${category} 하자`;
}
