import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Card, CheckBox, Chip, Divider, Empty, Header, RoundButton, Screen, Txt } from '@/components/ui';
import { Basket, Icon } from '@/components/Doodles';
import { useCouple } from '@/lib/session';
import { addItem, addList, deleteItem, ensureDefaultList, toggleItem, useItems, useLists, voteItem } from '@/lib/data';
import { colors, fonts, popSmall, softCard } from '@/theme';
import type { ShoppingItem } from '@/lib/types';

export default function Shopping() {
  const { uid, coupleId, myName, partnerId, partnerName } = useCouple();
  const { data: lists } = useLists(coupleId);
  const [listId, setListId] = useState<string | null>(null);
  const { data: items } = useItems(coupleId, listId);
  const [text, setText] = useState('');

  useEffect(() => {
    if (coupleId) ensureDefaultList(coupleId).catch(() => undefined);
  }, [coupleId]);
  useEffect(() => {
    if (lists[0] && (!listId || !lists.some((l) => l.id === listId))) setListId(lists[0].id);
  }, [lists, listId]);

  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);
  const ups = items.reduce((n, i) => n + Object.values(i.votes ?? {}).filter((v) => v === 1).length, 0);
  const downs = items.reduce((n, i) => n + Object.values(i.votes ?? {}).filter((v) => v === -1).length, 0);
  const progress = items.length ? done.length / items.length : 0;

  async function add() {
    const name = text.trim();
    if (!name || !listId) return;
    setText('');
    await addItem(coupleId, listId, name, uid);
  }

  function newList() {
    if (Platform.OS === 'ios') {
      Alert.prompt('새 목록', '목록 이름을 적어 주세요 (예: 코스트코)', async (name) => {
        if (name?.trim()) await addList(coupleId, name.trim(), lists.length);
      });
    } else {
      // 안드로이드에는 입력 팝업이 없어 기본 이름으로 만들어요
      addList(coupleId, `목록 ${lists.length + 1}`, lists.length);
    }
  }

  const who = (item: ShoppingItem) => `${item.authorId === uid ? myName : partnerName} 추가${item.note ? ` · ${item.note}` : ''}`;

  return (
    <Screen>
      <Header title="장보기" doodle={<Basket size={38} />} right={<RoundButton icon="plus" label="목록 추가" onPress={newList} />} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8, paddingBottom: 4 }}>
        {lists.map((l) => (
          <Chip key={l.id} label={l.name} selected={l.id === listId} onPress={() => setListId(l.id)} />
        ))}
      </ScrollView>

      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt size={13} color={colors.sub}>{`${items.length}개 중 ${done.length}개 완료`}</Txt>
          <Txt size={13} color={colors.sub}>{`👍 ${ups} · 👎 ${downs}`}</Txt>
        </View>
        <View style={{ height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.brown, backgroundColor: colors.card, overflow: 'hidden' }}>
          <View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: colors.pink }} />
        </View>
      </View>

      <View style={{ ...softCard, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 6 }}>
        <Icon name="plus" size={18} color={colors.sub} strokeWidth={2.4} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
          returnKeyType="done"
          placeholder="살 것 추가하기"
          placeholderTextColor={colors.soft}
          accessibilityLabel="살 것 추가하기"
          style={{ flex: 1, minHeight: 48, fontFamily: fonts.body, fontSize: 15, color: colors.ink }}
        />
      </View>

      <Card style={{ paddingHorizontal: 16 }}>
        {open.length === 0 && <Empty text="다 샀어요! 🎉" />}
        {open.map((item, i) => (
          <View key={item.id}>
            {i > 0 && <Divider />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62 }}>
              <CheckBox checked={false} label={`${item.name} 구매 완료`} onPress={() => toggleItem(coupleId, item)} />
              <Pressable
                style={{ flex: 1 }}
                onLongPress={() => Alert.alert('항목 삭제', `'${item.name}'을(를) 지울까요?`, [{ text: '취소' }, { text: '삭제', style: 'destructive', onPress: () => deleteItem(coupleId, item.id) }])}
              >
                <Txt weight="medium">{item.name}</Txt>
                <Txt size={12} color={colors.sub}>{who(item)}</Txt>
              </Pressable>
              <VoteButtons item={item} uid={uid} partnerId={partnerId} onVote={(v) => voteItem(coupleId, item, uid, v)} />
            </View>
          </View>
        ))}
      </Card>

      {done.length > 0 && (
        <View style={{ gap: 2 }}>
          <Txt display size={16} color={colors.sub}>{`완료 ${done.length}`}</Txt>
          {done.map((item) => (
            <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
              <CheckBox checked label={`${item.name} 구매 완료 취소`} onPress={() => toggleItem(coupleId, item)} />
              <Txt color={colors.sub} style={{ textDecorationLine: 'line-through' }}>{item.name}</Txt>
            </View>
          ))}
        </View>
      )}
      <Txt size={12} color={colors.sub}>항목을 길게 누르면 지울 수 있어요.</Txt>
    </Screen>
  );
}

/** 내 투표는 버튼 상태로, 파트너 투표는 작은 숫자로 보여줘요 */
function VoteButtons({ item, uid, partnerId, onVote }: { item: ShoppingItem; uid: string; partnerId: string | null; onVote: (v: 1 | -1) => void }) {
  const mine = item.votes?.[uid];
  const theirs = partnerId ? item.votes?.[partnerId] : undefined;
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {([1, -1] as const).map((v) => {
        const on = mine === v;
        const partnerToo = theirs === v;
        return (
          <Pressable
            key={v}
            accessibilityRole="button"
            accessibilityLabel={v === 1 ? '따봉' : '언따봉'}
            accessibilityState={{ selected: on }}
            onPress={() => onVote(v)}
            style={[
              { width: 44, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
              on ? { ...popSmall, backgroundColor: colors.pink } : { borderColor: colors.soft, backgroundColor: colors.card, opacity: partnerToo ? 1 : 0.5 },
            ]}
          >
            <Txt size={17}>{v === 1 ? '👍' : '👎'}</Txt>
            {partnerToo && <View style={{ position: 'absolute', top: -5, right: -5, width: 12, height: 12, borderRadius: 6, borderWidth: 1.6, borderColor: colors.brown, backgroundColor: colors.mint }} />}
          </Pressable>
        );
      })}
    </View>
  );
}
