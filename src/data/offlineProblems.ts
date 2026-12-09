import { MathProblem, OperationType, PhaseConfig } from '../types/game';

export const PHASES: PhaseConfig[] = [
  {
    id: 1,
    title: 'Fase 1: Juntar as Esteiras',
    subtitle: 'Ideia de Juntar (Adição)',
    concept: 'juntar',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Resolver problemas de adição com o significado de juntar duas quantidades no trenó.',
    operation: '+',
    targetQuestions: 3,
    visualMode: 'conveyors_join',
    badgeTitle: 'Mestre das Esteiras',
  },
  {
    id: 2,
    title: 'Fase 2: Acrescentar Pedidos',
    subtitle: 'Ideia de Acrescentar (Adição)',
    concept: 'acrescentar',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Resolver problemas de adição acrescentando novos pedidos à pilha já existente na oficina.',
    operation: '+',
    targetQuestions: 3,
    visualMode: 'stack_add',
    badgeTitle: 'Guardião do Estoque',
  },
  {
    id: 3,
    title: 'Fase 3: Retirar para Conserto',
    subtitle: 'Ideia de Retirar (Subtração)',
    concept: 'retirar',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Resolver problemas de subtração retirando brinquedos com defeito do estoque total.',
    operation: '-',
    targetQuestions: 3,
    visualMode: 'remove_defective',
    badgeTitle: 'Inspetor de Qualidade',
  },
  {
    id: 4,
    title: 'Fase 4: Separar para Entrega',
    subtitle: 'Ideia de Separar (Subtração)',
    concept: 'separar',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Separar uma parte do lote total de presentes entre os sacos de entrega e as renas.',
    operation: '-',
    targetQuestions: 3,
    visualMode: 'split_bags',
    badgeTitle: 'Logístico das Renas',
  },
  {
    id: 5,
    title: 'Fase 5: Comparar Tico e Teco',
    subtitle: 'Ideia de Comparar (Diferença)',
    concept: 'comparar',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Comparar a produção do Duende Tico com a do Duende Teco ("quantos a mais" ou "quantos a menos").',
    operation: '-',
    targetQuestions: 3,
    visualMode: 'compare_elves',
    badgeTitle: 'Juiz dos Duendes',
  },
  {
    id: 6,
    title: 'Fase 6: Completar o Trenó',
    subtitle: 'Ideia de Completar (Quanto Falta)',
    concept: 'completar',
    bnccCode: 'EF03MA05',
    bnccDescription: 'Calcular quanto falta para completar a carga exata do trenó usando cálculo mental.',
    operation: '-',
    targetQuestions: 3,
    visualMode: 'complete_sleigh',
    badgeTitle: 'Equilibrista do Trenó',
  },
  {
    id: 7,
    title: 'Fase 7: Decompor em Caixas Base 10',
    subtitle: 'Centenas, Dezenas e Unidades',
    concept: 'decompor',
    bnccCode: 'EF03MA05',
    bnccDescription: 'Somar quantidades decompondo em centenas (100), dezenas (10) e unidades (1) na oficina.',
    operation: '+',
    targetQuestions: 3,
    visualMode: 'conveyors_join',
    badgeTitle: 'Arquiteto das Centenas',
  },
  {
    id: 8,
    title: 'Fase 8: Estimativa & Cálculo Rápido',
    subtitle: 'Dezenas e Centenas Exatas',
    concept: 'estimar',
    bnccCode: 'EF03MA05',
    bnccDescription: 'Utilizar procedimentos de cálculo mental rápido e estimativa com dezenas e centenas exatas.',
    operation: '+',
    targetQuestions: 3,
    visualMode: 'stack_add',
    badgeTitle: 'Calculista Relâmpago',
  },
  {
    id: 9,
    title: 'Fase 9: Trocas Mágicas (Reagrupamento)',
    subtitle: 'Adição e Subtração com Troca',
    concept: 'reagrupar',
    bnccCode: 'EF03MA05',
    bnccDescription: 'Resolver adições com reagrupamento trocando 10 unidades por 1 dezena ou 10 dezenas por 1 centena.',
    operation: '+',
    targetQuestions: 3,
    visualMode: 'conveyors_join',
    badgeTitle: 'Alquimista dos Números',
  },
  {
    id: 10,
    title: 'Fase 10: Grande Decolagem 999',
    subtitle: 'Desafio Final da Véspera de Natal',
    concept: 'missao_final',
    bnccCode: 'EF03MA06',
    bnccDescription: 'Resolver os desafios finais de adição e subtração até 999 para a grande decolagem do Papai Noel.',
    operation: '-',
    targetQuestions: 3,
    visualMode: 'complete_sleigh',
    badgeTitle: 'Piloto Oficial do Noel',
  },
];

