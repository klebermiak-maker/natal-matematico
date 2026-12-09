import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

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

async function generateWithFallbackModel(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, unknown>;
  }
) {
  const modelsToTry = ['gemini-2.5-flash', 'gemini-4-hydrogen'];
  let lastError: unknown = null;
  for (const modelName of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: params.contents,
        config: params.config,
      });
      return response;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

function buildVerifiedAlternatives(correct: number, rawAlts?: number[]): number[] {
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
  return Array.from(set).slice(0, 4).sort((a, b) => a - b);
}

// 1. Dynamic Problem Generator (BNCC EF03MA05 & EF03MA06)
app.post('/api/gemini/problem', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_UNAVAILABLE', fallback: true });
    }

    const { phaseId = 1, phaseName = 'Juntar', concept = 'juntar', studentName = 'Ajudante' } = req.body || {};

    const conceptInstructions: Record<string, string> = {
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

    const prompt = `Crie um problema matemático natalino inédito, alegre e contextualizado para um aluno do 3º ano do Ensino Fundamental (8 a 9 anos, BNCC EF03MA05 e EF03MA06).
Nome da fase: ${phaseName}.
Diretriz pedagógica obrigatória: ${conceptInstructions[concept] || conceptInstructions.juntar}
Se possível, mencione a fábrica do Papai Noel, esteiras, trenó ou os duendes Tico e Teco (pode citar o ajudante ${studentName} de forma carinhosa se couber).
Os números num1 e num2 devem ser inteiros positivos até 999, e o resultado também deve ser <= 999.`;

    const response = await generateWithFallbackModel(ai, {
      contents: prompt,
      config: {
        systemInstruction:
          'Você é um professor especialista em Matemática da BNCC para o 3º ano do Ensino Fundamental (8 a 9 anos). Retorne exclusivamente o JSON solicitado com cálculos 100% exatos.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enunciado: {
              type: Type.STRING,
              description: 'Texto do problema natalino claro, envolvente e adequado para crianças de 8 a 9 anos.',
            },
            num1: {
              type: Type.INTEGER,
              description: 'Primeiro número do problema (na subtração, deve ser o maior número / total).',
            },
            num2: {
              type: Type.INTEGER,
              description: 'Segundo número do problema.',
            },
            operacao: {
              type: Type.STRING,
              description: 'Símbolo da operação: "+" ou "-".',
            },
            alternativas: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description: 'Lista com 4 opções de resposta inteiras, incluindo a correta.',
            },
            respostaCorreta: {
              type: Type.INTEGER,
              description: 'Resultado exato da operação.',
            },
            estrategiaMental: {
              type: Type.STRING,
              description: 'Explicação curta em 1 frase de como decompor em centenas, dezenas e unidades.',
            },
          },
          required: ['enunciado', 'num1', 'num2', 'operacao', 'alternativas', 'respostaCorreta'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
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

    return res.json({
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
    });
  } catch (error) {
    console.error('Gemini problem generation error:', error);
    return res.status(503).json({
      error: error instanceof Error ? error.message : 'Erro ao gerar problema com IA',
      fallback: true,
    });
  }
});

// 2. Intelligent Tutor ("Ajuda do Duende Sábio")
app.post('/api/gemini/hint', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_UNAVAILABLE', fallback: true });
    }

    const { enunciado, num1, num2, operacao, chosenAnswer, phaseName } = req.body || {};

    const studentAttemptContext =
      chosenAnswer !== undefined && chosenAnswer !== null
        ? `O aluno escolheu a alternativa ${chosenAnswer}, que ainda não é a correta.`
        : `O aluno clicou no botão "Dica com IA" antes de responder.`;

    const prompt = `Problema da ${phaseName || 'Oficina do Noel'}: "${enunciado}"
Números envolvidos: ${num1} ${operacao} ${num2}.
${studentAttemptContext}
Dê uma dica do "Duende Sábio" em NO MÁXIMO 2 frases curtas, carinhosas e fáceis para uma criança de 8 anos (3º ano).
Mostre uma estratégia de cálculo mental (como decompor em centenas, dezenas e unidades, ou contar quanto falta) SEM revelar o número da resposta final!`;

    const response = await generateWithFallbackModel(ai, {
      contents: prompt,
      config: {
        systemInstruction:
          'Você é o Duende Sábio da Fábrica do Papai Noel. Fale com crianças de 8 anos em português do Brasil. Responda em no máximo 2 frases curtas. Ensine a decompor em centenas, dezenas e unidades. NUNCA revele a resposta final da conta.',
      },
    });

    const hintText = (response.text ?? '').trim();
    if (!hintText) {
      return res.status(503).json({ error: 'EMPTY_HINT', fallback: true });
    }

    return res.json({ hint: hintText, source: 'ai' });
  } catch (error) {
    console.error('Gemini hint error:', error);
    return res.status(503).json({
      error: error instanceof Error ? error.message : 'Erro ao consultar o Duende Sábio',
      fallback: true,
    });
  }
});

// 3. Bonus Creation Workshop (EF03MA06 - Elaborar Problemas)
app.post('/api/gemini/create-story', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_UNAVAILABLE', fallback: true });
    }

    const {
      item1 = 'Trenós Dourados',
      item2 = 'Estrelas Mágicas',
      num1 = 250,
      num2 = 140,
      operacao = '+',
      authorName = 'Ajudante do Noel',
    } = req.body || {};

    let n1 = Math.max(1, Math.min(999, Math.round(Number(num1) || 200)));
    let n2 = Math.max(1, Math.min(999, Math.round(Number(num2) || 100)));
    const op: '+' | '-' = operacao === '-' ? '-' : '+';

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

    const response = await generateWithFallbackModel(ai, {
      contents: prompt,
      config: {
        systemInstruction:
          'Você é o contador de histórias matemáticas da Fábrica Mágica do Noel. Crie um enunciado curto (2 a 3 frases), alegre e claro que use exatamente os dois números e a operação escolhida pela criança.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enunciado: {
              type: Type.STRING,
              description: 'História-problema natalina criada a partir das escolhas do aluno.',
            },
            estrategiaMental: {
              type: Type.STRING,
              description: 'Dica curta de cálculo mental por decomposição em centenas, dezenas e unidades.',
            },
          },
          required: ['enunciado', 'estrategiaMental'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const alternatives = buildVerifiedAlternatives(exactAnswer);

    return res.json({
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
    });
  } catch (error) {
    console.error('Gemini custom story error:', error);
    return res.status(503).json({
      error: error instanceof Error ? error.message : 'Erro ao criar história com IA',
      fallback: true,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`A Fábrica Mágica do Noel rodando na porta ${PORT}`);
  });
}

startServer();
