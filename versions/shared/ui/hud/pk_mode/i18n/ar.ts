import type en from './en';

export default {
  'pk.mode': 'وضع PK',
  'pk.hint': 'مفعّل: تهاجم اللاعبين الآخرين دون الضغط على Ctrl. مجموعتك في أمان.',
} satisfies Partial<Record<keyof typeof en, string>>;
