import type en from './en';

export default {
  'welcome.title': 'Добро пожаловать в MU MDx!',
  'welcome.language': 'Выберите язык',
  'welcome.discord': 'Вопросы, ошибки, события и напарники для охоты: заходите в Discord игры.',
  'welcome.more': 'УЗНАТЬ БОЛЬШЕ: нажмите «{tab}» слева на экране.',
  'welcome.start': 'Начать игру',
} satisfies Partial<Record<keyof typeof en, string>>;
