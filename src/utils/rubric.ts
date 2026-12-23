import type { Department, Student } from '../data/rosters';
import type { DeptSheetMap, RubricCriterion, StudentRecord } from '../types';
import { DEFAULT_RUBRIC, STORAGE_KEYS } from '../types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'dept';
}

export function sanitizeFilenamePart(input: string): string {
  return input
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'item';
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function timestampCompact(): string {
  const d = new Date();
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}${mo}${day}_${h}${mi}${s}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatShortDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getTotalWeight(rubric: RubricCriterion[]): number {
  return rubric.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
}

export function computeWeightedPct(
  scores: Record<string, number>,
  rubric: RubricCriterion[]
): number {
  const totalWeight = getTotalWeight(rubric);
  if (totalWeight <= 0 || rubric.length === 0) return 0;
  let weightedSum = 0;
  for (const c of rubric) {
    const max = Number(c.maxScore) || 0;
    const weight = Number(c.weight) || 0;
    if (max <= 0 || weight <= 0) continue;
    const raw = Number(scores[c.id]);
    const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), max) : 0;
    weightedSum += (clamped / max) * weight;
  }
  return Math.round((weightedSum / totalWeight) * 1000) / 10;
}

export function computeOutOf15(weightedPct: number): number {
  return Math.round((weightedPct / 100) * 15 * 10) / 10;
}

export function csvEscape(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function buildDepartmentCsv(
  dept: Department,
  sheet: DeptSheetMap,
  rubric: RubricCriterion[]
): string {
  const headers = [
    'No.',
    'Student ID',
    'Student Name',
    'Status',
    ...rubric.map((c) => `${c.name} (Max ${c.maxScore}, Wt ${c.weight}%)`),
    'Weighted %',
    'Speaking /15',
    'Notes / Transcript',
    'Saved At',
  ];

  const rows: string[] = [headers.map(csvEscape).join(',')];

  for (const s of dept.students) {
    const rec = sheet[s.id];
    const isGraded = Boolean(rec && rec.graded);
    const pct = isGraded && rec ? computeWeightedPct(rec.scores, rubric) : null;
    const out15 = pct !== null ? computeOutOf15(pct) : null;

    const line = [
      s.no,
      s.id,
      s.name,
      isGraded ? 'Graded' : 'Pending',
      ...rubric.map((c) => {
        if (!rec || rec.scores[c.id] === undefined || !isGraded) return '';
        return rec.scores[c.id];
      }),
      pct !== null ? pct.toFixed(1) : '',
      out15 !== null ? out15.toFixed(1) : '',
      rec ? rec.notes : '',
      rec && rec.savedAt ? rec.savedAt : '',
    ];
    rows.push(line.map(csvEscape).join(','));
  }

  return '\uFEFF' + rows.join('\n');
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Per-department localStorage helpers
export function loadSheetForDept(deptId: string): DeptSheetMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.deptSheetPrefix + deptId);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as DeptSheetMap) : {};
  } catch {
    return {};
  }
}

export function saveSheetForDept(deptId: string, sheet: DeptSheetMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.deptSheetPrefix + deptId, JSON.stringify(sheet));
  } catch {
    // Storage quota full or disabled
  }
}

export function removeSheetForDept(deptId: string): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.deptSheetPrefix + deptId);
  } catch {
    // Ignore
  }
}

export function loadDepartments(fallback: Department[]): Department[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.departments);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Department[];
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveDepartments(depts: Department[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(depts));
  } catch {
    // Ignore
  }
}

export function loadRubric(): RubricCriterion[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.rubric);
    if (!raw) return DEFAULT_RUBRIC;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as RubricCriterion[];
    }
    return DEFAULT_RUBRIC;
  } catch {
    return DEFAULT_RUBRIC;
  }
}

export function saveRubric(rubric: RubricCriterion[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.rubric, JSON.stringify(rubric));
  } catch {
    // Ignore
  }
}

export function parseRosterPaste(text: string): Student[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const students: Student[] = [];
  lines.forEach((line, idx) => {
    // Accept tab, comma, or whitespace-separated: [No] ID Name OR Name
    const parts = line.split(/[\t,]+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 3 && /^\d+$/.test(parts[0])) {
      students.push({ no: Number(parts[0]), id: parts[1], name: parts.slice(2).join(' ') });
    } else if (parts.length === 2) {
      students.push({ no: idx + 1, id: parts[0], name: parts[1] });
    } else {
      students.push({ no: idx + 1, id: `STU${String(idx + 1).padStart(3, '0')}`, name: parts[0] });
    }
  });
  return students.map((s, idx) => ({ ...s, no: idx + 1 }));
}

export function getGradedCount(dept: Department, sheet: DeptSheetMap): number {
  let count = 0;
  for (const s of dept.students) {
    if (sheet[s.id]?.graded) count += 1;
  }
  return count;
}

export function createEmptyRecord(studentId: string, rubric: RubricCriterion[]): StudentRecord {
  const scores: Record<string, number> = {};
  for (const c of rubric) {
    scores[c.id] = 0;
  }
  return {
    studentId,
    scores,
    notes: '',
    savedAt: '',
    graded: false,
  };
}
