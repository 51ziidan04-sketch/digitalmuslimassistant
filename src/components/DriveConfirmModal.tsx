import React from 'react';
import { FolderSync, ShieldCheck, X } from 'lucide-react';

interface DriveConfirmModalProps {
  isOpen: boolean;
  existingFileFound: boolean;
  habitsCount: number;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DriveConfirmModal: React.FC<DriveConfirmModalProps> = ({
  isOpen,
  existingFileFound,
  habitsCount,
  busy,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081421]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0D2034] border border-[#0B3B66]/15 dark:border-[#38BDF8]/25 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0B3B66]/10 dark:border-white/10 flex items-center justify-between bg-[#F5FAFD] dark:bg-[#0B1B2C]">
          <div className="flex items-center gap-2.5">
            <FolderSync className="w-5 h-5 text-[#0891B2] dark:text-[#38BDF8]" />
            <h2
              id="drive-confirm-title"
              className="text-sm font-semibold text-[#0B3B66] dark:text-white"
            >
              {existingFileFound
                ? 'Update Google Drive Habit File?'
                : 'Save Habits to Google Drive?'}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Cancel Google Drive sync confirmation"
            className="p-1.5 rounded-lg text-[#0F2537]/60 dark:text-[#F0F9FF]/60 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-[#0F2537]/85 dark:text-[#F0F9FF]/85 leading-relaxed">
            {existingFileFound ? (
              <>
                Allow this app to update{' '}
                <strong className="font-mono text-xs text-[#0B3B66] dark:text-[#38BDF8]">
                  HabitTracker/habits-data.json
                </strong>{' '}
                in your Google Drive with your{' '}
                <span className="font-mono tabular-nums font-semibold">{habitsCount}</span>{' '}
                habits and automatically save whenever you check off or edit a habit?
              </>
            ) : (
              <>
                Allow this app to create{' '}
                <strong className="font-mono text-xs text-[#0B3B66] dark:text-[#38BDF8]">
                  HabitTracker/habits-data.json
                </strong>{' '}
                in your Google Drive and automatically save your{' '}
                <span className="font-mono tabular-nums font-semibold">{habitsCount}</span>{' '}
                habits and daily check-ins whenever they change?
              </>
            )}
          </p>

          <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-3.5 flex items-start gap-2.5 text-xs text-[#0F2537]/75 dark:text-[#F0F9FF]/75">
            <ShieldCheck className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0 mt-0.5" />
            <span>
              Only the <span className="font-mono">HabitTracker/habits-data.json</span> file in
              your Google Drive will be updated. You can cancel to keep data local for now.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-xs font-medium text-[#0F2537] dark:text-white hover:bg-[#0B3B66]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-55 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {busy
                ? 'Saving...'
                : existingFileFound
                  ? 'Confirm & Enable Auto-Save'
                  : 'Create & Save to Drive'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
