import type en from './en';

export default {
  'arena.title': "PvP अखाड़ा",
  'arena.month': "इस महीने की रैंकिंग",
  'arena.enter': "अखाड़े में जाएँ",
  'arena.inside': "अभी शहर में: {count}",
  'arena.empty': "इस महीने कोई नहीं जीता। सिंहासन खाली है।",
  'arena.champion': "पिछले महीने का चैंपियन: {name}",
  'arena.rules': "रेत पर लड़ें: न PK, न कोई नुकसान। दर्शक दीर्घा सुरक्षित है। ताकतवर प्रतिद्वंद्वी को हराने पर ज़्यादा अंक मिलते हैं, बार-बार उसी को हराने पर जल्द ही कुछ नहीं।",
  'arena.record': "जीत: {wins}, हार: {losses}, सबसे लंबा सिलसिला: {best}",
  'arena.busy': "आप अभी अखाड़े में नहीं जा सकते।",
  'arena.win': "{winner} ने {loser} को हराया (+{points})",
  'arena.spree': "{name} को रोकना नामुमकिन: लगातार {count}!",
  'arena.king': "{name} अखाड़े का नया राजा है!",
} satisfies Partial<Record<keyof typeof en, string>>;
