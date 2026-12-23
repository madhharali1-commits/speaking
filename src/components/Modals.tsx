import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Student } from '../data/rosters';
import { parseRosterPaste } from '../utils/rubric';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

interface AddDeptModalProps {
  onClose: () => void;
  onCreate: (name: string, students: Student[]) => void;
}

export const AddDeptModal: React.FC<AddDeptModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [rosterText, setRosterText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const students = rosterText.trim() ? parseRosterPaste(rosterText) : [];
    onCreate(trimmed, students);
    onClose();
  };

  return (
    <ModalShell title="Add New Department" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-dept-name" className="block text-xs font-medium text-slate-700 mb-1">
            Department Name
          </label>
          <input
            id="new-dept-name"
            type="text"
            autoFocus
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Computer Science"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-sky-600"
          />
        </div>
        <div>
          <label htmlFor="new-dept-roster" className="block text-xs font-medium text-slate-700 mb-1">
            Optional Student Roster (one per line)
          </label>
          <textarea
            id="new-dept-roster"
            value={rosterText}
            onChange={(e) => setRosterText(e.target.value)}
            rows={5}
            placeholder={'202510901, Example Student One\n202510902, Example Student Two\nOr simply paste names one per line'}
            className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:border-sky-600 resize-y"
          />
          <p className="mt-1 text-xs text-slate-500">
            Accepts tab-separated, comma-separated (ID, Name), or plain student names. You can also add students later.
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            Create Department
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface AddStudentModalProps {
  deptName: string;
  nextNo: number;
  onClose: () => void;
  onAdd: (studentId: string, name: string) => void;
}

export const AddStudentModal: React.FC<AddStudentModalProps> = ({
  deptName,
  nextNo,
  onClose,
  onAdd,
}) => {
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = studentName.trim();
    if (!n) return;
    const id = studentId.trim() || `EXT${String(nextNo).padStart(3, '0')}`;
    onAdd(id, n);
    onClose();
  };

  return (
    <ModalShell title={`Add Student to ${deptName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-stu-id" className="block text-xs font-medium text-slate-700 mb-1">
            Student ID
          </label>
          <input
            id="new-stu-id"
            type="text"
            autoFocus
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="e.g. 202510999"
            className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:border-sky-600"
          />
        </div>
        <div>
          <label htmlFor="new-stu-name" className="block text-xs font-medium text-slate-700 mb-1">
            Full Name
          </label>
          <input
            id="new-stu-name"
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Enter student full name"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-sky-600"
          />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!studentName.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            Add Student
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface ConfirmResetModalProps {
  deptName: string;
  gradedCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  deptName,
  gradedCount,
  onClose,
  onConfirm,
}) => {
  return (
    <ModalShell title={`Reset ${deptName} Scores?`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-slate-600 leading-relaxed">
          This will permanently clear all saved rubric scores and notes for{' '}
          <strong className="text-slate-900">{gradedCount}</strong> graded student
          {gradedCount === 1 ? '' : 's'} in <strong className="text-slate-900">{deptName}</strong>.
          Other departments and the student roster will not be affected. Consider exporting CSV or JSON backup first.
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
          >
            Reset Dept Scores
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
