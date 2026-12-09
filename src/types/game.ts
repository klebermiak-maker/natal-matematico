export type OperationType = '+' | '-';

export type PhaseConcept =
  | 'juntar'
  | 'acrescentar'
  | 'retirar'
  | 'separar'
  | 'comparar'
  | 'completar'
  | 'decompor'
  | 'estimar'
  | 'reagrupar'
  | 'missao_final';

export interface PhaseConfig {
  id: number;
  title: string;
  subtitle: string;
  concept: PhaseConcept;
  bnccCode: 'EF03MA05' | 'EF03MA06';
  bnccDescription: string;
  operation: OperationType;
  targetQuestions: number;
  visualMode: 'conveyors_join' | 'stack_add' | 'remove_defective' | 'split_bags' | 'compare_elves' | 'complete_sleigh';
  badgeTitle: string;
}

export interface MathProblem {
  id: string;
  phaseId: number;
  enunciado: string;
  num1: number;
  num2: number;
  operacao: OperationType;
  alternativas: number[];
  respostaCorreta: number;
  estrategiaMental?: string;
  source: 'ai' | 'offline' | 'custom';
  authorName?: string;
}

export interface CustomStoryRequest {
  item1: string;
  item2: string;
  num1: number;
  num2: number;
  operacao: OperationType;
  authorName: string;
}

export type CameraPreset = 'overview' | 'conveyors' | 'sleigh' | 'elves';

export interface GameProgress {
  studentName: string;
  currentPhaseId: number;
  unlockedPhaseId: number;
  starsByPhase: Record<number, number>;
  christmasCoins: number;
  totalCorrect: number;
  totalAttempts: number;
  customProblemsSolved: number;
  completedAt?: string;
}
