import type en from './en';

export default {
  'pk.mode': 'PK मोड',
  'pk.hint': 'चालू: आप Ctrl दबाए बिना दूसरे खिलाड़ियों पर हमला करते हैं। आपका समूह सुरक्षित है।',
} satisfies Partial<Record<keyof typeof en, string>>;
