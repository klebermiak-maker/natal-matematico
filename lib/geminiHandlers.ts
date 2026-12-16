import { GoogleGenAI } from '@google/genai';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildVerifiedAlternatives(correct: number, rawAlts?: unknown[]): number[] {
  const set = new Set<number>([correct]);
  if (Array.isArray(rawAlts)) {
    for (const n of rawAlts) {
      const parsed = Math.round(Number(n));
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= 999) {
        set.add(parsed);
      }
      if (set.size >= 4) break;
    }
  }
  const offsets = [10, -10, 100, -100, 1, -1, 20, -20, 5, -5];
  for (const off of offsets) {
    if (set.size >= 4) break;
    const cand = correct + off;
    if (cand > 0 && cand <= 999) {
      set.add(cand);
    }
  }
  let extra = correct + 2;
  while (set.size < 4) {
    if (extra > 0) set.add(extra);
    extra++;
  }
  return Array.from(set)
    .slice(0, 4)
    .sort((a, b) => a - b);
}

const CONCEPT_INSTRUCTIONS: Record<string, string> = {
  juntar:
    'Fase 1 (Ideia de JUNTAR - Adição): Duas esteiras diferentes trazem caixas de brinquedos para juntar no trenó. Operação "+" com dois números naturais entre 110 e 480 cuja soma seja <= 999.',
  acrescentar:
    'Fase 2 (Ideia de ACRESCENTAR - Adição): Já existe uma pilha de presentes na oficina e chegaram novos pedidos para acrescentar. Operação "+" com números naturais entre 120 e 490 cuja soma seja <= 999.',
  retirar:
    'Fase 3 (Ideia de RETIRAR - Subtração): Retirar brinquedos com pequeno defeito para conserto do estoque total. Operação "-" onde num1 > num2 (ambos entre 110 e 890, sem precisar de empréstimo complexo se possível, ou adequado ao 3º ano).',
  separar:
    'Fase 4 (Ideia de SEPARAR - Subtração): Separar uma parte do lote total de presentes entre as renas ou sacos de entrega. Operação "-" onde num1 > num2 (números entre 150 e 950).',
  comparar:
    'Fase 5 (Ideia de COMPARAR - Subtração): Comparar a produção do Duende Tico com a do Duende Teco (ex: "Quantos presentes a mais Tico embrulhou do que Teco?"). Operação "-" onde num1 > num2 (números entre 140 e 890).',
  completar:
    'Fase 6 (Ideia de COMPLETAR - Subtração): Calcular quanto falta para completar a carga exata do trenó (ex: meta de 700, 800, 900 ou 999 presentes e já há num2 presentes). Operação "-" onde num1 > num2.',
  decompor:
    'Fase 7 (DECOMPOR em Centenas, Dezenas e Unidades - EF03MA05 - Adição): Problema natalino que incentiva somar separando centenas, dezenas e unidades (ex: caixas de 100, pacotes de 10 e presentes avulsos). Operação "+" com soma <= 999.',
  estimar:
    'Fase 8 (ESTIMATIVA & Cálculo Mental Rápido - EF03MA05 - Adição): Problema de cálculo mental rápido usando dezenas e centenas redondas ou próximas (ex: 350 + 250, 420 + 180). Operação "+" com soma <= 999.',
  reagrupar:
    'Fase 9 (TROCAS Mágicas / Reagrupamento - EF03MA05 - Adição): Problema de adição onde as unidades ou dezenas somam 10 ou mais, exigindo reagrupamento ("vai um", ex: 247 + 135 ou 368 + 245). Operação "+" com soma <= 999.',
  missao_final:
    'Fase 10 (GRANDE DECOLAGEM 999 - Desafio Final EF03MA06 - Subtração): Grande missão da véspera de Natal com números próximos de 900 a 999 para liberar o voo do trenó do Papai Noel. Operação "-" onde num1 > num2.',
};

