import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileJson,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import { INITIAL_DEPARTMENTS, type Department, type Student } from './data/rosters';
import offlineHtmlContent from './data/BTVI_Speaking_Rubric_Desk.html?raw';
import type { AudioClip, DeptSheetMap, RubricCriterion, StudentRecord } from './types';
import { DEFAULT_RUBRIC, STORAGE_KEYS } from './types';
import {
  buildDepartmentCsv,
  computeOutOf15,
  computeWeightedPct,
  createEmptyRecord,
  formatShortDateTime,
  getGradedCount,
  getTotalWeight,
  loadDepartments,
  loadRubric,
  loadSheetForDept,
  removeSheetForDept,
  sanitizeFilenamePart,
  saveDepartments,
  saveRubric,
  saveSheetForDept,
  slugify,
  todayISO,
  triggerFileDownload,
} from './utils/rubric';
import { RubricManager } from './components/RubricManager';
import { AudioRecorderPanel } from './components/AudioRecorderPanel';
import { DeptSheetTable } from './components/DeptSheetTable';
import { AddDeptModal, AddStudentModal, ConfirmResetModal } from './components/Modals';

interface ToastState {
  message: string;
  tone: 'success' | 'error' | 'neutral';
}

export default function App() {
  const [departments, setDepartments] = useState<Department[]>(() =>
    loadDepartments(INITIAL_DEPARTMENTS)
  );
  const [rubric, setRubric] = useState<RubricCriterion[]>(() => loadRubric());

  const [activeDeptId, setActiveDeptId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.activeDept);
      const depts = loadDepartments(INITIAL_DEPARTMENTS);
      if (saved && depts.some((d) => d.id === saved)) return saved;
      return depts[0]?.id || 'pharmacy';
    } catch {
      return 'pharmacy';
    }
  });

  // Load separate sheet maps per department from localStorage
  const [sheets, setSheets] = useState<Record<string, DeptSheetMap>>(() => {
    const depts = loadDepartments(INITIAL_DEPARTMENTS);
    const map: Record<string, DeptSheetMap> = {};
    for (const d of depts) {
      map[d.id] = loadSheetForDept(d.id);
    }
    return map;
  });

  const activeDept = useMemo(
    () => departments.find((d) => d.id === activeDeptId) || departments[0],
    [departments, activeDeptId]
  );

  const activeSheet: DeptSheetMap = useMemo(
    () => sheets[activeDept.id] || {},
    [sheets, activeDept.id]
  );

  const [activeStudentId, setActiveStudentId] = useState<string>(
    () => activeDept.students[0]?.id || ''
  );

  // Draft scores & notes for currently selected student
  const [draftScores, setDraftScores] = useState<Record<string, number>>({});
  const [draftNotes, setDraftNotes] = useState<string>('');
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Session-only audio clips keyed by `${deptId}::${studentId}`
  const [audioClips, setAudioClips] = useState<Record<string, AudioClip>>({});

  // UI state
  const [rubricOpen, setRubricOpen] = useState(false);
  const [showAddDept, setShowAddDept] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: ToastState['tone'] = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Persist departments & rubric & activeDept
  useEffect(() => {
    saveDepartments(departments);
  }, [departments]);

  useEffect(() => {
    saveRubric(rubric);
  }, [rubric]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeDept, activeDept.id);
    } catch {
      // Ignore
    }
  }, [activeDept.id]);

  // Revoke object URLs only on unmount
  const audioClipsRef = useRef(audioClips);
  audioClipsRef.current = audioClips;
  useEffect(() => {
    return () => {
      Object.values(audioClipsRef.current).forEach((clip) => {
        URL.revokeObjectURL(clip.url);
      });
    };
  }, []);

  // Ensure activeStudentId stays valid when switching departments
  const activeStudent: Student | undefined = useMemo(() => {
    return (
      activeDept.students.find((s) => s.id === activeStudentId) ||
      activeDept.students[0]
    );
  }, [activeDept.students, activeStudentId]);

  const activeStudentIndex = useMemo(() => {
    if (!activeStudent) return -1;
    return activeDept.students.findIndex((s) => s.id === activeStudent.id);
  }, [activeDept.students, activeStudent]);

  // Load student's saved record into draft whenever activeDept or activeStudent changes
  useEffect(() => {
    if (!activeStudent) {
      setDraftScores({});
      setDraftNotes('');
      setIsDirty(false);
      return;
    }
    const existing = activeSheet[activeStudent.id];
    const nextScores: Record<string, number> = {};
    for (const c of rubric) {
      const savedVal = existing?.scores?.[c.id];
      nextScores[c.id] =
        savedVal !== undefined && Number.isFinite(Number(savedVal))
          ? Math.min(Math.max(Number(savedVal), 0), c.maxScore)
          : 0;
    }
    setDraftScores(nextScores);
    setDraftNotes(existing?.notes || '');
    setIsDirty(false);
    // Intentionally omit `rubric` and `activeSheet` edits from resetting active notes mid-typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDept.id, activeStudent?.id]);

  const existingRecord: StudentRecord | undefined = activeStudent
    ? activeSheet[activeStudent.id]
    : undefined;

  const totalWeight = getTotalWeight(rubric);
  const draftWeightedPct = computeWeightedPct(draftScores, rubric);
  const draftOutOf15 = computeOutOf15(draftWeightedPct);
  const activeDeptGradedCount = getGradedCount(activeDept, activeSheet);

  const totalEnrolledAll = useMemo(
    () => departments.reduce((sum, d) => sum + d.students.length, 0),
    [departments]
  );
  const totalGradedAll = useMemo(
    () =>
      departments.reduce(
        (sum, d) => sum + getGradedCount(d, sheets[d.id] || {}),
        0
      ),
    [departments, sheets]
  );

  const handleSelectDept = (deptId: string) => {
    setActiveDeptId(deptId);
    const target = departments.find((d) => d.id === deptId);
    if (target) {
      setActiveStudentId(target.students[0]?.id || '');
    }
  };

  const handleScoreChange = (criterionId: string, rawValue: number, maxScore: number) => {
    const clamped = Number.isFinite(rawValue)
      ? Math.min(Math.max(rawValue, 0), maxScore)
      : 0;
    setDraftScores((prev) => ({ ...prev, [criterionId]: clamped }));
    setIsDirty(true);
  };

  const handleNotesChange = (next: string) => {
    setDraftNotes(next);
    setIsDirty(true);
  };

  const persistStudentRecord = (advanceNext: boolean) => {
    if (!activeStudent) return;
    const sanitizedScores: Record<string, number> = {};
    for (const c of rubric) {
      const val = Number(draftScores[c.id]);
      sanitizedScores[c.id] = Number.isFinite(val)
        ? Math.min(Math.max(val, 0), c.maxScore)
        : 0;
    }

    const record: StudentRecord = {
      studentId: activeStudent.id,
      scores: sanitizedScores,
      notes: draftNotes,
      savedAt: new Date().toISOString(),
      graded: true,
    };

    const nextSheet: DeptSheetMap = {
      ...activeSheet,
      [activeStudent.id]: record,
    };

    setSheets((prev) => ({ ...prev, [activeDept.id]: nextSheet }));
    saveSheetForDept(activeDept.id, nextSheet);
    setIsDirty(false);

    const pct = computeWeightedPct(sanitizedScores, rubric);
    if (advanceNext && activeStudentIndex >= 0 && activeStudentIndex < activeDept.students.length - 1) {
      const nextStudent = activeDept.students[activeStudentIndex + 1];
      setActiveStudentId(nextStudent.id);
      showToast(`Saved ${activeStudent.name} (${pct.toFixed(1)}%) — next: ${nextStudent.name}`);
    } else if (advanceNext) {
      showToast(`Saved ${activeStudent.name} (${pct.toFixed(1)}%) — end of ${activeDept.name} roster`);
    } else {
      showToast(`Saved ${activeStudent.name} (${pct.toFixed(1)}%)`);
    }
  };

  const handleSaveClip = (studentKey: string, clip: AudioClip) => {
    setAudioClips((prev) => {
      const old = prev[studentKey];
      if (old) URL.revokeObjectURL(old.url);
      return { ...prev, [studentKey]: clip };
    });
    showToast('Audio recorded. Download .webm to archive permanently.', 'neutral');
  };

  const handleClearClip = (studentKey: string) => {
    setAudioClips((prev) => {
      const old = prev[studentKey];
      if (old) URL.revokeObjectURL(old.url);
      const copy = { ...prev };
      delete copy[studentKey];
      return copy;
    });
  };

  const handleExportCsv = () => {
    const csv = buildDepartmentCsv(activeDept, activeSheet, rubric);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const filename = `BTVI_speaking_${sanitizeFilenamePart(activeDept.name)}_${todayISO()}.csv`;
    triggerFileDownload(blob, filename);
    showToast(`Exported ${filename}`);
  };

  const handleBackupJson = () => {
    const payload = {
      app: 'BTVI Speaking Rubric Desk',
      exportedAt: new Date().toISOString(),
      version: 1,
      rubric,
      departments,
      sheets,
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const filename = `BTVI_speaking_backup_all_${todayISO()}.json`;
    triggerFileDownload(blob, filename);
    showToast(`Backed up all ${departments.length} departments to JSON`);
  };

  const handleRestoreJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        if (Array.isArray(parsed.rubric) && parsed.rubric.length > 0) {
          setRubric(parsed.rubric as RubricCriterion[]);
        }
        if (Array.isArray(parsed.departments) && parsed.departments.length > 0) {
          setDepartments(parsed.departments as Department[]);
        }
        if (parsed.sheets && typeof parsed.sheets === 'object') {
          const restoredSheets = parsed.sheets as Record<string, DeptSheetMap>;
          setSheets(restoredSheets);
          for (const [deptId, deptSheet] of Object.entries(restoredSheets)) {
            saveSheetForDept(deptId, deptSheet);
          }
        }
        showToast('Backup restored successfully');
      } catch {
        showToast('Could not restore backup — please choose a valid BTVI JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDeptScores = () => {
    const empty: DeptSheetMap = {};
    setSheets((prev) => ({ ...prev, [activeDept.id]: empty }));
    removeSheetForDept(activeDept.id);
    const resetScores: Record<string, number> = {};
    for (const c of rubric) resetScores[c.id] = 0;
    setDraftScores(resetScores);
    setDraftNotes('');
    setIsDirty(false);
    showToast(`Cleared all saved scores for ${activeDept.name}`, 'neutral');
  };

  const handleCreateDept = (name: string, students: Student[]) => {
    const base = slugify(name);
    let id = base;
    let i = 2;
    while (departments.some((d) => d.id === id)) {
      id = `${base}-${i}`;
      i += 1;
    }
    const newDept: Department = { id, name, students };
    setDepartments((prev) => [...prev, newDept]);
    setSheets((prev) => ({ ...prev, [id]: {} }));
    saveSheetForDept(id, {});
    setActiveDeptId(id);
    setActiveStudentId(students[0]?.id || '');
    showToast(`Added department "${name}" (${students.length} students)`);
  };

  const handleAddStudent = (studentId: string, name: string) => {
    let uniqueId = studentId;
    let counter = 2;
    while (activeDept.students.some((s) => s.id === uniqueId)) {
      uniqueId = `${studentId}-${counter}`;
      counter += 1;
    }
    const nextNo = activeDept.students.length + 1;
    const newStudent: Student = { no: nextNo, id: uniqueId, name };
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === activeDept.id ? { ...d, students: [...d.students, newStudent] } : d
      )
    );
    setActiveStudentId(uniqueId);
    showToast(`Added ${name} to ${activeDept.name}`);
  };

  const handleJumpToStudent = (studentId: string) => {
    setActiveStudentId(studentId);
    const el = document.getElementById('grading-desk');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownloadOfflineHtml = () => {
    const blob = new Blob([offlineHtmlContent], { type: 'text/html;charset=utf-8;' });
    triggerFileDownload(blob, 'BTVI_Speaking_Rubric_Desk.html');
    showToast('Downloaded standalone offline HTML app');
  };

  const handlePrevStudent = () => {
    if (activeStudentIndex > 0) {
      setActiveStudentId(activeDept.students[activeStudentIndex - 1].id);
    }
  };

  const handleNextStudent = () => {
    if (activeStudentIndex >= 0 && activeStudentIndex < activeDept.students.length - 1) {
      setActiveStudentId(activeDept.students[activeStudentIndex + 1].id);
    }
  };

  const studentKey = activeStudent ? `${activeDept.id}::${activeStudent.id}` : '';
  const activeClip = studentKey ? audioClips[studentKey] : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar — 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#grading-desk"
            className="text-base sm:text-lg font-bold tracking-tight text-[#102a43] whitespace-nowrap shrink-0"
          >
            BTVI Speaking Rubric Desk
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#grading-desk"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Grading Desk
            </a>
            <a
              href="#rubric-manager"
              onClick={() => setRubricOpen(true)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Rubric
            </a>
            <a
              href="#dept-sheet"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Dept Sheet
            </a>
            <a
              href="#data-actions"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Exports
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadOfflineHtml}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Offline HTML</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Intro context & Department selector ribbon */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div className="space-y-0.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Speaking Assessment Workspace
              </h1>
              <p className="text-sm text-slate-500">
                Bright Technical and Vocational Institute · Lecturer M. Mazhar · Local browser storage
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
              <span>{departments.length} departments</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>
                {totalGradedAll}/{totalEnrolledAll} graded overall
              </span>
            </div>
          </div>

          {/* Interactive Department Tabs + Add Dept */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            {departments.map((dept) => {
              const count = getGradedCount(dept, sheets[dept.id] || {});
              const isActive = dept.id === activeDept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => handleSelectDept(dept.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#102a43] text-white border-[#102a43] font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span>{dept.name}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-sky-200' : 'text-slate-500'
                    }`}
                  >
                    {count}/{dept.students.length}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAddDept(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-sky-700 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dept</span>
            </button>
          </div>
        </section>

        {/* Two-Zone Grading Desk */}
        <section
          id="grading-desk"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch scroll-mt-20"
        >
          {/* Left Zone: Student selector + Rubric Scoring Matrix */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col gap-5">
            {/* Student switcher */}
            <div className="flex flex-col gap-3 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="student-select"
                  className="text-xs font-medium text-slate-500"
                >
                  Active Student · {activeDept.name} ({activeDeptGradedCount}/{activeDept.students.length} graded)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevStudent}
                    disabled={activeStudentIndex <= 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStudent}
                    disabled={
                      activeStudentIndex < 0 ||
                      activeStudentIndex >= activeDept.students.length - 1
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {activeDept.students.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 border border-dashed border-slate-200 px-4 py-4">
                  <p className="text-sm text-slate-600">
                    No students in {activeDept.name} yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddStudent(true)}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#102a43] rounded-lg hover:bg-[#1a3b5c] cursor-pointer"
                  >
                    Add Student
                  </button>
                </div>
              ) : (
                <>
                  <select
                    id="student-select"
                    value={activeStudent?.id || ''}
                    onChange={(e) => setActiveStudentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-sky-600"
                  >
                    {activeDept.students.map((s) => {
                      const isGraded = Boolean(activeSheet[s.id]?.graded);
                      return (
                        <option key={s.id} value={s.id}>
                          {isGraded ? '✓ ' : '   '}
                          {s.no}. {s.name} ({s.id})
                        </option>
                      );
                    })}
                  </select>

                  {activeStudent && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="font-mono tabular-nums">
                        No. {activeStudent.no}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        ID {activeStudent.id}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      {existingRecord?.graded ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            Graded
                            {existingRecord.savedAt
                              ? ` (${formatShortDateTime(existingRecord.savedAt)})`
                              : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-500">Not graded yet</span>
                      )}
                      {isDirty && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="font-medium text-amber-700">Unsaved changes</span>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Rubric Scoring Matrix */}
            {activeStudent && (
              <>
                <div className="space-y-3 flex-1">
                  {rubric.map((criterion) => {
                    const max = Math.max(1, Number(criterion.maxScore) || 1);
                    const currentVal = draftScores[criterion.id] ?? 0;
                    const normalizedShare =
                      totalWeight > 0
                        ? ((currentVal / max) * criterion.weight) / totalWeight * 100
                        : 0;
                    const showQuickButtons = max <= 10 && Number.isInteger(max);

                    return (
                      <div
                        key={criterion.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/40 px-4 py-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {criterion.name}
                              </span>
                              <span className="text-xs font-mono tabular-nums text-slate-500">
                                Weight {criterion.weight}%
                              </span>
                            </div>
                            {criterion.guide && (
                              <p className="text-xs text-slate-500 mt-0.5">
                                {criterion.guide}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              type="number"
                              min={0}
                              max={max}
                              step="0.5"
                              value={currentVal}
                              onChange={(e) =>
                                handleScoreChange(
                                  criterion.id,
                                  parseFloat(e.target.value),
                                  max
                                )
                              }
                              aria-label={`Score for ${criterion.name}`}
                              className="w-20 px-2.5 py-1.5 text-sm font-mono font-semibold text-right tabular-nums bg-white border border-slate-200 rounded-md focus:border-sky-600"
                            />
                            <span className="text-xs font-mono tabular-nums text-slate-500 w-10">
                              / {max}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {showQuickButtons ? (
                            <div
                              className="flex flex-wrap items-center gap-1"
                              role="group"
                              aria-label={`Quick score buttons for ${criterion.name}`}
                            >
                              {Array.from({ length: max + 1 }, (_, n) => {
                                const selected = Math.abs(currentVal - n) < 0.001;
                                return (
                                  <button
                                    key={n}
                                    type="button"
                                    onClick={() => handleScoreChange(criterion.id, n, max)}
                                    className={`min-w-[34px] h-8 px-2 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-[#102a43] text-white border-[#102a43] font-semibold'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:bg-sky-50'
                                    }`}
                                  >
                                    {n}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <input
                              type="range"
                              min={0}
                              max={max}
                              step="0.5"
                              value={currentVal}
                              onChange={(e) =>
                                handleScoreChange(
                                  criterion.id,
                                  parseFloat(e.target.value),
                                  max
                                )
                              }
                              aria-label={`Slider for ${criterion.name}`}
                              className="flex-1 max-w-xs accent-[#102a43]"
                            />
                          )}
                          <span className="text-xs font-mono tabular-nums text-slate-500 ml-auto">
                            +{normalizedShare.toFixed(1)}% weighted
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Live Total & Save Actions */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-baseline gap-5">
                    <div>
                      <div className="text-xs text-slate-500">Weighted Total</div>
                      <div className="text-3xl font-mono font-bold tabular-nums text-[#102a43]">
                        {draftWeightedPct.toFixed(1)}%
                      </div>
                    </div>
                    <div className="pl-4 border-l border-slate-200">
                      <div className="text-xs text-slate-500">Final Speaking</div>
                      <div className="text-xl font-mono font-semibold tabular-nums text-slate-700">
                        {draftOutOf15.toFixed(1)}
                        <span className="text-xs font-normal text-slate-500"> / 15</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => persistStudentRecord(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Score</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => persistStudentRecord(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#102a43] hover:bg-[#1a3b5c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Save Score & Next Student</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Zone: MediaRecorder Audio + Notes/Transcript */}
          <div className="lg:col-span-5 xl:col-span-4">
            <AudioRecorderPanel
              deptName={activeDept.name}
              studentName={activeStudent?.name || 'Student'}
              studentKey={studentKey}
              clip={activeClip}
              onSaveClip={handleSaveClip}
              onClearClip={handleClearClip}
              notes={draftNotes}
              onNotesChange={handleNotesChange}
            />
          </div>
        </section>

        {/* Collapsible Rubric Manager */}
        <RubricManager
          rubric={rubric}
          onChange={setRubric}
          isOpen={rubricOpen}
          onToggle={() => setRubricOpen((prev) => !prev)}
        />

        {/* Department Sheet Table */}
        <DeptSheetTable
          dept={activeDept}
          sheet={activeSheet}
          rubric={rubric}
          activeStudentId={activeStudent?.id || ''}
          onSelectStudent={handleJumpToStudent}
          onOpenAddStudent={() => setShowAddStudent(true)}
        />

        {/* Export, Backup & Reset Bar */}
        <section
          id="data-actions"
          className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Data Export & Backups
            </h2>
            <p className="text-xs text-slate-500">
              All scores are stored locally per department in this browser. Export CSV for Excel or back up all departments as JSON.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Dept CSV</span>
            </button>

            <button
              type="button"
              onClick={handleBackupJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileJson className="w-4 h-4" />
              <span>Backup All (JSON)</span>
            </button>

            <input
              ref={restoreInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleRestoreJson(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Restore JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              disabled={activeDeptGradedCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Dept Scores</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-6">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>BTVI Speaking Rubric Desk · Bright Technical and Vocational Institute</span>
          <span>Zero-cost offline browser app · No backend or external APIs</span>
        </div>
      </footer>

      {/* Toast confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium border ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : toast.tone === 'neutral'
                ? 'bg-slate-800 text-white border-slate-900'
                : 'bg-[#102a43] text-white border-[#0b1f33]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Modals */}
      {showAddDept && (
        <AddDeptModal
          onClose={() => setShowAddDept(false)}
          onCreate={handleCreateDept}
        />
      )}

      {showAddStudent && (
        <AddStudentModal
          deptName={activeDept.name}
          nextNo={activeDept.students.length + 1}
          onClose={() => setShowAddStudent(false)}
          onAdd={handleAddStudent}
        />
      )}

      {showResetConfirm && (
        <ConfirmResetModal
          deptName={activeDept.name}
          gradedCount={activeDeptGradedCount}
          onClose={() => setShowResetConfirm(false)}
          onConfirm={handleResetDeptScores}
        />
      )}
    </div>
  );
}
