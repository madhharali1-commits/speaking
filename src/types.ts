export interface RubricCriterion {
  id: string;
  name: string;
  maxScore: number;
  weight: number;
  guide?: string;
}

export interface StudentRecord {
  studentId: string;
  scores: Record<string, number>;
  notes: string;
  savedAt: string;
  graded: boolean;
}

export type DeptSheetMap = Record<string, StudentRecord>;

export interface AudioClip {
  blob: Blob;
  url: string;
  durationSec: number;
  mimeType: string;
  recordedAt: string;
}

export const DEFAULT_RUBRIC: RubricCriterion[] = [
  {
    id: 'fluency',
    name: 'Fluency & Coherence',
    maxScore: 5,
    weight: 25,
    guide: 'Smooth pace, logical organization, minimal hesitation',
  },
  {
    id: 'pronunciation',
    name: 'Pronunciation & Intonation',
    maxScore: 5,
    weight: 20,
    guide: 'Clear articulation, natural word stress and rhythm',
  },
  {
    id: 'vocabulary',
    name: 'Vocabulary & Word Choice',
    maxScore: 5,
    weight: 20,
    guide: 'Accurate, varied range suited to the topic',
  },
  {
    id: 'grammar',
    name: 'Grammar & Accuracy',
    maxScore: 5,
    weight: 20,
    guide: 'Sentence control, tense consistency, few errors',
  },
  {
    id: 'interaction',
    name: 'Task Response & Interaction',
    maxScore: 5,
    weight: 15,
    guide: 'Directly answers prompt, confidence, eye contact',
  },
];

export const STORAGE_KEYS = {
  departments: 'btvi_srd_departments_v1',
  rubric: 'btvi_srd_rubric_v1',
  activeDept: 'btvi_srd_active_dept_v1',
  deptSheetPrefix: 'btvi_srd_sheet_',
};