export async function handleGenerateProblem(rawBody: Record<string, unknown>): Promise<HandlerResult> {
  try {
    const ai = getAiClient();
    if (!ai) {
      return { status: 503, body: { error: 'API_KEY_UNAVAILABLE', fallback: true } };
    }

    const phaseId = Number(rawBody.phaseId) || 1;
    const phaseName = String(rawBody.phaseName || 'Juntar');
    const concept = String(rawBody.concept || 'juntar');
    const studentName = String(rawBody.studentName || 'Ajudante');

    const prompt = `Crie um problema matemático natalino inédito, alegre e contextualizado para um aluno do 3º ano do Ensino Fundamental (8 a 9 anos, BNCC EF03MA05 e EF03MA06).
Nome da fase: ${phaseName}.
Diretriz pedagógica obrigatória: ${CONCEPT_INSTRUCTIONS[concept] || CONCEPT_INSTRUCTIONS.juntar}
Se possível, mencione a fábrica do Papai Noel, esteiras, trenó ou os duendes Tico e Teco (pode citar o ajudante ${studentName} de forma carinhosa se couber).
Os números num1 e num2 devem ser inteiros positivos até 999, e o resultado também deve ser <= 999.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'Você é um professor especialista em Matemática da BNCC para o 3º ano do Ensino Fundamental (8 a 9 anos). Retorne exclusivamente o JSON solicitado com cálculos 100% exatos.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            enunciado: {
              type: 'string',
              description: 'Texto do problema natalino claro, envolvente e adequado para crianças de 8 a 9 anos.',
            },
            num1: {
              type: 'integer',
              description: 'Primeiro número do problema (na subtração, deve ser o maior número / total).',
            },
            num2: {
              type: 'integer',
              description: 'Segundo número do problema.',
            },
            operacao: {
              type: 'string',
              description: 'Símbolo da operação: "+" ou "-".',
            },
            alternativas: {
              type: 'array',
              items: { type: 'integer' },
              description: 'Lista com 4 opções de resposta inteiras, incluindo a correta.',
            },
            respostaCorreta: {
              type: 'integer',
              description: 'Resultado exato da operação.',
            },
            estrategiaMental: {
              type: 'string',
              description: 'Explicação curta em 1 frase de como decompor em centenas, dezenas e unidades.',
            },
          },
          required: ['enunciado', 'num1', 'num2', 'operacao', 'alternativas', 'respostaCorreta'],
        },
      },
    });

    const rawText = (interaction.output_text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    const additionConcepts = new Set(['juntar', 'acrescentar', 'decompor', 'estimar', 'reagrupar']);
    const expectedOp: '+' | '-' = additionConcepts.has(concept) ? '+' : '-';
    let n1 = Math.max(10, Math.min(999, Math.round(Number(parsed.num1) || 240)));
    let n2 = Math.max(10, Math.min(999, Math.round(Number(parsed.num2) || 120)));

    if (expectedOp === '-' && n1 < n2) {
      const temp = n1;
      n1 = n2;
      n2 = temp;
    }
    if (expectedOp === '+' && n1 + n2 > 999) {
      n1 = Math.min(500, n1);
      n2 = Math.min(490, n2);
    }

    const exactAnswer = expectedOp === '+' ? n1 + n2 : n1 - n2;
    const verifiedAlts = buildVerifiedAlternatives(exactAnswer, parsed.alternativas);

    return {
      status: 200,
      body: {
        id: `ai-${phaseId}-${Date.now()}`,
        phaseId,
        enunciado: String(parsed.enunciado || '').trim(),
        num1: n1,
        num2: n2,
        operacao: expectedOp,
        alternativas: verifiedAlts,
        respostaCorreta: exactAnswer,
        estrategiaMental: parsed.estrategiaMental || undefined,
        source: 'ai',
      },
    };
  } catch (error) {
    console.error('Gemini problem generation error:', error);
    return {
      status: 503,
      body: {
        error: error instanceof Error ? error.message : 'Erro ao gerar problema com IA',
        fallback: true,
      },
    };
  }
}

export async function handleGenerateHint(rawBody: Record<string, unknown>): Promise<HandlerResult> {
  try {
    const ai = getAiClient();
    if (!ai) {
      return { status: 503, body: { error: 'API_KEY_UNAVAILABLE', fallback: true } };
    }

    const { enunciado, num1, num2, operacao, chosenAnswer, phaseName } = rawBody;

    const studentAttemptContext =
      chosenAnswer !== undefined && chosenAnswer !== null
        ? `O aluno escolheu a alternativa ${chosenAnswer}, que ainda não é a correta.`
        : `O aluno clicou no botão "Dica com IA" antes de responder.`;

    const prompt = `Problema da ${phaseName || 'Oficina do Noel'}: "${enunciado}"
Números envolvidos: ${num1} ${operacao} ${num2}.
${studentAttemptContext}
Dê uma dica do "Duende Sábio" em NO MÁXIMO 2 frases curtas, carinhosas e fáceis para uma criança de 8 anos (3º ano).
Mostre uma estratégia de cálculo mental (como decompor em centenas, dezenas e unidades, ou contar quanto falta) SEM revelar o número da resposta final!`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'Você é o Duende Sábio da Fábrica do Papai Noel. Fale com crianças de 8 anos em português do Brasil. Responda em no máximo 2 frases curtas. Ensine a decompor em centenas, dezenas e unidades. NUNCA revele a resposta final da conta.',
      store: false,
    });

    const hintText = (interaction.output_text ?? '').trim();
    if (!hintText) {
      return { status: 503, body: { error: 'EMPTY_HINT', fallback: true } };
    }

    return { status: 200, body: { hint: hintText, source: 'ai' } };
  } catch (error) {
    console.error('Gemini hint error:', error);
    return {
      status: 503,
      body: {
        error: error instanceof Error ? error.message : 'Erro ao consultar o Duende Sábio',
        fallback: true,
      },
    };
  }
}

export async function handleCreateStory(rawBody: Record<string, unknown>): Promise<HandlerResult> {
  try {
    const ai = getAiClient();
    if (!ai) {
      return { status: 503, body: { error: 'API_KEY_UNAVAILABLE', fallback: true } };
    }

    const item1 = String(rawBody.item1 || 'Trenós Dourados');
    const item2 = String(rawBody.item2 || 'Estrelas Mágicas');
    const authorName = String(rawBody.authorName || 'Ajudante do Noel');
    let n1 = Math.max(1, Math.min(999, Math.round(Number(rawBody.num1) || 200)));
    let n2 = Math.max(1, Math.min(999, Math.round(Number(rawBody.num2) || 100)));
    const op: '+' | '-' = rawBody.operacao === '-' ? '-' : '+';

    if (op === '-' && n1 < n2) {
      const t = n1;
      n1 = n2;
      n2 = t;
    }
    if (op === '+' && n1 + n2 > 999) {
      n1 = Math.min(500, n1);
      n2 = Math.min(499, n2);
    }

    const exactAnswer = op === '+' ? n1 + n2 : n1 - n2;

    const prompt = `O aluno(a) ${authorName} (3º ano, 8-9 anos, habilidade BNCC EF03MA06 de elaborar problemas) escolheu os seguintes elementos na Oficina de Criação do Noel:
- Item 1: ${item1} (quantidade: ${n1})
- Item 2: ${item2} (quantidade: ${n2})
- Operação escolhida: ${op === '+' ? 'Adição (+)' : 'Subtração (-)'}

Transforme a ideia de ${authorName} em uma história-problema natalina divertida e completa usando exatamente os números ${n1} e ${n2} e os itens escolhidos, para que ele(a) mesmo(a) ou um colega de sala resolva!`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'Você é o contador de histórias matemáticas da Fábrica Mágica do Noel. Crie um enunciado curto (2 a 3 frases), alegre e claro que use exatamente os dois números e a operação escolhida pela criança.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            enunciado: {
              type: 'string',
              description: 'História-problema natalina criada a partir das escolhas do aluno.',
            },
            estrategiaMental: {
              type: 'string',
              description: 'Dica curta de cálculo mental por decomposição em centenas, dezenas e unidades.',
            },
          },
          required: ['enunciado', 'estrategiaMental'],
        },
      },
    });

    const parsed = JSON.parse((interaction.output_text ?? '{}').trim());
    const alternatives = buildVerifiedAlternatives(exactAnswer);

    return {
      status: 200,
      body: {
        id: `custom-${Date.now()}`,
        phaseId: 1,
        enunciado: String(parsed.enunciado || '').trim(),
        num1: n1,
        num2: n2,
        operacao: op,
        alternativas: alternatives,
        respostaCorreta: exactAnswer,
        estrategiaMental: String(parsed.estrategiaMental || '').trim(),
        source: 'custom',
        authorName,
      },
    };
  } catch (error) {
    console.error('Gemini custom story error:', error);
    return {
      status: 503,
      body: {
        error: error instanceof Error ? error.message : 'Erro ao criar história com IA',
        fallback: true,
      },
    };
  }
}
