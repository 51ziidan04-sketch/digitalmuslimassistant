import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Cloud,
  FolderSync,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { DriveSyncStatus } from '../services/googleDriveSync';
import { GeometricMark } from './GeometricMark';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  authReady: boolean;
  user: User | null;
  displayName: string;
  email: string;
  photoURL: string;
  stats: {
    screenEntriesCount: number;
    challengesCount: number;
    reflectionsCount: number;
  };
  driveStatus: DriveSyncStatus;
  driveLastSavedAt: string | null;
  authBusy: boolean;
  authError: string | null;
  onSignInGoogle: () => Promise<void>;
  onConnectDrive: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateDisplayName: (newName: string) => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  authReady,
  user,
  displayName,
  email,
  photoURL,
  stats,
  driveStatus,
  driveLastSavedAt,
  authBusy,
  authError,
  onSignInGoogle,
  onConnectDrive,
  onSignOut,
  onUpdateDisplayName,
}) => {
  const [nameInput, setNameInput] = useState(displayName);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setNameInput(displayName);
    setImgFailed(false);
    setNameSaved(false);
  }, [displayName, photoURL, isOpen]);

  if (!isOpen) return null;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed || trimmed === displayName) return;
    setNameSaving(true);
    setNameSaved(false);
    try {
      await onUpdateDisplayName(trimmed);
      setNameSaved(true);
    } finally {
      setNameSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081421]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#0D2034] border border-[#0B3B66]/15 dark:border-[#38BDF8]/25 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-[#0B3B66]/10 dark:border-white/10 flex items-center justify-between bg-[#F5FAFD] dark:bg-[#0B1B2C]">
          <div className="flex items-center gap-2.5">
            <GeometricMark className="w-6 h-6 text-[#0B3B66] dark:text-[#38BDF8]" />
            <h2
              id="account-modal-title"
              className="text-sm font-semibold text-[#0B3B66] dark:text-white"
            >
              {user ? 'Your Account' : 'Sign In to Sync'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 rounded-lg text-[#0F2537]/60 dark:text-[#F0F9FF]/60 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!user ? (
            <>
              <div className="space-y-2 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#0891B2]/12 dark:bg-[#38BDF8]/15 text-[#0891B2] dark:text-[#38BDF8] flex items-center justify-center mx-auto">
                  <Cloud className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-[#0F2537] dark:text-white">
                  Save Your Digital Wellness Progress
                </h3>
                <p className="text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70 leading-relaxed">
                  Sign in with your Google account to securely back up your screen time logs,
                  detox habits, and private Muhasabah journal across devices.
                </p>
              </div>

              <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-3.5 space-y-2 text-xs text-[#0F2537]/80 dark:text-[#F0F9FF]/80">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
                  <span>Private account storage tied strictly to your sign-in.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
                  <span>Your current guest habits and logs transfer on first login.</span>
                </div>
              </div>

              {authError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/8 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                  {authError}
                </div>
              )}

              <div className="space-y-2.5">
                <GoogleSignInButton
                  label="Sign in with Google"
                  busy={authBusy}
                  disabled={!authReady}
                  fullWidth
                  onClick={() => void onSignInGoogle()}
                />

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full px-4 py-2 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Continue in Guest Mode
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Profile Header */}
              <div className="flex items-center gap-3.5">
                {photoURL && !imgFailed ? (
                  <img
                    src={photoURL}
                    alt={`${displayName} profile avatar`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#0891B2]/50 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#0B3B66] dark:bg-[#0284C7] text-[#22D3EE] dark:text-white flex items-center justify-center font-semibold text-base shrink-0">
                    {displayName ? displayName.slice(0, 1).toUpperCase() : <UserIcon className="w-5 h-5" />}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#0F2537] dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 truncate">
                    {email || 'Verified Google Account'}
                  </p>
                  <p className="text-[11px] font-medium text-[#0891B2] dark:text-[#38BDF8] mt-0.5 flex items-center gap-1">
                    <Cloud className="w-3 h-3" />
                    Cloud sync active
                  </p>
                </div>
              </div>

              {/* Google Drive Habit Sync Status */}
              <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <FolderSync className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F2537] dark:text-white">
                      Google Drive · HabitTracker/habits-data.json
                    </p>
                    <p className="text-[11px] text-[#0F2537]/65 dark:text-[#F0F9FF]/65">
                      {driveStatus === 'saved'
                        ? `Saved to Drive${driveLastSavedAt ? ` at ${driveLastSavedAt}` : ''}`
                        : driveStatus === 'saving'
                          ? 'Saving...'
                          : driveStatus === 'loading'
                            ? 'Loading from Drive...'
                            : driveStatus === 'needs_confirm'
                              ? 'Connected · Confirm to enable auto-save'
                              : driveStatus === 'needs_reconnect'
                                ? 'Reconnect Google Drive to load and auto-save habits'
                                : driveStatus === 'error'
                                  ? 'Could not reach Google Drive'
                                  : 'Drive sync inactive'}
                    </p>
                  </div>
                </div>
                {(driveStatus === 'needs_reconnect' || driveStatus === 'error') && (
                  <GoogleSignInButton
                    label="Connect Google Drive"
                    busy={authBusy}
                    compact
                    onClick={() => void onConnectDrive()}
                  />
                )}
              </div>

              {/* Synced Summary */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-2.5">
                  <p className="text-base font-semibold font-mono tabular-nums text-[#0B3B66] dark:text-[#38BDF8]">
                    {stats.screenEntriesCount}
                  </p>
                  <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                    Screen Logs
                  </p>
                </div>
                <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-2.5">
                  <p className="text-base font-semibold font-mono tabular-nums text-[#0B3B66] dark:text-[#38BDF8]">
                    {stats.challengesCount}
                  </p>
                  <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                    Detox Habits
                  </p>
                </div>
                <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-2.5">
                  <p className="text-base font-semibold font-mono tabular-nums text-[#0B3B66] dark:text-[#38BDF8]">
                    {stats.reflectionsCount}
                  </p>
                  <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                    Reflections
                  </p>
                </div>
              </div>

              {/* Display Name Form */}
              <form onSubmit={(e) => void handleSaveName(e)} className="space-y-2">
                <label
                  htmlFor="account-display-name"
                  className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75"
                >
                  Display Name
                </label>
                <div className="flex gap-2">
                  <input
                    id="account-display-name"
                    type="text"
                    required
                    minLength={1}
                    maxLength={80}
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setNameSaved(false);
                    }}
                    className="flex-1 rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  />
                  <button
                    type="submit"
                    disabled={
                      nameSaving ||
                      !nameInput.trim() ||
                      nameInput.trim() === displayName
                    }
                    className="px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-45 text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    {nameSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
                {nameSaved && (
                  <p className="text-[11px] text-[#0891B2] dark:text-[#38BDF8]">
                    Display name updated.
                  </p>
                )}
              </form>

              {authError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/8 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                  {authError}
                </div>
              )}

              <div className="pt-3 border-t border-[#0B3B66]/10 dark:border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-700 dark:text-red-300 hover:bg-red-500/10 disabled:opacity-50 text-xs font-medium transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-xs font-medium text-[#0F2537] dark:text-white hover:bg-[#0B3B66]/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
