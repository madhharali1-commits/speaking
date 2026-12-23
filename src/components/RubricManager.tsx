import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { RubricCriterion } from '../types';
import { DEFAULT_RUBRIC } from '../types';
import { getTotalWeight, slugify } from '../utils/rubric';

interface RubricManagerProps {
  rubric: RubricCriterion[];
  onChange: (next: RubricCriterion[]) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const RubricManager: React.FC<RubricManagerProps> = ({
  rubric,
  onChange,
  isOpen,
  onToggle,
}) => {
  const [newName, setNewName] = useState('');
  const [newMax, setNewMax] = useState('5');
  const [newWeight, setNewWeight] = useState('10');
  const [newGuide, setNewGuide] = useState('');

  const totalWeight = getTotalWeight(rubric);
  const weightIsExact = Math.abs(totalWeight - 100) < 0.01;

  const updateCriterion = (
    id: string,
    patch: Partial<RubricCriterion>
  ) => {
    const next = rubric.map((c) => {
      if (c.id !== id) return c;
      return { ...c, ...patch };
    });
    onChange(next);
  };

  const deleteCriterion = (id: string) => {
    if (rubric.length <= 1) return;
    onChange(rubric.filter((c) => c.id !== id));
  };

  const addCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const baseId = slugify(trimmed);
    let id = baseId;
    let counter = 2;
    while (rubric.some((c) => c.id === id)) {
      id = `${baseId}-${counter}`;
      counter += 1;
    }
    const maxScore = Math.max(1, Number(newMax) || 5);
    const weight = Math.max(1, Number(newWeight) || 10);
    onChange([
      ...rubric,
      {
        id,
        name: trimmed,
        maxScore,
        weight,
        guide: newGuide.trim(),
      },
    ]);
    setNewName('');
    setNewMax('5');
    setNewWeight('10');
    setNewGuide('');
  };

  const resetDefaults = () => {
    onChange(DEFAULT_RUBRIC.map((c) => ({ ...c })));
  };

  return (
    <section
      id="rubric-manager"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden"
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 whitespace-nowrap">
            Rubric Manager
          </h2>
          <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {rubric.length} criteria
          </span>
          <span className="text-xs text-slate-300" aria-hidden="true">·</span>
          <span
            className={`text-xs font-mono tabular-nums whitespace-nowrap ${
              weightIsExact ? 'text-emerald-700' : 'text-amber-700 font-medium'
            }`}
          >
            Total weight: {totalWeight}%{weightIsExact ? ' (Balanced)' : ' (Auto-normalized)'}
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
          <span>{isOpen ? 'Hide editor' : 'Edit criteria'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 px-5 py-5 space-y-5 bg-slate-50/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 max-w-2xl">
              Changes save automatically to local storage and recalculate all department weighted percentages immediately. Weights do not have to sum to 100%, as totals normalize proportionally.
            </p>
            <button
              type="button"
              onClick={resetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Rubric</span>
            </button>
          </div>

          <div className="overflow-x-auto bg-white rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-3">Criterion Name</th>
                  <th className="py-2.5 px-3 w-28">Max Score</th>
                  <th className="py-2.5 px-3 w-28">Weight (%)</th>
                  <th className="py-2.5 px-3">Descriptor / Guide</th>
                  <th className="py-2.5 px-3 w-16 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rubric.map((c) => (
                  <tr key={c.id} className="align-middle">
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={c.name}
                        onChange={(e) => updateCriterion(c.id, { name: e.target.value })}
                        aria-label={`Criterion name for ${c.name}`}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:border-sky-600"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        step={1}
                        value={c.maxScore}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          updateCriterion(c.id, { maxScore: val });
                        }}
                        aria-label={`Max score for ${c.name}`}
                        className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-md focus:border-sky-600"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        step={1}
                        value={c.weight}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          updateCriterion(c.id, { weight: val });
                        }}
                        aria-label={`Weight percentage for ${c.name}`}
                        className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-md focus:border-sky-600"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={c.guide || ''}
                        onChange={(e) => updateCriterion(c.id, { guide: e.target.value })}
                        placeholder="Optional scoring guide..."
                        aria-label={`Descriptor guide for ${c.name}`}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-700 bg-white border border-slate-200 rounded-md focus:border-sky-600"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteCriterion(c.id)}
                        disabled={rubric.length <= 1}
                        title={rubric.length <= 1 ? 'At least one criterion is required' : `Delete ${c.name}`}
                        className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 disabled:hover:text-slate-400 rounded-md hover:bg-red-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={addCriterion}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                New criterion name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Confidence & Delivery"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-sky-600"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Max score
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={newMax}
                onChange={(e) => setNewMax(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-sky-600"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Weight (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-sky-600"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Guide (optional)
              </label>
              <input
                type="text"
                value={newGuide}
                onChange={(e) => setNewGuide(e.target.value)}
                placeholder="Short cue"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-sky-600"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={!newName.trim()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
