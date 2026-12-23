import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewProps,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { colors, fonts, pop, popSmall, radius, softCard } from '../theme';
import { Icon } from './Doodles';

type TxtProps = TextProps & { display?: boolean; weight?: 'regular' | 'medium' | 'bold'; size?: number; color?: string };

/** 기본 글자. display=true면 주아체(제목·버튼·숫자) */
export function Txt({ display, weight = 'regular', size = 15, color = colors.ink, style, ...rest }: TxtProps) {
  const fontFamily = display ? fonts.display : weight === 'bold' ? fonts.bold : weight === 'medium' ? fonts.medium : fonts.body;
  return <Text {...rest} style={[{ fontFamily, fontSize: size, color }, style]} />;
}

/** 크림색 바탕 + 점무늬 */
export function DottedBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id="dots" width={22} height={22} patternUnits="userSpaceOnUse">
          <Circle cx={11} cy={11} r={1.4} fill={colors.dot} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={colors.bg} />
      <Rect width="100%" height="100%" fill="url(#dots)" />
    </Svg>
  );
}

export function Screen({ children, scroll = true, footer }: { children: React.ReactNode; scroll?: boolean; footer?: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DottedBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* 키보드가 올라오면 화면 높이를 줄여서 아래 버튼까지 스크롤할 수 있게 해요 */}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {scroll ? (
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.content, { flex: 1 }]}>{children}</View>
          )}
          {footer}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function Card({ children, style, variant = 'soft', ...rest }: ViewProps & { children: React.ReactNode; style?: StyleProp<ViewStyle>; variant?: 'soft' | 'pop' | 'pink' | 'blue' | 'yellow' }) {
  const base: ViewStyle =
    variant === 'soft'
      ? softCard
      : variant === 'pop'
        ? { ...pop, backgroundColor: colors.card, borderRadius: radius.card }
        : variant === 'pink'
          ? { ...pop, backgroundColor: colors.pinkLight, borderRadius: radius.card }
          : variant === 'blue'
            ? { ...pop, borderColor: colors.blueBorder, shadowColor: colors.blueShadow, backgroundColor: colors.blue, borderRadius: radius.card }
            : { backgroundColor: colors.yellowLight, borderWidth: 2.5, borderColor: colors.yellowBorder, borderRadius: radius.card };
  return <View {...rest} style={[base, style]}>{children}</View>;
}

export function PopButton({ label, onPress, tone = 'pink', disabled, style, icon }: { label: string; onPress?: () => void; tone?: 'pink' | 'white'; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.popBtn,
        { backgroundColor: tone === 'pink' ? colors.pink : colors.card, opacity: disabled ? 0.5 : 1 },
        pressed && { transform: [{ translateX: 2 }, { translateY: 3 }], shadowOffset: { width: 0, height: 0 } },
        style,
      ]}
    >
      {icon}
      <Txt display size={17}>{label}</Txt>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected ? { ...popSmall, backgroundColor: colors.pink } : { borderColor: colors.soft, backgroundColor: colors.card }]}
    >
      <Txt display size={15}>{label}</Txt>
    </Pressable>
  );
}

export function RoundButton({ icon, label, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={styles.round}>
      <Icon name={icon} size={20} color={colors.ink} strokeWidth={2} />
    </Pressable>
  );
}

export function Header({ title, doodle, right }: { title: string; doodle?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {doodle}
        <Txt display size={30} accessibilityRole="header">{title}</Txt>
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({ title, doodle, right, sub }: { title: string; doodle?: React.ReactNode; right?: React.ReactNode; sub?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      {doodle}
      <Txt display size={22} style={{ flexShrink: 1 }}>
        {title}
        {sub ? <Txt size={13} color={colors.sub}>{`  ${sub}`}</Txt> : null}
      </Txt>
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

export function CheckBox({ checked, onPress, label }: { checked: boolean; onPress?: () => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={12}
      style={[styles.check, checked && { backgroundColor: colors.brown }]}
    >
      {checked && <Txt size={13} color={colors.white} weight="bold">✓</Txt>}
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt display size={16} color={colors.sub}>{label}</Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.soft}
        {...props}
        style={[styles.input, props.style]}
      />
    </View>
  );
}

export function Tag({ label, color = colors.beige }: { label: string; color?: string }) {
  return (
    <View style={{ backgroundColor: color, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Txt display size={14}>{label}</Txt>
    </View>
  );
}

export function Divider() {
  return <View style={{ borderBottomWidth: 2, borderStyle: 'dotted', borderColor: colors.divider }} />;
}

export function Empty({ text }: { text: string }) {
  return (
    <View style={{ paddingVertical: 18, alignItems: 'center' }}>
      <Txt size={13} color={colors.sub}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  popBtn: {
    ...pop,
    minHeight: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 18,
  },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 2, justifyContent: 'center' },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.brown,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadowSoft,
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.brown, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  input: {
    ...softCard,
    minHeight: 50,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
});
