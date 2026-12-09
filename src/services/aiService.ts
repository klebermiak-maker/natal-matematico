import {
  buildAlternatives,
  decomposeNumberText,
  generateLocalHint,
  getOfflineProblemForPhase,
  PHASES,
  shuffleArray,
} from '../data/offlineProblems';
import { CustomStoryRequest, MathProblem, OperationType } from '../types/game';

export async function fetchDynamicProblem(
  phaseId: number,
  studentName: string,
  excludeOfflineIds: string[] = []
): Promise<MathProblem> {
  const phase = PHASES.find((p) => p.id === phaseId) || PHASES[0];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const res = await fetch('/api/gemini/problem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phaseId: phase.id,
        phaseName: phase.title,
        concept: phase.concept,
        studentName: studentName || 'Ajudante',
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return getOfflineProblemForPhase(phaseId, excludeOfflineIds);
    }

    const data = await res.json();
    if (!data || !data.enunciado || typeof data.respostaCorreta !== 'number') {
      return getOfflineProblemForPhase(phaseId, excludeOfflineIds);
    }

    return {
      ...(data as MathProblem),
      alternativas: shuffleArray((data as MathProblem).alternativas),
    };
  } catch {
    return getOfflineProblemForPhase(phaseId, excludeOfflineIds);
  }
}

export async function fetchWiseElfHint(params: {
  enunciado: string;
  num1: number;
  num2: number;
  operacao: OperationType;
  chosenAnswer?: number | null;
  phaseName: string;
}): Promise<{ hint: string; source: 'ai' | 'offline' }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch('/api/gemini/hint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return {
        hint: generateLocalHint(params.num1, params.num2, params.operacao, params.chosenAnswer),
        source: 'offline',
      };
    }

    const data = await res.json();
    if (!data || !data.hint) {
      return {
        hint: generateLocalHint(params.num1, params.num2, params.operacao, params.chosenAnswer),
        source: 'offline',
      };
    }

    return { hint: data.hint, source: 'ai' };
  } catch {
    return {
      hint: generateLocalHint(params.num1, params.num2, params.operacao, params.chosenAnswer),
      source: 'offline',
    };
  }
}

export async function createCustomMathStory(req: CustomStoryRequest): Promise<MathProblem> {
  let n1 = Math.max(1, Math.min(999, Math.round(Number(req.num1) || 200)));
  let n2 = Math.max(1, Math.min(999, Math.round(Number(req.num2) || 100)));
  const op: OperationType = req.operacao === '-' ? '-' : '+';

  if (op === '-' && n1 < n2) {
    const t = n1;
    n1 = n2;
    n2 = t;
  }
  if (op === '+' && n1 + n2 > 999) {
    n1 = Math.min(500, n1);
    n2 = Math.min(499, n2);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const res = await fetch('/api/gemini/create-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...req, num1: n1, num2: n2, operacao: op }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && data.enunciado && typeof data.respostaCorreta === 'number') {
        return {
          ...(data as MathProblem),
          alternativas: shuffleArray((data as MathProblem).alternativas),
        };
      }
    }
  } catch {
    // Fallback to local story template below
  }

  const exactAnswer = op === '+' ? n1 + n2 : n1 - n2;
  const author = req.authorName?.trim() || 'Ajudante do Noel';
  const enunciado =
    op === '+'
      ? `Desafio criado por ${author}: Na Oficina Mágica do Noel, a Esteira Dourada preparou ${n1} ${req.item1.toLowerCase()} e a Esteira Prateada trouxe ${n2} ${req.item2.toLowerCase()}. Se juntarmos tudo no trenó, quantos itens natalinos teremos ao todo?`
      : `Desafio criado por ${author}: Na Fábrica do Noel havia um lote com ${n1} ${req.item1.toLowerCase()} e ${n2} ${req.item2.toLowerCase()}. Quantos ${req.item1.toLowerCase()} há a mais do que ${req.item2.toLowerCase()}?`;

  return {
    id: `custom-local-${Date.now()}`,
    phaseId: 1,
    enunciado,
    num1: n1,
    num2: n2,
    operacao: op,
    alternativas: buildAlternatives(exactAnswer),
    respostaCorreta: exactAnswer,
    estrategiaMental: `Decomponha ${n1} em (${decomposeNumberText(n1)}) e ${n2} em (${decomposeNumberText(n2)}) para calcular rapidinho!`,
    source: 'custom',
    authorName: author,
  };
}
