import type en from './en';

export default {
  'welcome.title': 'MU MDx에 오신 것을 환영합니다!',
  'welcome.language': '언어를 선택하세요',
  'welcome.discord': '질문, 버그, 이벤트, 함께 사냥할 동료: 게임 Discord에 참가하세요.',
  'welcome.more': '더 알아보기: 화면 왼쪽의 {tab}을(를) 클릭하세요.',
  'welcome.start': '게임 시작',
} satisfies Partial<Record<keyof typeof en, string>>;
