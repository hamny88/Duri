// 코지 크레용 디자인 토큰 (기획안 '디자인 방향' 섹션과 같은 값)
export const colors = {
  bg: '#FFF7EC',
  dot: '#EADCC8',
  card: '#FFFDF8',
  tabBg: '#FFF3E3',
  brown: '#7A5037',
  ink: '#4A3020',
  sub: '#7E5F48',
  soft: '#C9A88E',
  divider: '#E2CDB8',
  shadowSoft: '#E9D3BE',
  link: '#8A4B30',
  pink: '#FFC9D6',
  pinkLight: '#FFE3EA',
  heart: '#FFB3C4',
  blue: '#D6E8F8',
  blueBorder: '#6E9CCB',
  blueShadow: '#A9C7E6',
  blueText: '#3F5F80',
  yellow: '#FFD66B',
  yellowLight: '#FFF0C9',
  yellowBorder: '#D9B45A',
  beige: '#EFE3D6',
  mint: '#BFE3CF',
  peach: '#FFC9A8',
  sunday: '#B0473A',
  white: '#FFFFFF',
};

export const fonts = {
  display: 'Jua_400Regular',
  body: 'NotoSansKR_400Regular',
  medium: 'NotoSansKR_500Medium',
  bold: 'NotoSansKR_700Bold',
};

export const radius = { card: 22, button: 16, chip: 16, pill: 12 };

/** 두꺼운 갈색 테두리 + 아래로 밀린 그림자 (스티커 느낌) */
export const pop = {
  borderWidth: 2.5,
  borderColor: colors.brown,
  shadowColor: colors.brown,
  shadowOffset: { width: 4, height: 5 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 0,
} as const;

export const popSmall = {
  borderWidth: 2,
  borderColor: colors.brown,
  shadowColor: colors.brown,
  shadowOffset: { width: 2, height: 3 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 0,
} as const;

export const softCard = {
  backgroundColor: colors.card,
  borderWidth: 2.5,
  borderColor: colors.soft,
  borderRadius: radius.card,
} as const;

export const eventCategories = ['회식', '야근', '출장', '약속', '운동', '가족행사', '데이트', '기타'] as const;
export type EventCategory = (typeof eventCategories)[number];

export const categoryColor: Record<string, string> = {
  회식: '#FFD0DC',
  야근: colors.beige,
  출장: colors.blue,
  약속: colors.yellowLight,
  운동: colors.mint,
  가족행사: colors.peach,
  데이트: colors.pink,
  기타: colors.beige,
};
