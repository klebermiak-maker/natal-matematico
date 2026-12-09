import React, { useState } from 'react';
import { Sparkles, Volume2, X, CheckCircle2, Wand2 } from 'lucide-react';
import { CHRISTMAS_ITEMS } from '../data/offlineProblems';
import { createCustomMathStory } from '../services/aiService';
import { audioEngine } from '../services/audioEngine';
import { MathProblem, OperationType } from '../types/game';

interface CreationWorkshopModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  onUseProblemInScene: (problem: MathProblem) => void;
  onRewardCustomSolve: () => void;
}

export const CreationWorkshopModal: React.FC<CreationWorkshopModalProps> = ({
  isOpen,
  onClose,
  studentName,
  onUseProblemInScene,
  onRewardCustomSolve,
}) => {
  const [item1, setItem1] = useState(CHRISTMAS_ITEMS[0].label);
  const [item2, setItem2] = useState(CHRISTMAS_ITEMS[2].label);
  const [num1, setNum1] = useState<number>(240);
  const [num2, setNum2] = useState<number>(135);
  const [operacao, setOperacao] = useState<OperationType>('+');
  const [isGenerating, setIsGenerating] = useState(false);
  const [createdProblem, setCreatedProblem] = useState<MathProblem | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playClick();
    setIsGenerating(true);
    setSelectedOption(null);
    setFeedback(null);

    const problem = await createCustomMathStory({
      item1,
      item2,
      num1,
      num2,
      operacao,
      authorName: studentName || 'Ajudante do Noel',
    });

    setCreatedProblem(problem);
    setIsGenerating(false);
    onUseProblemInScene(problem);
  };

  const handleTestAnswer = (option: number) => {
    if (!createdProblem || selectedOption !== null) return;
    setSelectedOption(option);
    if (option === createdProblem.respostaCorreta) {
      audioEngine.playChristmasBells();
      setFeedback('Parabéns! Você criou e resolveu seu próprio desafio matemático da BNCC (EF03MA06)!');
      onRewardCustomSolve();
    } else {
      audioEngine.playGentleWrong();
      setFeedback(
        `Tentativa encerrada — a resposta correta era ${createdProblem.respostaCorreta}. ${
          createdProblem.estrategiaMental ||
          'Use a decomposição em centenas, dezenas e unidades na próxima criação!'
        }`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div>
            <p className="text-xs text-amber-400 font-medium">
              Modo Bônus · BNCC EF03MA06 (Elaborar Problemas)
            </p>
            <h2 className="text-2xl font-bold font-display text-white mt-0.5">
              Oficina de Criação de Problemas
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            aria-label="Fechar Oficina de Criação"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleGenerateStory} className="space-y-4">
          <p className="text-sm text-slate-300">
            Escolha 2 itens natalinos e 2 números (até 499). A Inteligência Artificial vai transformar a sua ideia em uma história-problema para você ou um colega resolver!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
              <label className="block text-xs font-semibold text-sky-400">
                1º Item Natalino (Esteira 1)
              </label>
              <select
                value={item1}
                onChange={(e) => setItem1(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
              >
                {CHRISTMAS_ITEMS.map((it) => (
                  <option key={it.id} value={it.label}>
                    {it.label}
                  </option>
                ))}
              </select>

              <label className="block text-xs font-semibold text-slate-300">
                Quantidade 1 (10 a 499): <span className="font-mono-num text-amber-400">{num1}</span>
              </label>
              <input
                type="number"
                min={10}
                max={499}
                value={num1}
                onChange={(e) => setNum1(Math.max(1, Math.min(499, Number(e.target.value) || 10)))}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-base font-mono-num text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
              <label className="block text-xs font-semibold text-rose-400">
                2º Item Natalino (Esteira 2)
              </label>
              <select
                value={item2}
                onChange={(e) => setItem2(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
              >
                {CHRISTMAS_ITEMS.map((it) => (
                  <option key={it.id} value={it.label}>
                    {it.label}
                  </option>
                ))}
              </select>

              <label className="block text-xs font-semibold text-slate-300">
                Quantidade 2 (10 a 499): <span className="font-mono-num text-amber-400">{num2}</span>
              </label>
              <input
                type="number"
                min={10}
                max={499}
                value={num2}
                onChange={(e) => setNum2(Math.max(1, Math.min(499, Number(e.target.value) || 10)))}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-base font-mono-num text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setOperacao('+')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  operacao === '+'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                + Juntar / Acrescentar
              </button>
              <button
                type="button"
                onClick={() => setOperacao('-')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  operacao === '-'
                    ? 'bg-amber-600 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                - Comparar / Retirar
              </button>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Wand2 className="w-4 h-4" />
              {isGenerating ? 'Criando História com IA...' : 'Criar História-Problema'}
            </button>
          </div>
        </form>

        {createdProblem && (
          <div className="mt-6 rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-emerald-400 font-medium">
                  Problema elaborado por {createdProblem.authorName} · Pronto para resolver
                </p>
                <p className="text-base text-white mt-1 leading-relaxed">
                  {createdProblem.enunciado}
                </p>
              </div>
              <button
                type="button"
                onClick={() => audioEngine.speakText(createdProblem.enunciado)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                title="Ouvir história em voz alta"
              >
                <Volume2 className="w-4 h-4" />
                Ouvir
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {createdProblem.alternativas.map((alt) => {
                const hasAttempted = selectedOption !== null;
                const isSelected = selectedOption === alt;
                const isCorrect = alt === createdProblem.respostaCorreta;
                let btnStyle = 'bg-slate-900 border-slate-700 text-white hover:border-amber-400';
                if (hasAttempted && isCorrect) {
                  btnStyle = 'bg-emerald-600 border-emerald-400 text-white';
                } else if (hasAttempted && isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-700 border-rose-400 text-white';
                } else if (hasAttempted) {
                  btnStyle = 'bg-slate-900/60 border-slate-800 text-slate-500';
                }
                return (
                  <button
                    key={alt}
                    type="button"
                    disabled={hasAttempted}
                    onClick={() => handleTestAnswer(alt)}
                    className={`py-2.5 px-4 rounded-xl border font-mono-num text-lg font-bold transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    {alt}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-900 border border-slate-800 px-3.5 py-2.5 text-xs text-amber-300">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>{feedback}</span>
                </div>
                {selectedOption === createdProblem.respostaCorreta && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ver no Cenário 3D
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
