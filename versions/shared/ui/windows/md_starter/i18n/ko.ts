import type en from './en';

export default {
  'kit.title': '스타터 키트',
  'kit.intro': '첫 캐릭터를 위한 MD Shop의 선물: 직업 전용 기본 엑설런트 +0 세트와 무기, 반지, 목걸이. 창고로 바로 들어갑니다.',
  'kit.pick': '부위마다 엑설런트 옵션을 하나씩 고르세요',
  'kit.weapon': '무기',
  'kit.armor': '세트',
  'kit.shield': '방패',
  'kit.ring': '반지',
  'kit.pendant': '목걸이',
  'kit.claim': '내 창고로 보내기',
  'kit.done': '완료! 마을의 창고지기에게 말을 걸어 키트를 받으세요.',
  'kit.vault': '창고가 가득 찼습니다. 공간을 비우고 다시 시도하세요.',
  'kit.failed': '실패했습니다. 다른 창을 닫고 다시 시도하세요.',
} satisfies Partial<Record<keyof typeof en, string>>;
