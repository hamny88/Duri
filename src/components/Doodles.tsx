import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

const B = colors.brown;
const EYE = '#5A3A26';

type P = { size?: number };

export function Heart({ size = 26, face = false }: P & { face?: boolean }) {
  return (
    <Svg width={size} height={(size * 24) / 26} viewBox="0 0 26 24">
      <Path
        d="M13 21C6 16 2.5 12 3 8c.5-3.6 4.6-5 7.5-2.4L13 8l2.5-2.4C18.4 3 22.5 4.4 23 8c.5 4-3 8-10 13z"
        fill={colors.heart}
        stroke={B}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {face && (
        <>
          <Circle cx={10} cy={11.5} r={1} fill={EYE} />
          <Circle cx={16} cy={11.5} r={1} fill={EYE} />
          <Path d="M11 14q2 1.6 4 0" fill="none" stroke={EYE} strokeWidth={1} strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

export function Bell({ size = 40 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M20 7c-6 0-10 4.5-10 11v6l-3 4h26l-3-4v-6c0-6.5-4-11-10-11z" fill={colors.yellow} stroke={B} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={20} cy={32} r={3} fill={colors.yellow} stroke={B} strokeWidth={2} />
      <Circle cx={16.5} cy={19} r={1.3} fill={EYE} />
      <Circle cx={23.5} cy={19} r={1.3} fill={EYE} />
      <Path d="M17.5 22.5q2.5 2 5 0" fill="none" stroke={EYE} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M6 9l3 2M34 9l-3 2M5 16h3M35 16h-3" stroke={B} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function Sun({ size = 34 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={20} cy={20} r={9} fill={colors.yellow} stroke={B} strokeWidth={2} />
      <Path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.5 8.5l3.5 3.5M28 28l3.5 3.5M8.5 31.5L12 28M28 12l3.5-3.5" stroke="#E0A83A" strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx={17} cy={19} r={1.2} fill={EYE} />
      <Circle cx={23} cy={19} r={1.2} fill={EYE} />
      <Path d="M17.5 22.5q2.5 2 5 0" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
    </Svg>
  );
}

export function Basket({ size = 36 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M7 16h26l-3 16H10z" fill="#F7C98B" stroke={B} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M13 16l4-8M27 16l-4-8" stroke={B} strokeWidth={2} strokeLinecap="round" />
      <Path d="M13 22v5M20 22v5M27 22v5" stroke={B} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function CalendarFace({ size = 36 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={6} y={9} width={28} height={25} rx={5} fill={colors.card} stroke={B} strokeWidth={2} />
      <Rect x={6} y={9} width={28} height={8} rx={4} fill={colors.heart} stroke={B} strokeWidth={2} />
      <Path d="M13 6v6M27 6v6" stroke={B} strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx={16} cy={25} r={1.4} fill={EYE} />
      <Circle cx={24} cy={25} r={1.4} fill={EYE} />
      <Path d="M17.5 28.5q2.5 2 5 0" fill="none" stroke={EYE} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

export function Gift({ size = 36 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={7} y={16} width={26} height={18} rx={3} fill={colors.mint} stroke={B} strokeWidth={2} />
      <Rect x={5} y={12} width={30} height={6} rx={2} fill={colors.heart} stroke={B} strokeWidth={2} />
      <Path d="M20 12v22" stroke={B} strokeWidth={2} />
      <Path d="M20 12c-3-6-9-6-9-2.5S17 12 20 12zm0 0c3-6 9-6 9-2.5S23 12 20 12z" fill={colors.yellow} stroke={B} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

/** 하트를 든 두 캐릭터 (D-day 카드) */
export function Couple({ width = 92 }: { width?: number }) {
  return (
    <Svg width={width} height={(width * 76) / 92} viewBox="0 0 92 76">
      <Ellipse cx={28} cy={46} rx={22} ry={24} fill={colors.peach} stroke={B} strokeWidth={2} />
      <Ellipse cx={64} cy={46} rx={22} ry={24} fill={colors.mint} stroke={B} strokeWidth={2} />
      <Circle cx={21} cy={42} r={2} fill={EYE} />
      <Circle cx={33} cy={42} r={2} fill={EYE} />
      <Path d="M23 49q5 4 9 0" fill="none" stroke={EYE} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={17} cy={48} r={3} fill="#FF9FB5" opacity={0.7} />
      <Circle cx={58} cy={42} r={2} fill={EYE} />
      <Circle cx={70} cy={42} r={2} fill={EYE} />
      <Path d="M60 49q5 4 9 0" fill="none" stroke={EYE} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={75} cy={48} r={3} fill="#FF9FB5" opacity={0.7} />
      <Path d="M46 22c-4-4-10-2-10 3 0 5 10 10 10 10s10-5 10-10c0-5-6-7-10-3z" fill={colors.heart} stroke={B} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

type IconName = 'home' | 'calendar' | 'basket' | 'heart' | 'gift' | 'plus' | 'chevronUp' | 'chevronDown' | 'chevronLeft' | 'chevronRight' | 'close' | 'settings' | 'lock';

const PATHS: Record<IconName, string> = {
  home: 'M3 10l9-7 9 7v10H3z M10 20v-7h4v7',
  calendar: 'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z M3 10h18 M8 3v4 M16 3v4',
  basket: 'M3 9h18l-2 11H5z M8 9l3-5 M16 9l-3-5',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  gift: 'M4 9h16v12H4z M3 9h18 M12 9v12 M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z',
  plus: 'M12 5v14 M5 12h14',
  chevronUp: 'M6 15l6-6 6 6',
  chevronDown: 'M6 9l6 6 6-6',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  close: 'M6 6l12 12 M18 6L6 18',
  settings: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  lock: 'M5 11h14v10H5z M8 11V8a4 4 0 0 1 8 0v3',
};

export function Icon({ name, size = 22, color = colors.brown, fill = 'none', strokeWidth = 1.8 }: { name: IconName; size?: number; color?: string; fill?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={PATHS[name]} fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
