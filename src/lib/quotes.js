export const QUOTES = [
  "A disciplina é a ponte entre metas e realizações.",
  "Pequenas ações diárias constroem grandes mudanças.",
  "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
  "Não conte os dias, faça os dias contarem.",
  "A melhor hora para plantar uma árvore foi há vinte anos. A segunda melhor é agora.",
  "A disciplina escolhe o que você quer mais no lugar do que quer agora.",
  "O hábito é o radar que guia seu dia, mesmo quando você está ocupado.",
  "Você não precisa ser extremo, só consistente.",
  "A consistência vence o talento quando o talento não treina.",
  "Cada dia é uma nova chance de recomeçar.",
  "O que você repete hoje, você se torna amanhã.",
  "Grandes coisas nunca vêm de conforto.",
  "A motivação te faz começar, o hábito te mantém indo.",
  "Não espere motivação. Crie disciplina.",
  "O progresso é progresso, mesmo lento.",
  "A constância transforma possibilidade em realidade.",
  "Feito é melhor que perfeito.",
  "O segredo de avançar é começar.",
  "Um passo de cada vez, e a distância não importa.",
  "A paciência é a companheira da constância.",
  "Hoje é o seu dia. Use-o bem.",
  "Pequenas vitórias diárias geram grandes resultados anuais.",
  "O corpo alcança o que a mente acredita.",
  "A melhor forma de prever o futuro é criá-lo.",
  "A rotina constrói o sonho.",
  "Disciplina é escolher o que você mais quer em vez do que você quer agora.",
  "O amanhã pertence aos que se preparam hoje.",
  "Constância é a chave de tudo.",
  "Faça hoje o que outros não querem, e amanhã viverá o que outros não podem.",
];

export function quoteOfTheDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - start) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}
