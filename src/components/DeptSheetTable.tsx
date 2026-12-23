import React, { useMemo, useState } from 'react';
import { Check, Search, UserPlus } from 'lucide-react';
import type { Department } from '../data/rosters';
import type { DeptSheetMap, RubricCriterion } from '../types';
import { computeOutOf15, computeWeightedPct } from '../utils/rubric';

interface DeptSheetTableProps {
  dept: Department;
  sheet: DeptSheetMap;
  rubric: RubricCriterion[];
  activeStudentId: string;
  onSelectStudent: (studentId: string) => void;
  onOpenAddStudent: () => void;
}

type StatusFilter = 'all' | 'graded' | 'pending';

export const DeptSheetTable: React.FC<DeptSheetTableProps> = ({
  dept,
  sheet,
  rubric,
  activeStudentId,
  onSelectStudent,
  onOpenAddStudent,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const stats = useMemo(() => {
    const pcts: number[] = [];
    for (const s of dept.students) {
      const rec = sheet[s.id];
      if (rec && rec.graded) {
        pcts.push(computeWeightedPct(rec.scores, rubric));
      }
    }
    const graded = pcts.length;
    const total = dept.students.length;
    const avg = graded > 0 ? pcts.reduce((a, b) => a + b, 0) / graded : null;
    const high = graded > 0 ? Math.max(...pcts) : null;
    const low = graded > 0 ? Math.min(...pcts) : null;
    return { total, graded, pending: total - graded, avg, high, low };
  }, [dept.students, sheet, rubric]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dept.students.filter((s) => {
      const isGraded = Boolean(sheet[s.id]?.graded);
      if (filter === 'graded' && !isGraded) return false;
      if (filter === 'pending' && isGraded) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        String(s.no).includes(q)
      );
    });
  }, [dept.students, sheet, search, filter]);

  return (
    <section
      id="dept-sheet"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden"
    >
      {/* Header toolbar */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              {dept.name} — Speaking Sheet
            </h2>
            <span className="text-xs text-slate-300" aria-hidden="true">·</span>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {stats.graded}/{stats.total} graded
            </span>
            {stats.avg !== null && (
              <>
                <span className="text-xs text-slate-300" aria-hidden="true">·</span>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  Avg {stats.avg.toFixed(1)}%
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Click any student row to load them into the grading desk above.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or ID..."
              aria-label="Search students in department"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-sky-600"
            />
          </div>

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Filter by grading status"
          >
            {(['all', 'graded', 'pending'] as StatusFilter[]).map((key) => {
              const active = filter === key;
              const label =
                key === 'all'
                  ? `All (${stats.total})`
                  : key === 'graded'
                    ? `Graded (${stats.graded})`
                    : `Pending (${stats.pending})`;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenAddStudent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Scrollable table with sticky headers */}
      <div className="overflow-auto max-h-[540px]">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
            <tr className="text-xs font-semibold text-slate-700">
              <th className="py-3 px-3 w-12 text-center bg-slate-50">No.</th>
              <th className="py-3 px-3 w-28 bg-slate-50">Student ID</th>
              <th className="py-3 px-3 min-w-[200px] bg-slate-50">Student Name</th>
              {rubric.map((c) => (
                <th
                  key={c.id}
                  className="py-3 px-2.5 text-center bg-slate-50 min-w-[92px]"
                  title={c.guide || `${c.name}: max ${c.maxScore}, weight ${c.weight}%`}
                >
                  <div className="truncate max-w-[120px] mx-auto">{c.name}</div>
                  <div className="text-[11px] font-mono font-normal text-slate-500 tabular-nums">
                    /{c.maxScore} · {c.weight}%
                  </div>
                </th>
              ))}
              <th className="py-3 px-3 text-right bg-slate-50 w-24">
                <div>Weighted</div>
                <div className="text-[11px] font-mono font-normal text-slate-500">0–100%</div>
              </th>
              <th className="py-3 px-3 text-right bg-slate-50 w-20">
                <div>Exam</div>
                <div className="text-[11px] font-mono font-normal text-slate-500">/15</div>
              </th>
              <th className="py-3 px-3 bg-slate-50 min-w-[140px]">Notes</th>
              <th className="py-3 px-3 w-24 text-center bg-slate-50">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredStudents.length === 0 ? (
              <tr>
                <td
                  colSpan={rubric.length + 7}
                  className="py-10 px-4 text-center text-sm text-slate-500"
                >
                  No students match your current filter.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => {
                const rec = sheet[s.id];
                const isGraded = Boolean(rec && rec.graded);
                const isActive = s.id === activeStudentId;
                const pct = isGraded && rec ? computeWeightedPct(rec.scores, rubric) : null;
                const out15 = pct !== null ? computeOutOf15(pct) : null;
                const notesPreview = rec?.notes?.trim() || '';

                return (
                  <tr
                    key={s.id}
                    onClick={() => onSelectStudent(s.id)}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-sky-50/70 hover:bg-sky-50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                      {s.no}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {s.id}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      <span>{s.name}</span>
                      {isActive && (
                        <span className="ml-2 text-xs font-normal text-sky-700">
                          Editing
                        </span>
                      )}
                    </td>
                    {rubric.map((c) => {
                      const val = isGraded && rec ? rec.scores[c.id] : undefined;
                      return (
                        <td
                          key={c.id}
                          className="py-2.5 px-2.5 text-center font-mono text-xs tabular-nums text-slate-700"
                        >
                          {val !== undefined ? val : '—'}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {pct !== null ? `${pct.toFixed(1)}%` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-700">
                      {out15 !== null ? out15.toFixed(1) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-500 max-w-[200px] truncate" title={notesPreview}>
                      {notesPreview || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {isGraded ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          <span>Graded</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Pending</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-slate-600 font-mono tabular-nums">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Students: <strong className="text-slate-900">{stats.total}</strong></span>
          <span>Graded: <strong className="text-emerald-700">{stats.graded}</strong></span>
          <span>Remaining: <strong className="text-slate-900">{stats.pending}</strong></span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Avg: <strong className="text-slate-900">{stats.avg !== null ? `${stats.avg.toFixed(1)}%` : '—'}</strong></span>
          <span>High: <strong className="text-slate-900">{stats.high !== null ? `${stats.high.toFixed(1)}%` : '—'}</strong></span>
          <span>Low: <strong className="text-slate-900">{stats.low !== null ? `${stats.low.toFixed(1)}%` : '—'}</strong></span>
        </div>
      </div>
    </section>
  );
};
