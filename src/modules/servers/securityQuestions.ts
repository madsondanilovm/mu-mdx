export const securityQuestions = [
  { id: 'pet', pt: 'Qual era o nome do seu primeiro animal de estimação?', en: 'What was your first pet called?', es: '¿Cómo se llamaba tu primera mascota?' },
  { id: 'school', pt: 'Qual era o nome da sua primeira escola?', en: 'What was the name of your first school?', es: '¿Cómo se llamaba tu primera escuela?' },
  { id: 'game', pt: 'Qual foi o primeiro jogo que você terminou?', en: 'What was the first game you completed?', es: '¿Cuál fue el primer juego que terminaste?' },
  { id: 'book', pt: 'Qual era o título de um livro favorito da infância?', en: 'What was a favorite childhood book?', es: '¿Cuál era un libro favorito de tu infancia?' },
  { id: 'place', pt: 'Qual lugar você visitou e nunca esqueceu?', en: 'What place did you visit and never forget?', es: '¿Qué lugar visitaste y nunca olvidaste?' },
] as const;

export function validSecurityAnswer(id: unknown, answer: unknown): answer is string {
  return typeof id === 'string' && securityQuestions.some(q => q.id === id)
    && typeof answer === 'string' && answer.trim().length >= 3 && answer.length <= 100;
}

export function normalizeSecurityAnswer(answer: string): string {
  return answer.normalize('NFKC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}