export const CHRISTMAS_ITEMS = [
  { id: 'trenos', label: 'Trenós Dourados', singular: 'trenó dourado' },
  { id: 'bonecos', label: 'Bonecos de Neve', singular: 'boneco de neve' },
  { id: 'estrelas', label: 'Estrelas Mágicas', singular: 'estrela mágica' },
  { id: 'robos', label: 'Robôs de Corda', singular: 'robô de corda' },
  { id: 'renas', label: 'Renas de Pelúcia', singular: 'rena de pelúcia' },
  { id: 'biscoitos', label: 'Caixas de Biscoitos', singular: 'caixa de biscoitos' },
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildAlternatives(correct: number): number[] {
  const set = new Set<number>([correct]);
  const offsets = [10, -10, 100, -100, 1, -1, 20, -20, 5, -5, 11, -9];
  for (const offset of offsets) {
    if (set.size >= 4) break;
    const candidate = correct + offset;
    if (candidate > 0 && candidate <= 999 && !set.has(candidate)) {
      set.add(candidate);
    }
  }
  let fallback = correct + 2;
  while (set.size < 4) {
    if (fallback > 0 && !set.has(fallback)) set.add(fallback);
    fallback++;
  }
  return shuffleArray(Array.from(set));
}

export function decomposeNumberText(n: number): string {
  const c = Math.floor(n / 100) * 100;
  const d = Math.floor((n % 100) / 10) * 10;
  const u = n % 10;
  const parts: string[] = [];
  if (c > 0) parts.push(`${c}`);
  if (d > 0) parts.push(`${d}`);
  if (u > 0 || parts.length === 0) parts.push(`${u}`);
  return parts.join(' + ');
}

export function generateLocalHint(
  num1: number,
  num2: number,
  operacao: OperationType,
  chosenAnswer?: number | null
): string {
  const big = operacao === '-' ? Math.max(num1, num2) : num1;
  const small = operacao === '-' ? Math.min(num1, num2) : num2;
  const dec1 = decomposeNumberText(big);
  const dec2 = decomposeNumberText(small);

  if (operacao === '+') {
    const c1 = Math.floor(big / 100) * 100;
    const c2 = Math.floor(small / 100) * 100;
    const prefix = chosenAnswer
      ? `Quase lá! Você testou ${chosenAnswer}, mas vamos usar um truque de duende.`
      : 'Segredo do Duende Sábio para calcular de cabeça:';
    if (c1 > 0 || c2 > 0) {
      return `${prefix} Separe os números em centenas, dezenas e unidades: (${dec1}) e (${dec2}), somando primeiro as centenas e dezenas!`;
    }
    return `${prefix} Decomponha ${big} em (${dec1}) e ${small} em (${dec2}), depois junte as dezenas primeiro e as unidades no final!`;
  } else {
    const prefix = chosenAnswer
      ? `Boa tentativa com ${chosenAnswer}! Olhe as pilhas de presentes na oficina para conferir.`
      : 'Dica mágica do Duende Sábio:';
    return `${prefix} Para descobrir a diferença entre ${big} e ${small}, decomponha ${small} em (${dec2}) e vá tirando aos poucos de ${big} (ou pense em quanto falta de ${small} para chegar em ${big})!`;
  }
}

export const OFFLINE_PROBLEMS: MathProblem[] = [
  // FASE 1: JUNTAR (+)
  {
    id: 'f1-1',
    phaseId: 1,
    enunciado:
      'Na fábrica do Papai Noel, a Esteira Azul trouxe 140 carrinhos de madeira e a Esteira Vermelha trouxe 125 trenzinhos. Se juntarmos as duas esteiras no trenó, quantos brinquedos teremos ao todo?',
    num1: 140,
    num2: 125,
    operacao: '+',
    alternativas: [255, 265, 275, 365],
    respostaCorreta: 265,
    estrategiaMental: 'Some as centenas (100 + 100 = 200), as dezenas (40 + 20 = 60) e as unidades (0 + 5 = 5).',
    source: 'offline',
  },
  {
    id: 'f1-2',
    phaseId: 1,
    enunciado:
      'Os duendes prepararam duas bancadas: na primeira há 234 ursinhos de pelúcia e na segunda há 152 bonecas de pano. Juntando todos os presentes na caixa gigante, quantos brinquedos ficam?',
    num1: 234,
    num2: 152,
    operacao: '+',
    alternativas: [376, 386, 396, 486],
    respostaCorreta: 386,
    estrategiaMental: 'Junte 200 + 100 = 300, depois 30 + 50 = 80 e por fim 4 + 2 = 6.',
    source: 'offline',
  },
  {
    id: 'f1-3',
    phaseId: 1,
    enunciado:
      'A Esteira Norte enviou 318 bolas de futebol iluminadas e a Esteira Sul enviou 241 patins de gelo. Quantos presentes foram juntados no carregamento principal?',
    num1: 318,
    num2: 241,
    operacao: '+',
    alternativas: [549, 559, 569, 659],
    respostaCorreta: 559,
    estrategiaMental: '300 + 200 = 500, 10 + 40 = 50, e 8 + 1 = 9. Tudo junto dá 559!',
    source: 'offline',
  },
  {
    id: 'f1-4',
    phaseId: 1,
    enunciado:
      'No salão das embalagens, a equipe da estrela dourada embalou 245 jogos de tabuleiro e a equipe do sino prateado embalou 234 quebra-cabeças. Juntando as duas equipes, qual é o total?',
    num1: 245,
    num2: 234,
    operacao: '+',
    alternativas: [469, 479, 489, 579],
    respostaCorreta: 479,
    estrategiaMental: '200 + 200 = 400, 40 + 30 = 70 e 5 + 4 = 9.',
    source: 'offline',
  },

  // FASE 2: ACRESCENTAR (+)
  {
    id: 'f2-1',
    phaseId: 2,
    enunciado:
      'Já havia 320 presentes empilhados na plataforma do trenó. De repente, o correio polar entregou novas cartinhas e os duendes acrescentaram mais 165 presentes à pilha. Quantos presentes há agora?',
    num1: 320,
    num2: 165,
    operacao: '+',
    alternativas: [475, 485, 495, 585],
    respostaCorreta: 485,
    estrategiaMental: 'Parta de 320: acrescente 100 (vai para 420), depois 60 (vai para 480) e mais 5!',
    source: 'offline',
  },
  {
    id: 'f2-2',
    phaseId: 2,
    enunciado:
      'O depósito mágico guardava 412 caixas de lápis de cor. À tarde, a máquina de pintura produziu e acrescentou mais 276 caixas ao estoque. Com quantas caixas o depósito ficou?',
    num1: 412,
    num2: 276,
    operacao: '+',
    alternativas: [678, 688, 698, 788],
    respostaCorreta: 688,
    estrategiaMental: '400 + 200 = 600, 10 + 70 = 80, e 2 + 6 = 8.',
    source: 'offline',
  },
  {
    id: 'f2-3',
    phaseId: 2,
    enunciado:
      'Na prateleira de livros de aventura já estavam 530 livros prontos. O Papai Noel pediu para acrescentar mais 248 livros de contos natalinos. Qual é a nova quantidade na prateleira?',
    num1: 530,
    num2: 248,
    operacao: '+',
    alternativas: [768, 778, 788, 878],
    respostaCorreta: 778,
    estrategiaMental: 'Some 530 + 200 = 730, depois acrescente 40 (770) e mais 8.',
    source: 'offline',
  },
  {
    id: 'f2-4',
    phaseId: 2,
    enunciado:
      'A pilha de robôs musicais tinha 265 unidades. Os duendes engenheiros terminaram um turno extra e acrescentaram mais 134 robôs. Quantos robôs musicais existem agora na pilha?',
    num1: 265,
    num2: 134,
    operacao: '+',
    alternativas: [389, 399, 409, 499],
    respostaCorreta: 399,
    estrategiaMental: '200 + 100 = 300, 60 + 30 = 90 e 5 + 4 = 9.',
    source: 'offline',
  },

  // FASE 3: RETIRAR (-)
  {
    id: 'f3-1',
    phaseId: 3,
    enunciado:
      'Havia 385 brinquedos prontos na bancada de testes, mas o sensor mágico descobriu que 142 estavam com o laço frouxo e precisaram ser retirados para ajuste. Quantos brinquedos continuaram prontos?',
    num1: 385,
    num2: 142,
    operacao: '-',
    alternativas: [233, 243, 253, 343],
    respostaCorreta: 243,
    estrategiaMental: 'Subtraia centenas de centenas (300 - 100 = 200), dezenas (80 - 40 = 40) e unidades (5 - 2 = 3).',
    source: 'offline',
  },
  {
    id: 'f3-2',
    phaseId: 3,
    enunciado:
      'Do estoque total de 496 caixas de música, o Duende Inspetor retirou 175 caixas para trocar a pilha mágica. Quantas caixas permaneceram no estoque?',
    num1: 496,
    num2: 175,
    operacao: '-',
    alternativas: [311, 321, 331, 421],
    respostaCorreta: 321,
    estrategiaMental: 'Tire 100 de 496 (396), depois tire 70 (326) e tire 5.',
    source: 'offline',
  },
  {
    id: 'f3-3',
    phaseId: 3,
    enunciado:
      'A árvore da oficina tinha 568 luzinhas piscantes, porém 235 luzinhas precisaram ser retiradas para revisão elétrica. Quantas luzinhas continuaram acesas na árvore?',
    num1: 568,
    num2: 235,
    operacao: '-',
    alternativas: [323, 333, 343, 433],
    respostaCorreta: 333,
    estrategiaMental: '500 - 200 = 300, 60 - 30 = 30 e 8 - 5 = 3.',
    source: 'offline',
  },
  {
    id: 'f3-4',
    phaseId: 3,
    enunciado:
      'No galpão de bicicletas havia 679 unidades. Os duendes retiraram 246 bicicletas que ainda precisavam de campainha no guidão. Quantas bicicletas já estão 100% prontas?',
    num1: 679,
    num2: 246,
    operacao: '-',
    alternativas: [423, 433, 443, 533],
    respostaCorreta: 433,
    estrategiaMental: '600 - 200 = 400, 70 - 40 = 30 e 9 - 6 = 3.',
    source: 'offline',
  },

  // FASE 4: SEPARAR (-)
  {
    id: 'f4-1',
    phaseId: 4,
    enunciado:
      'O lote da noite tem 580 presentes. O Papai Noel já separou 250 presentes no saco vermelho da rena Cometa. Quantos presentes restam para colocar nos outros sacos de entrega?',
    num1: 580,
    num2: 250,
    operacao: '-',
    alternativas: [320, 330, 340, 430],
    respostaCorreta: 330,
    estrategiaMental: '500 - 200 = 300 e 80 - 50 = 30.',
    source: 'offline',
  },
  {
    id: 'f4-2',
    phaseId: 4,
    enunciado:
      'De uma produção de 748 estrelas brilhantes, os duendes separaram 325 estrelas para enviar às escolas do Sul. Quantas estrelas ficaram reservadas para as outras regiões?',
    num1: 748,
    num2: 325,
    operacao: '-',
    alternativas: [413, 423, 433, 523],
    respostaCorreta: 423,
    estrategiaMental: '700 - 300 = 400, 40 - 20 = 20 e 8 - 5 = 3.',
    source: 'offline',
  },
  {
    id: 'f4-3',
    phaseId: 4,
    enunciado:
      'Entre os 890 pacotes coloridos da oficina, 460 pacotes foram separados para o primeiro voo da meia-noite. Quantos pacotes irão no segundo voo?',
    num1: 890,
    num2: 460,
    operacao: '-',
    alternativas: [420, 430, 440, 530],
    respostaCorreta: 430,
    estrategiaMental: '800 - 400 = 400 e 90 - 60 = 30.',
    source: 'offline',
  },
  {
    id: 'f4-4',
    phaseId: 4,
    enunciado:
      'O armazém central conta com 657 kits de pintura. Foram separados 314 kits na bagagem da rena Rodolfo. Quantos kits ainda aguardam para serem distribuídos?',
    num1: 657,
    num2: 314,
    operacao: '-',
    alternativas: [333, 343, 353, 443],
    respostaCorreta: 343,
    estrategiaMental: '600 - 300 = 300, 50 - 10 = 40 e 7 - 4 = 3.',
    source: 'offline',
  },

  // FASE 5: COMPARAR (-)
  {
    id: 'f5-1',
    phaseId: 5,
    enunciado:
      'Hoje o Duende Tico embrulhou 475 presentes e o Duende Teco embrulhou 342 presentes. Quantos presentes Tico embrulhou a mais do que Teco?',
    num1: 475,
    num2: 342,
    operacao: '-',
    alternativas: [123, 133, 143, 233],
    respostaCorreta: 133,
    estrategiaMental: 'Compare as quantidades calculando a diferença: 400 - 300 = 100, 70 - 40 = 30 e 5 - 2 = 3.',
    source: 'offline',
  },
  {
    id: 'f5-2',
    phaseId: 5,
    enunciado:
      'Na competição amigável de laços dourados, Tico fez 589 laços e Teco fez 456 laços. Qual é a diferença de laços entre os dois duendes?',
    num1: 589,
    num2: 456,
    operacao: '-',
    alternativas: [123, 133, 143, 233],
    respostaCorreta: 133,
    estrategiaMental: '500 - 400 = 100, 80 - 50 = 30 e 9 - 6 = 3.',
    source: 'offline',
  },
  {
    id: 'f5-3',
    phaseId: 5,
    enunciado:
      'A bancada do Duende Tico produziu 694 sinos musicais, enquanto a bancada do Duende Teco produziu 471 sinos. Quantos sinos Teco produziu a menos que Tico?',
    num1: 694,
    num2: 471,
    operacao: '-',
    alternativas: [213, 223, 233, 323],
    respostaCorreta: 223,
    estrategiaMental: 'Calcule quanto falta de 471 para chegar em 694: 200 nas centenas, 20 nas dezenas e 3 nas unidades.',
    source: 'offline',
  },
  {
    id: 'f5-4',
    phaseId: 5,
    enunciado:
      'Tico testou 768 trenzinhos elétricos e Teco testou 525 trenzinhos. Quantos trenzinhos Tico testou a mais que seu amigo Teco?',
    num1: 768,
    num2: 525,
    operacao: '-',
    alternativas: [233, 243, 253, 343],
    respostaCorreta: 243,
    estrategiaMental: '700 - 500 = 200, 60 - 20 = 40 e 8 - 5 = 3.',
    source: 'offline',
  },

  // FASE 6: COMPLETAR & CÁLCULO APROXIMADO (-)
  {
    id: 'f6-1',
    phaseId: 6,
    enunciado:
      'Para o trenó decolar com equilíbrio perfeito, ele precisa de exatamente 800 presentes. O painel digital mostra que já subiram 540 presentes. Quantos presentes faltam para completar a carga?',
    num1: 800,
    num2: 540,
    operacao: '-',
    alternativas: [240, 250, 260, 360],
    respostaCorreta: 260,
    estrategiaMental: 'De 540 para 600 faltam 60. De 600 para 800 faltam 200. Juntando: 260!',
    source: 'offline',
  },
  {
    id: 'f6-2',
    phaseId: 6,
    enunciado:
      'A meta mágica da noite é preparar 950 presentes. Os duendes já completaram 620 presentes. Quantos presentes ainda faltam para atingir a meta exata?',
    num1: 950,
    num2: 620,
    operacao: '-',
    alternativas: [310, 320, 330, 430],
    respostaCorreta: 330,
    estrategiaMental: 'De 600 para 900 faltam 300, e de 20 para 50 faltam 30.',
    source: 'offline',
  },
  {
    id: 'f6-3',
    phaseId: 6,
    enunciado:
      'O bagageiro real do trenó comporta 999 caixas especiais. Já foram carregadas 745 caixas. Quantas caixas faltam para completar a capacidade máxima de 999?',
    num1: 999,
    num2: 745,
    operacao: '-',
    alternativas: [244, 254, 264, 354],
    respostaCorreta: 254,
    estrategiaMental: 'De 700 para 900 faltam 200; de 40 para 90 faltam 50; de 5 para 9 faltam 4.',
    source: 'offline',
  },
  {
    id: 'f6-4',
    phaseId: 6,
    enunciado:
      'Desafio de cálculo mental rápido: o medidor de energia natalina precisa chegar a 700 pontos para acender a estrela guia, e já está em 430 pontos. Quanto falta para completar 700?',
    num1: 700,
    num2: 430,
    operacao: '-',
    alternativas: [260, 270, 280, 370],
    respostaCorreta: 270,
    estrategiaMental: 'Some 70 para ir de 430 até 500, e depois mais 200 para chegar em 700!',
    source: 'offline',
  },

  // FASE 7: DECOMPOR EM CAIXAS BASE 10 (+)
  {
    id: 'f7-1',
    phaseId: 7,
    enunciado:
      'Na Esteira 1 há 3 caixas de 100, 4 pacotes de 10 e 2 presentes avulsos (342). Na Esteira 2 há 2 caixas de 100, 5 pacotes de 10 e 6 presentes avulsos (256). Somando por decomposição, quantos presentes há ao todo?',
    num1: 342,
    num2: 256,
    operacao: '+',
    alternativas: [588, 598, 608, 698],
    respostaCorreta: 598,
    estrategiaMental: 'Some as centenas (300 + 200 = 500), as dezenas (40 + 50 = 90) e as unidades (2 + 6 = 8).',
    source: 'offline',
  },
  {
    id: 'f7-2',
    phaseId: 7,
    enunciado:
      'O Duende Tico organizou 425 brinquedos (400 + 20 + 5) e o Duende Teco organizou 364 brinquedos (300 + 60 + 4). Juntando as centenas, dezenas e unidades, qual é o total?',
    num1: 425,
    num2: 364,
    operacao: '+',
    alternativas: [779, 789, 799, 889],
    respostaCorreta: 789,
    estrategiaMental: '400 + 300 = 700, 20 + 60 = 80 e 5 + 4 = 9. Resultado: 789!',
    source: 'offline',
  },
  {
    id: 'f7-3',
    phaseId: 7,
    enunciado:
      'Na bancada dourada chegaram 513 estrelas (500 + 10 + 3) e na bancada prateada chegaram 275 sinos (200 + 70 + 5). Qual é a soma total usando decomposição?',
    num1: 513,
    num2: 275,
    operacao: '+',
    alternativas: [778, 788, 798, 888],
    respostaCorreta: 788,
    estrategiaMental: '500 + 200 = 700, 10 + 70 = 80 e 3 + 5 = 8.',
    source: 'offline',
  },
  {
    id: 'f7-4',
    phaseId: 7,
    enunciado:
      'Um carregamento trouxe 631 bonecos (600 + 30 + 1) e outro trouxe 248 jogos (200 + 40 + 8). Somando cada ordem separadamente, quantos brinquedos temos?',
    num1: 631,
    num2: 248,
    operacao: '+',
    alternativas: [869, 879, 889, 979],
    respostaCorreta: 879,
    estrategiaMental: '600 + 200 = 800, 30 + 40 = 70 e 1 + 8 = 9.',
    source: 'offline',
  },

  // FASE 8: ESTIMATIVA & CÁLCULO RÁPIDO (+)
  {
    id: 'f8-1',
    phaseId: 8,
    enunciado:
      'Relâmpago de cálculo mental! A turbina esquerda do trenó gerou 350 unidades de brilho e a turbina direita gerou 250 unidades. Qual é a soma exata das duas turbinas?',
    num1: 350,
    num2: 250,
    operacao: '+',
    alternativas: [500, 550, 600, 650],
    respostaCorreta: 600,
    estrategiaMental: '300 + 200 = 500, e 50 + 50 forma mais 100. Total: 600!',
    source: 'offline',
  },
  {
    id: 'f8-2',
    phaseId: 8,
    enunciado:
      'Em uma entrega rápida, o Noel levou 420 presentes para a Vila Norte e 180 presentes para a Vila Sul. Calcule de cabeça: quantos presentes foram entregues nas duas vilas?',
    num1: 420,
    num2: 180,
    operacao: '+',
    alternativas: [580, 600, 620, 700],
    respostaCorreta: 600,
    estrategiaMental: 'Observe que 20 + 80 forma 100! Então 400 + 100 + 100 = 600.',
    source: 'offline',
  },
  {
    id: 'f8-3',
    phaseId: 8,
    enunciado:
      'A fábrica embalou 470 caixas pela manhã e 330 caixas à tarde. Juntando esses dois números redondos, quantas caixas foram embaladas no dia?',
    num1: 470,
    num2: 330,
    operacao: '+',
    alternativas: [700, 790, 800, 810],
    respostaCorreta: 800,
    estrategiaMental: '400 + 300 = 700, e 70 + 30 = 100. Somando tudo: 800!',
    source: 'offline',
  },
  {
    id: 'f8-4',
    phaseId: 8,
    enunciado:
      'No radar polar apareceram 560 luzes verdes e 240 luzes douradas. Usando cálculo mental rápido, quantas luzes apareceram no total?',
    num1: 560,
    num2: 240,
    operacao: '+',
    alternativas: [780, 800, 820, 900],
    respostaCorreta: 800,
    estrategiaMental: '60 + 40 forma 100, e 500 + 200 = 700. 700 + 100 = 800!',
    source: 'offline',
  },

  // FASE 9: TROCAS MÁGICAS / REAGRUPAMENTO (+)
  {
    id: 'f9-1',
    phaseId: 9,
    enunciado:
      'Hora da troca mágica! A Esteira 1 trouxe 247 presentes e a Esteira 2 trouxe 135 presentes. Quando juntamos 7 + 5 unidades, formamos 1 nova dezena! Qual é o total de presentes?',
    num1: 247,
    num2: 135,
    operacao: '+',
    alternativas: [372, 382, 392, 482],
    respostaCorreta: 382,
    estrategiaMental: '200 + 100 = 300, 40 + 30 = 70 e 7 + 5 = 12. Somando 300 + 70 + 12 = 382!',
    source: 'offline',
  },
  {
    id: 'f9-2',
    phaseId: 9,
    enunciado:
      'Os duendes somaram 368 carrinhos com 245 aviõezinhos. Fazendo as trocas de unidades para dezenas e de dezenas para centenas, quantos brinquedos temos ao todo?',
    num1: 368,
    num2: 245,
    operacao: '+',
    alternativas: [603, 613, 623, 713],
    respostaCorreta: 613,
    estrategiaMental: '300 + 200 = 500, 60 + 40 = 100, e 8 + 5 = 13. Juntando: 500 + 100 + 13 = 613!',
    source: 'offline',
  },
  {
    id: 'f9-3',
    phaseId: 9,
    enunciado:
      'Na caixa especial há 456 bolas natalinas e chegaram mais 278 bolas. Quantas bolas natalinas há agora após reagrupar as dezenas e unidades?',
    num1: 456,
    num2: 278,
    operacao: '+',
    alternativas: [724, 734, 744, 834],
    respostaCorreta: 734,
    estrategiaMental: '400 + 200 = 600, 50 + 70 = 120 e 6 + 8 = 14. 600 + 120 + 14 = 734!',
    source: 'offline',
  },
  {
    id: 'f9-4',
    phaseId: 9,
    enunciado:
      'O Duende Tico guardou 389 biscoitos decorados e Teco guardou 234 biscoitos. Quantos biscoitos os dois guardaram juntos?',
    num1: 389,
    num2: 234,
    operacao: '+',
    alternativas: [613, 623, 633, 723],
    respostaCorreta: 623,
    estrategiaMental: 'Dica rápida: 389 está a apenas 1 unidade de 390! Some 390 + 234 = 624 e tire 1 = 623.',
    source: 'offline',
  },

  // FASE 10: GRANDE DECOLAGEM 999 (-)
  {
    id: 'f10-1',
    phaseId: 10,
    enunciado:
      'Missão Final da Véspera de Natal! O super trenó leva 999 presentes na decolagem máxima. Já estão amarrados 645 presentes. Quantos presentes faltam para liberar o voo de 999?',
    num1: 999,
    num2: 645,
    operacao: '-',
    alternativas: [344, 354, 364, 454],
    respostaCorreta: 354,
    estrategiaMental: '900 - 600 = 300, 90 - 40 = 50 e 9 - 5 = 4. Faltam 354 presentes!',
    source: 'offline',
  },
  {
    id: 'f10-2',
    phaseId: 10,
    enunciado:
      'Dos 985 pedidos mundiais registrados no grande livro dourado do Papai Noel, 752 já foram embarcados. Quantos pedidos ainda precisam entrar no trenó antes da meia-noite?',
    num1: 985,
    num2: 752,
    operacao: '-',
    alternativas: [223, 233, 243, 333],
    respostaCorreta: 233,
    estrategiaMental: '900 - 700 = 200, 80 - 50 = 30 e 5 - 2 = 3.',
    source: 'offline',
  },
  {
    id: 'f10-3',
    phaseId: 10,
    enunciado:
      'A bateria estelar do trenó precisa de 990 cristais de luz para dar a volta ao mundo, e já conta com 560 cristais ativos. Quantos cristais faltam para a carga total?',
    num1: 990,
    num2: 560,
    operacao: '-',
    alternativas: [420, 430, 440, 530],
    respostaCorreta: 430,
    estrategiaMental: '900 - 500 = 400 e 90 - 60 = 30. Total: 430!',
    source: 'offline',
  },
  {
    id: 'f10-4',
    phaseId: 10,
    enunciado:
      'Última checagem antes do voo! O painel central marca 999 estrelas-guia planejadas, sendo que 876 já estão brilhando no céu. Quantas estrelas-guia faltam acender?',
    num1: 999,
    num2: 876,
    operacao: '-',
    alternativas: [113, 123, 133, 223],
    respostaCorreta: 123,
    estrategiaMental: '900 - 800 = 100, 90 - 70 = 20 e 9 - 6 = 3. Exatamente 123!',
    source: 'offline',
  },
];

const shuffledPhaseDecks: Record<number, MathProblem[]> = {};

export function getOfflineProblemForPhase(phaseId: number, excludeIds: string[] = []): MathProblem {
  const candidates = OFFLINE_PROBLEMS.filter((p) => p.phaseId === phaseId);
  if (!shuffledPhaseDecks[phaseId] || shuffledPhaseDecks[phaseId].length === 0) {
    const freshDeck = shuffleArray(candidates);
    // Avoid immediate repeat at deck boundary when possible
    if (freshDeck.length > 1 && excludeIds.length > 0 && excludeIds.includes(freshDeck[0].id)) {
      const first = freshDeck.shift()!;
      freshDeck.push(first);
    }
    shuffledPhaseDecks[phaseId] = freshDeck;
  }

  let chosen = shuffledPhaseDecks[phaseId].shift();
  if (chosen && excludeIds.includes(chosen.id) && shuffledPhaseDecks[phaseId].length > 0) {
    shuffledPhaseDecks[phaseId].push(chosen);
    chosen = shuffledPhaseDecks[phaseId].shift();
  }

  const finalProblem = chosen || candidates[0] || OFFLINE_PROBLEMS[0];
  return {
    ...finalProblem,
    id: `${finalProblem.id}-${Date.now()}`,
    alternativas: shuffleArray(finalProblem.alternativas),
  };
}
