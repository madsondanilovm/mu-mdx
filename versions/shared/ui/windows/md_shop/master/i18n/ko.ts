import type en from './en';

export default {
  'master.saved': '모은 마스터 리셋',
  'master.total': '총 횟수: {count}',
  'master.need': '리셋 {resets}회, {level}레벨, {zen} 젠, PK 없음이 필요합니다. 리셋, 레벨, 포인트는 처음으로 돌아갑니다. 아이템, 마법, 직업, 마스터 레벨은 유지됩니다.',
  'master.now': '내 리셋: {resets} / {max}',
  'master.do': '마스터 리셋 하기',
  'master.sure': '정말 하시겠습니까? 되돌릴 수 없습니다.',
  'master.price': '마스터 리셋 1회 = 옵션 1개가 붙은 원하는 아이템 1개, 2회 = 옵션 2개, 3회 = 옵션 3개(최대). 행운도 옵션으로 계산됩니다.',
  'master.wings': '3차 날개는 마스터 리셋 {count}회이며 옵션은 최대 3개입니다.',
  'master.item': '무기, 방어구, 방패, 날개는 +15, 반지와 목걸이는 +4로 지급됩니다.',
  'master.pick': '아이템과 옵션을 고르세요',
  'master.luck': '행운',
  'master.claim': '{count}회로 교환',
  'master.short': '마스터 리셋이 부족합니다',
  'master.ok': '완료! 아이템이 인벤토리에 있습니다.',
  'master.bag': '인벤토리가 가득 찼습니다. 공간을 비우고 다시 시도하세요.',
  'master.failed': '실패했습니다. 조건을 확인하고 다른 창을 닫은 뒤 다시 시도하세요.',
} satisfies Partial<Record<keyof typeof en, string>>;
