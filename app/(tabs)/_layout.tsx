import React from 'react';
import { Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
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

/** 선택된 탭만 분홍 알약으로 톡 튀어나오는 하단 탭 */
function CozyTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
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
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === i;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={() => {
              const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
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
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <CozyTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="shopping" />
      <Tabs.Screen name="dates" />
      <Tabs.Screen name="anniversaries" />
    </Tabs>
  );
}
