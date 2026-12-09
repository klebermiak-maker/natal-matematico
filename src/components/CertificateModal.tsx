import React from 'react';
import { Award, Printer, RotateCcw, Star, X, CheckCircle } from 'lucide-react';
import { PHASES } from '../data/offlineProblems';
import { GameProgress } from '../types/game';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: GameProgress;
  onResetGame: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  progress,
  onResetGame,
}) => {
  if (!isOpen) return null;

  const totalStars = (Object.values(progress.starsByPhase) as number[]).reduce((acc, s) => acc + s, 0);
  const completedPhasesCount = Object.values(progress.starsByPhase).filter((s) => (s as number) > 0).length;
  const studentDisplay = progress.studentName.trim() || 'Ajudante Oficial do Noel';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border-2 border-amber-400/80 p-6 sm:p-8 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
          aria-label="Fechar Certificado"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-3 border-b border-slate-800 pb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/40 text-amber-400 mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-amber-400">
            POLO NORTE · OFICINA MATEMÁTICA DO PAPAI NOEL
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white" style={{ textWrap: 'balance' }}>
            Certificado de Ajudante Oficial do Noel
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Certificamos com alegria que o(a) estudante do 3º Ano do Ensino Fundamental:
          </p>
          <div className="py-2">
            <span className="inline-block text-2xl sm:text-3xl font-bold font-display text-amber-300 border-b-2 border-amber-400/60 px-6 pb-1">
              {studentDisplay}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Concluiu a missão na Fábrica Mágica do Noel, dominando procedimentos de cálculo mental e escrito (<strong>BNCC EF03MA05</strong>) e resolvendo e elaborando problemas de adição e subtração até 999 (<strong>BNCC EF03MA06</strong>).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 my-6 text-center">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5">
            <p className="text-xs text-slate-400">Estrelas Conquistadas</p>
            <p className="text-2xl font-bold font-mono-num text-amber-400 mt-1">
              {totalStars} / 30
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5">
            <p className="text-xs text-slate-400">Moedas de Natal</p>
            <p className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
              {progress.christmasCoins}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5">
            <p className="text-xs text-slate-400">Fases Superadas</p>
            <p className="text-2xl font-bold font-mono-num text-sky-400 mt-1">
              {completedPhasesCount} / 10
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
          {PHASES.map((phase) => {
            const stars = progress.starsByPhase[phase.id] || 0;
            return (
              <div
                key={phase.id}
                className="flex items-center justify-between rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-200 truncate mr-2">
                  {phase.id}. {phase.badgeTitle}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onResetGame}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Nova Partida
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              Imprimir Certificado
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <CheckCircle className="w-4 h-4" />
              Continuar na Oficina
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
