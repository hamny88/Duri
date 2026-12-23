import React, { useState } from 'react';
import { Modal, Platform, Pressable, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Icon } from './Doodles';
import { PopButton, Txt } from './ui';
import { parseYmd, ymd } from '../lib/dates';
import { colors, fonts, softCard } from '../theme';

const VALID = /^\d{4}-\d{2}-\d{2}$/;

/** 숫자만 쳐도 1995-03-08 형태로 하이픈을 넣어줘요 */
function formatTyped(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

/**
 * 날짜 입력: 직접 타이핑(YYYY-MM-DD)도 되고, 달력 버튼으로 고를 수도 있어요.
 * 값은 항상 'YYYY-MM-DD' 문자열 (비어 있으면 '').
 */
export function DateField({
  label,
  value,
  onChange,
  placeholder = '1995-03-08',
  maximumDate,
  minimumDate,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maximumDate?: Date;
  minimumDate?: Date;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(new Date());
  const invalid = value.length === 10 && !VALID.test(value);

  function openPicker() {
    setDraft(VALID.test(value) ? parseYmd(value) : new Date(1995, 0, 1));
    setOpen(true);
  }

  function onPick(e: DateTimePickerEvent, d?: Date) {
    if (Platform.OS === 'android') {
      // 안드로이드는 시스템 달력 창이 떴다가 고르면 바로 닫혀요
      setOpen(false);
      if (e.type === 'set' && d) onChange(ymd(d));
    } else if (d) {
      setDraft(d);
    }
  }

  return (
    <View style={{ gap: 6 }}>
      <Txt display size={16} color={colors.sub}>{label}</Txt>
      <View style={{ ...softCard, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 4 }}>
        <TextInput
          value={value}
          onChangeText={(t) => onChange(formatTyped(t))}
          placeholder={placeholder}
          placeholderTextColor={colors.soft}
          keyboardType="number-pad"
          maxLength={10}
          accessibilityLabel={`${label}, 숫자로 입력`}
          style={{ flex: 1, minHeight: 50, fontFamily: fonts.body, fontSize: 15, color: colors.ink }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} 달력에서 고르기`}
          onPress={openPicker}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="calendar" size={22} color={colors.brown} fill={colors.pinkLight} strokeWidth={1.8} />
        </Pressable>
      </View>
      {invalid && <Txt size={12} color={colors.sunday}>날짜를 다시 확인해 주세요</Txt>}

      {open && Platform.OS === 'android' && (
        <DateTimePicker value={draft} mode="date" onChange={onPick} maximumDate={maximumDate} minimumDate={minimumDate} />
      )}

      {Platform.OS === 'ios' && (
        <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <Pressable accessibilityLabel="닫기" onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(74,48,32,0.3)' }} />
          <View style={{ backgroundColor: colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 2.5, borderColor: colors.brown, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36, gap: 8 }}>
            <Txt display size={20}>{label}</Txt>
            <DateTimePicker
              value={draft}
              mode="date"
              display="spinner"
              locale="ko-KR"
              onChange={onPick}
              maximumDate={maximumDate}
              minimumDate={minimumDate}
              themeVariant="light"
              textColor={colors.ink}
            />
            <PopButton
              label="완료"
              onPress={() => {
                onChange(ymd(draft));
                setOpen(false);
              }}
            />
          </View>
        </Modal>
      )}
    </View>
  );
}
