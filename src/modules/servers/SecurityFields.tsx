import { securityQuestions } from './securityQuestions';

export function SecurityFields({ question, answer, onQuestion, onAnswer, lang = 'pt' }: {
  question: string; answer: string; onQuestion: (v: string) => void;
  onAnswer: (v: string) => void; lang?: 'pt' | 'en' | 'es';
}) {
  const label = {
    pt: ['Pergunta de segurança', 'Escolha uma pergunta', 'Resposta secreta'],
    en: ['Security question', 'Choose a question', 'Secret answer'],
    es: ['Pregunta de seguridad', 'Elige una pregunta', 'Respuesta secreta'],
  }[lang];
  return <div className="mdx-security-fields">
    <label>{label[0]}<select value={question} onChange={e => onQuestion(e.target.value)} required>
      <option value="">{label[1]}</option>
      {securityQuestions.map(q => <option key={q.id} value={q.id}>{q[lang]}</option>)}
    </select></label>
    <label>{label[2]}<input type="password" autoComplete="off" minLength={3} maxLength={100}
      value={answer} onChange={e => onAnswer(e.target.value)} required /></label>
  </div>;
}
