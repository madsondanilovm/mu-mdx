import type en from './en';

export default {
  'master.saved': '모은 마스터 리셋',
  'master.total': '총 횟수: {count}',
  'master.need': '리셋 50회마다 Master Reset 1회가 됩니다. 다음에는 누적 {resets}회 리셋, 레벨 {level}, {zen} 젠이 필요하며 PK 상태가 아니어야 합니다. 레벨 1로 돌아가지만 리셋, 포인트, 아이템, 마법, 클래스, Master Level은 유지됩니다.',
  'master.now': '내 리셋: {resets} / {max}',
  'master.do': '마스터 리셋 하기',
  'master.sure': '정말 하시겠습니까? 되돌릴 수 없습니다.',
  'master.price': '옵션 하나는 아이템의 강함에 따라 마스터 리셋 1, 2, 3회가 들며, 최대 3개입니다. 행운도 옵션으로 셉니다.',
  'master.power': '마스터 리셋을 한 번 할 때마다, 썼든 안 썼든 캐릭터의 공격력, 생명력, 실드가 영구히 1% 강해집니다(최대 50%). 현재 보너스: {count}%',
  'master.gate': 'MD Shop에서 최고급 +10 ~ +13 장비, 엑설런트 장비, 2단계 날개는 마스터 리셋을 1~3번 한 사람에게만 코인으로 판매됩니다.',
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
