import React from 'react';
import { Pressable, View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Doodles';
import { Txt } from '@/components/ui';
import { colors, popSmall } from '@/theme';

const TABS: Record<string, { label: string; icon: React.ComponentProps<typeof Icon>['name'] }> = {
  index: { label: '홈', icon: 'home' },
  calendar: { label: '캘린더', icon: 'calendar' },
  shopping: { label: '장보기', icon: 'basket' },
  dates: { label: '데이트', icon: 'heart' },
  anniversaries: { label: '기념일', icon: 'gift' },
};

const ORDER = ['index', 'calendar', 'shopping', 'dates', 'anniversaries'] as const;
const PATH: Record<(typeof ORDER)[number], string> = {
  index: '/',
  calendar: '/calendar',
  shopping: '/shopping',
  dates: '/dates',
  anniversaries: '/anniversaries',
};

/**
 * 선택된 탭만 분홍 알약으로 톡 튀어나오는 하단 탭.
 * 버전마다 탭바에 넘어오는 navigation 객체가 달라 오류가 났어서,
 * expo-router의 router/pathname만으로 이동과 선택 상태를 처리해요.
 */
function CozyTabBar() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const current = ORDER.find((n) => n !== 'index' && pathname.startsWith(PATH[n])) ?? 'index';

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 4,
        paddingHorizontal: 10,
        paddingTop: 10,
        paddingBottom: Math.max(insets.bottom, 12),
        borderTopWidth: 2.5,
        borderColor: colors.brown,
        backgroundColor: colors.tabBg,
      }}
    >
      {ORDER.map((name) => {
        const tab = TABS[name];
        const focused = current === name;
        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={() => {
              if (!focused) router.navigate(PATH[name] as never);
            }}
            style={[
              { flex: focused ? 1.3 : 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 16 },
              focused && { ...popSmall, backgroundColor: colors.pink },
            ]}
          >
            <Icon name={tab.icon} size={22} fill={focused ? colors.yellow : colors.card} strokeWidth={1.6} />
            <Txt display size={focused ? 14 : 13} color={focused ? colors.ink : '#6B4C36'}>{tab.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <CozyTabBar />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="shopping" />
      <Tabs.Screen name="dates" />
      <Tabs.Screen name="anniversaries" />
    </Tabs>
  );
}
