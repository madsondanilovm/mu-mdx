import type en from './en';

export default {
  'arena.title': "PvP 아레나",
  'arena.month': "이달의 순위",
  'arena.enter': "아레나로 가기",
  'arena.inside': "현재 도시 인원: {count}",
  'arena.empty': "이번 달 승자가 아직 없습니다. 왕좌가 비어 있습니다.",
  'arena.champion': "지난달 챔피언: {name}",
  'arena.rules': "모래 위에서 싸우세요. PK가 되지 않고 잃는 것도 없습니다. 관중석은 안전합니다. 강한 상대를 이기면 점수가 높고, 같은 상대만 이기면 곧 점수가 없습니다.",
  'arena.record': "{wins}승 {losses}패, 최고 연승 {best}",
  'arena.busy': "지금은 아레나에 갈 수 없습니다.",
  'arena.win': "{winner} 님이 {loser} 님을 쓰러뜨렸습니다 (+{points})",
  'arena.spree': "{name} 님을 막을 수 없습니다: {count}연승!",
  'arena.king': "{name} 님이 새로운 아레나의 왕입니다!",
} satisfies Partial<Record<keyof typeof en, string>>;
