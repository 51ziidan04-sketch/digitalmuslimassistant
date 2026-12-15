import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpen,
  CalendarCheck2,
  Clock,
  LayoutDashboard,
  Layers,
  LogIn,
  Menu,
  Moon,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AccountModal } from './components/AccountModal';
import { AiAdvisorView } from './components/AiAdvisorView';
import { DalilView } from './components/DalilView';
import { DashboardView } from './components/DashboardView';
import { DetoxView } from './components/DetoxView';
import { DriveConfirmModal } from './components/DriveConfirmModal';
import { GeometricMark } from './components/GeometricMark';
import { HabitJournalView } from './components/HabitJournalView';
import { PlannerView } from './components/PlannerView';
import { ScreenTimeView } from './components/ScreenTimeView';
import { SvgStudioView } from './components/SvgStudioView';
import {
  auth,
  clearDriveAccessToken,
  getDriveAccessToken,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import {
  initializeAndLoadCloudAccount,
  syncCreateActivity,
  syncCreateChallenge,
  syncCreateReflection,
  syncCreateScreenEntry,
  syncDeleteChallenge,
  syncDeleteReflection,
  syncDeleteScreenEntry,
  syncUpdateChallengeDates,
  syncUpsertChallengeDates,
  syncUserPreferences,
} from './services/firestoreSync';
import {
  DriveAuthError,
  DriveFileLocation,
  DriveSyncStatus,
  inspectDriveHabitsFile,
  saveHabitsToDrive,
} from './services/googleDriveSync';
import {
  ActivityItem,
  DetoxChallenge,
  IslamicReminder,
  NavTab,
  PlannerCategory,
  ReflectionEntry,
  ScreenTimeEntry,
  UserState,
} from './types';
import { getDateKey, loadUserState, saveUserState } from './utils/storage';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'screentime', label: 'Screen Time', icon: Clock },
  { id: 'habitjournal', label: 'Habit & Journal', icon: NotebookPen },
  { id: 'detox', label: 'Digital Detox', icon: ShieldCheck },
  { id: 'planner', label: 'Muslim Planner', icon: CalendarCheck2 },
  { id: 'dalil', label: 'Dalil', icon: BookOpen },
  { id: 'advisor', label: 'AI Ethics Guide', icon: Sparkles },
  { id: 'studio', label: 'Layer Studio', icon: Layers },
];

export default function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [studioDraft, setStudioDraft] = useState<{
    headline?: string;
    subtitle?: string;
    reference?: string;
  }>({});

  // Firebase Auth & Account Modal state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [accountMeta, setAccountMeta] = useState<{ email: string; photoURL: string }>({
    email: '',
    photoURL: '',
  });
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Google Drive Habit Sync state & in-memory refs
  const [driveStatus, setDriveStatus] = useState<DriveSyncStatus>('disconnected');
  const [driveLastSavedAt, setDriveLastSavedAt] = useState<string | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveConfirmModal, setDriveConfirmModal] = useState<{
    existingFileFound: boolean;
    habitsCount: number;
  } | null>(null);

  const latestChallengesRef = useRef<DetoxChallenge[]>(state.challenges);
  latestChallengesRef.current = state.challenges;
  const firebaseUserRef = useRef<User | null>(firebaseUser);
  firebaseUserRef.current = firebaseUser;

  const driveLocationRef = useRef<DriveFileLocation | null>(null);
  const driveWriteConfirmedRef = useRef<boolean>(false);
  const driveSaveTimerRef = useRef<number | null>(null);
  const driveWriteChainRef = useRef<Promise<void>>(Promise.resolve());

  if (fatalError) {
    throw fatalError;
  }

  const handleAsyncFirestoreError = (err: unknown) => {
    if (err instanceof Error) {
      setFatalError(err);
    } else {
      setFatalError(new Error(String(err)));
    }
  };

  const formatSavedTime = (iso?: string): string => {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const performDriveSave = async (habitsToSave: DetoxChallenge[]): Promise<void> => {
    const token = getDriveAccessToken();
    if (!token) {
      driveWriteConfirmedRef.current = false;
      setDriveStatus(firebaseUserRef.current ? 'needs_reconnect' : 'disconnected');
      return;
    }

    setDriveStatus('saving');
    setDriveError(null);
    try {
      const result = await saveHabitsToDrive(token, habitsToSave, driveLocationRef.current);
      driveLocationRef.current = { folderId: result.folderId, fileId: result.fileId };
      setDriveLastSavedAt(formatSavedTime(result.savedAt));
      setDriveStatus('saved');
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearDriveAccessToken();
        driveWriteConfirmedRef.current = false;
        setDriveStatus('needs_reconnect');
        setDriveError(err.message);
      } else {
        setDriveStatus('error');
        setDriveError(
          err instanceof Error ? err.message : 'Unable to save habits to Google Drive.'
        );
      }
    }
  };

  const enqueueDriveSave = () => {
    driveWriteChainRef.current = driveWriteChainRef.current
      .catch(() => undefined)
      .then(() => performDriveSave(latestChallengesRef.current));
    return driveWriteChainRef.current;
  };

  const scheduleDriveSave = (nextChallenges: DetoxChallenge[]) => {
    latestChallengesRef.current = nextChallenges;

    if (driveSaveTimerRef.current !== null) {
      window.clearTimeout(driveSaveTimerRef.current);
      driveSaveTimerRef.current = null;
    }

    const token = getDriveAccessToken();
    if (!token) {
      if (firebaseUserRef.current) {
        setDriveStatus((prev) => (prev === 'disconnected' ? 'needs_reconnect' : prev));
      }
      return;
    }

    if (!driveWriteConfirmedRef.current) {
      setDriveStatus('needs_confirm');
      return;
    }

    setDriveStatus('saving');
    driveSaveTimerRef.current = window.setTimeout(() => {
      driveSaveTimerRef.current = null;
      void enqueueDriveSave();
    }, 450);
  };

  const loadHabitsFromDriveWithToken = async (
    token: string,
    user: User | null,
    localChallengesSnapshot: DetoxChallenge[],
    promptConfirmIfNeeded: boolean
  ): Promise<void> => {
    setDriveBusy(true);
    setDriveStatus('loading');
    setDriveError(null);
    try {
      const inspected = await inspectDriveHabitsFile(token);
      driveLocationRef.current = { folderId: inspected.folderId, fileId: inspected.fileId };

      let activeHabits = localChallengesSnapshot;
      if (inspected.habits && inspected.habits.length > 0) {
        activeHabits = inspected.habits;
        latestChallengesRef.current = inspected.habits;
        setState((prev) => ({
          ...prev,
          challenges: inspected.habits!,
        }));

        if (user) {
          const prevMap = new Map(localChallengesSnapshot.map((c) => [c.id, c]));
          for (const habit of inspected.habits) {
            const existing = prevMap.get(habit.id);
            const sameDates =
              existing &&
              existing.completedDates.length === habit.completedDates.length &&
              existing.completedDates.every((d, idx) => d === habit.completedDates[idx]);
            if (!existing || !sameDates) {
              void syncUpsertChallengeDates(user.uid, habit, habit.completedDates).catch(
                handleAsyncFirestoreError
              );
            }
          }
        }
      }

      if (inspected.updatedAt) {
        setDriveLastSavedAt(formatSavedTime(inspected.updatedAt));
      }

      if (!inspected.fileId || (promptConfirmIfNeeded && !driveWriteConfirmedRef.current)) {
        setDriveStatus('needs_confirm');
        setDriveConfirmModal({
          existingFileFound: Boolean(inspected.fileId),
          habitsCount: activeHabits.length,
        });
      } else {
        setDriveStatus('saved');
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearDriveAccessToken();
        driveWriteConfirmedRef.current = false;
        setDriveStatus('needs_reconnect');
        setDriveError(err.message);
      } else {
        setDriveStatus('error');
        setDriveError(
          err instanceof Error ? err.message : 'Unable to load habits from Google Drive.'
        );
      }
    } finally {
      setDriveBusy(false);
    }
  };

  // Auth Readiness Gate via onAuthStateChanged
  useEffect(() => {
    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (cancelled) return;
      setAuthError(null);

      if (user) {
        if (!user.emailVerified) {
          setFirebaseUser(null);
          setAccountMeta({ email: '', photoURL: '' });
          setAuthError('Please sign in with a verified Google account email.');
          setDriveStatus('disconnected');
          setAuthReady(true);
          return;
        }
        setFirebaseUser(user);
        setAuthBusy(true);
        try {
          const guestSnapshot = loadUserState();
          const loaded = await initializeAndLoadCloudAccount(user, guestSnapshot);
          if (cancelled) return;
          setState(loaded.userState);
          latestChallengesRef.current = loaded.userState.challenges;
          setAccountMeta({
            email: loaded.email,
            photoURL: loaded.photoURL,
          });
          setAvatarFailed(false);

          const driveToken = getDriveAccessToken();
          if (driveToken) {
            await loadHabitsFromDriveWithToken(
              driveToken,
              user,
              loaded.userState.challenges,
              true
            );
          } else {
            driveWriteConfirmedRef.current = false;
            setDriveStatus('needs_reconnect');
          }
        } catch (err) {
          if (!cancelled) {
            handleAsyncFirestoreError(err);
          }
        } finally {
          if (!cancelled) {
            setAuthBusy(false);
            setAuthReady(true);
          }
        }
      } else {
        if (driveSaveTimerRef.current !== null) {
          window.clearTimeout(driveSaveTimerRef.current);
          driveSaveTimerRef.current = null;
        }
        clearDriveAccessToken();
        driveLocationRef.current = null;
        driveWriteConfirmedRef.current = false;
        setDriveConfirmModal(null);
        setDriveStatus('disconnected');
        setDriveLastSavedAt(null);
        setDriveError(null);

        setFirebaseUser(null);
        setAccountMeta({ email: '', photoURL: '' });
        setState(loadUserState());
        setAvatarFailed(false);
        setAuthReady(true);
      }
    });

    return () => {
      cancelled = true;
      if (driveSaveTimerRef.current !== null) {
        window.clearTimeout(driveSaveTimerRef.current);
      }
      unsubscribe();
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Persist guest state to localStorage only when signed out
  useEffect(() => {
    if (authReady && !firebaseUser) {
      saveUserState(state);
    }
  }, [state, authReady, firebaseUser]);

  const handleSignInGoogle = async () => {
    const wasAlreadySignedIn = Boolean(auth.currentUser && firebaseUserRef.current);
    setAuthBusy(true);
    setDriveBusy(true);
    setAuthError(null);
    setDriveError(null);
    try {
      const { credential, accessToken } = await signInWithGoogle();
      setAccountModalOpen(false);
      if (wasAlreadySignedIn && accessToken) {
        await loadHabitsFromDriveWithToken(
          accessToken,
          credential.user,
          latestChallengesRef.current,
          true
        );
      } else if (!accessToken && wasAlreadySignedIn) {
        setDriveStatus('needs_reconnect');
        setDriveError('Google Drive permission was not granted. Please try connecting again.');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setAuthBusy(false);
      setDriveBusy(false);
    }
  };

  const handleConnectDrive = async () => {
    await handleSignInGoogle();
  };

  const handleConfirmDriveSync = async () => {
    driveWriteConfirmedRef.current = true;
    setDriveConfirmModal(null);
    setDriveBusy(true);
    try {
      await enqueueDriveSave();
    } finally {
      setDriveBusy(false);
    }
  };

  const handleManualSaveToDrive = () => {
    const token = getDriveAccessToken();
    if (!token) {
      void handleConnectDrive();
      return;
    }
    if (!driveWriteConfirmedRef.current) {
      setDriveConfirmModal({
        existingFileFound: Boolean(driveLocationRef.current?.fileId),
        habitsCount: latestChallengesRef.current.length,
      });
      return;
    }
    void enqueueDriveSave();
  };

  const handleReloadFromDrive = () => {
    const token = getDriveAccessToken();
    if (!token) {
      void handleConnectDrive();
      return;
    }
    void loadHabitsFromDriveWithToken(
      token,
      firebaseUserRef.current,
      latestChallengesRef.current,
      false
    );
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOutUser();
      setAccountModalOpen(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateDisplayName = async (newName: string) => {
    const trimmed = newName.trim().slice(0, 80);
    if (!trimmed) return;
    setState((prev) => ({ ...prev, profileName: trimmed }));
    if (firebaseUser) {
      await syncUserPreferences(firebaseUser.uid, { displayName: trimmed }).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const handleToggleDarkMode = () => {
    const nextDark = !state.darkMode;
    setState((prev) => ({ ...prev, darkMode: nextDark }));
    if (firebaseUser) {
      void syncUserPreferences(firebaseUser.uid, { darkMode: nextDark }).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const createActivityItem = (
    title: string,
    category: ActivityItem['category']
  ): ActivityItem => ({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    category,
    timestamp: new Date().toISOString(),
  });

  const handleLogActivity = (title: string, category: ActivityItem['category']) => {
    const item = createActivityItem(title, category);
    setState((prev) => ({
      ...prev,
      activities: [item, ...prev.activities].slice(0, 20),
    }));
    if (firebaseUser) {
      void syncCreateActivity(firebaseUser.uid, item).catch(handleAsyncFirestoreError);
    }
  };

  const handleAddScreenEntry = (entry: Omit<ScreenTimeEntry, 'id' | 'createdAt'>) => {
    const created: ScreenTimeEntry = {
      ...entry,
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    const actItem = createActivityItem(
      `Logged ${entry.minutes}m in ${entry.category}`,
      'Screen Time'
    );
    setState((prev) => ({
      ...prev,
      screenEntries: [created, ...prev.screenEntries],
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    if (firebaseUser) {
      void syncCreateScreenEntry(firebaseUser.uid, created).catch(handleAsyncFirestoreError);
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleDeleteScreenEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      screenEntries: prev.screenEntries.filter((e) => e.id !== id),
    }));
    if (firebaseUser) {
      void syncDeleteScreenEntry(firebaseUser.uid, id).catch(handleAsyncFirestoreError);
    }
  };

  const handleUpdateGoal = (minutes: number) => {
    setState((prev) => ({ ...prev, dailyGoalMinutes: minutes }));
    if (firebaseUser) {
      void syncUserPreferences(firebaseUser.uid, { dailyGoalMinutes: minutes }).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const handleUpdateBreakInterval = (minutes: number) => {
    setState((prev) => ({ ...prev, breakIntervalMinutes: minutes }));
    if (firebaseUser) {
      void syncUserPreferences(firebaseUser.uid, { breakIntervalMinutes: minutes }).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const handleToggleChallenge = (challengeId: string) => {
    const today = getDateKey();
    const target = state.challenges.find((ch) => ch.id === challengeId);
    if (!target) return;

    const exists = target.completedDates.includes(today);
    const nowDone = !exists;
    const nextCompletedDates = exists
      ? target.completedDates.filter((d) => d !== today)
      : [...target.completedDates, today];

    const actItem = nowDone
      ? createActivityItem(`Completed: ${target.title}`, 'Detox')
      : null;

    const nextChallenges = state.challenges.map((ch) =>
      ch.id === challengeId ? { ...ch, completedDates: nextCompletedDates } : ch
    );

    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: actItem ? [actItem, ...prev.activities].slice(0, 20) : prev.activities,
    }));
    scheduleDriveSave(nextChallenges);

    if (firebaseUser) {
      void syncUpdateChallengeDates(
        firebaseUser.uid,
        challengeId,
        nextCompletedDates
      ).catch(handleAsyncFirestoreError);
      if (actItem) {
        void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
      }
    }
  };

  const handleAddCustomChallenge = (
    title: string,
    description: string,
    islamicValue: string,
    durationLabel: string
  ) => {
    const created: DetoxChallenge = {
      id: `ch-${Date.now()}`,
      title,
      description,
      islamicValue,
      durationLabel,
      completedDates: [],
      isCustom: true,
    };
    const actItem = createActivityItem(`Added custom habit: ${title}`, 'Detox');
    const nextChallenges = [...state.challenges, created];
    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    scheduleDriveSave(nextChallenges);
    if (firebaseUser) {
      void syncCreateChallenge(firebaseUser.uid, created).catch(handleAsyncFirestoreError);
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleDeleteChallenge = (challengeId: string) => {
    const nextChallenges = state.challenges.filter((c) => c.id !== challengeId);
    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
    }));
    scheduleDriveSave(nextChallenges);
    if (firebaseUser) {
      void syncDeleteChallenge(firebaseUser.uid, challengeId).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const handleToggleMonthlyHabitDate = (habitId: string, dateKey: string) => {
    const target = state.challenges.find((ch) => ch.id === habitId);
    if (!target) return;

    const exists = target.completedDates.includes(dateKey);
    const nowDone = !exists;
    const nextCompletedDates = (
      exists
        ? target.completedDates.filter((d) => d !== dateKey)
        : [...target.completedDates, dateKey]
    ).slice(-360);

    const actItem = nowDone
      ? createActivityItem(`Habit done: ${target.title} (${dateKey})`, 'Screen Time')
      : null;

    const nextChallenges = state.challenges.map((ch) =>
      ch.id === habitId ? { ...ch, completedDates: nextCompletedDates } : ch
    );

    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: actItem ? [actItem, ...prev.activities].slice(0, 20) : prev.activities,
    }));
    scheduleDriveSave(nextChallenges);

    if (firebaseUser) {
      void syncUpsertChallengeDates(
        firebaseUser.uid,
        target,
        nextCompletedDates
      ).catch(handleAsyncFirestoreError);
      if (actItem) {
        void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
      }
    }
  };

  const handleSyncScreenTimeToHabits = (dateKey: string, habitIdsToMark: string[]) => {
    if (habitIdsToMark.length === 0) return;

    const updatedTargets: { target: DetoxChallenge; nextDates: string[] }[] = [];
    for (const habitId of habitIdsToMark) {
      const target = state.challenges.find((ch) => ch.id === habitId);
      if (target && !target.completedDates.includes(dateKey)) {
        updatedTargets.push({
          target,
          nextDates: [...target.completedDates, dateKey].slice(-360),
        });
      }
    }
    if (updatedTargets.length === 0) return;

    const updateMap = new Map(updatedTargets.map((u) => [u.target.id, u.nextDates]));
    const actItem = createActivityItem(
      `Synced ${updatedTargets.length} habit(s) from Screen Time (${dateKey})`,
      'Screen Time'
    );

    const nextChallenges = state.challenges.map((ch) =>
      updateMap.has(ch.id) ? { ...ch, completedDates: updateMap.get(ch.id)! } : ch
    );

    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    scheduleDriveSave(nextChallenges);

    if (firebaseUser) {
      for (const { target, nextDates } of updatedTargets) {
        void syncUpsertChallengeDates(firebaseUser.uid, target, nextDates).catch(
          handleAsyncFirestoreError
        );
      }
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleAddCustomMonthlyHabit = (title: string, description: string) => {
    const created: DetoxChallenge = {
      id: `mh-custom-${Date.now()}`,
      title,
      description,
      islamicValue: 'Other',
      durationLabel: '30-Day Monthly',
      completedDates: [],
      isCustom: true,
    };
    const actItem = createActivityItem(`Added monthly habit: ${title}`, 'Screen Time');
    const nextChallenges = [...state.challenges, created];
    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    scheduleDriveSave(nextChallenges);
    if (firebaseUser) {
      void syncCreateChallenge(firebaseUser.uid, created).catch(handleAsyncFirestoreError);
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleTogglePlannerDate = (itemId: string, dateKey: string) => {
    const target = state.challenges.find((ch) => ch.id === itemId);
    if (!target) return;

    const exists = target.completedDates.includes(dateKey);
    const nowDone = !exists;
    const nextCompletedDates = (
      exists
        ? target.completedDates.filter((d) => d !== dateKey)
        : [...target.completedDates, dateKey]
    ).slice(-360);

    const actItem = nowDone
      ? createActivityItem(`Planner completed: ${target.title} (${dateKey})`, 'Detox')
      : null;

    const nextChallenges = state.challenges.map((ch) =>
      ch.id === itemId ? { ...ch, completedDates: nextCompletedDates } : ch
    );

    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: actItem ? [actItem, ...prev.activities].slice(0, 20) : prev.activities,
    }));
    scheduleDriveSave(nextChallenges);

    if (firebaseUser) {
      void syncUpsertChallengeDates(
        firebaseUser.uid,
        target,
        nextCompletedDates
      ).catch(handleAsyncFirestoreError);
      if (actItem) {
        void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
      }
    }
  };

  const handleAddPlannerItem = (
    title: string,
    description: string,
    category: PlannerCategory,
    timeWindow: string
  ) => {
    const cleanTitle = title.trim().slice(0, 100);
    if (!cleanTitle) return;
    const created: DetoxChallenge = {
      id: `pl-custom-${Date.now()}`,
      title: cleanTitle,
      description: description.trim().slice(0, 200),
      islamicValue: category,
      durationLabel: timeWindow.trim().slice(0, 40) || 'Flexible',
      completedDates: [],
      isCustom: true,
    };
    const actItem = createActivityItem(`Planned ${category}: ${cleanTitle}`, 'Detox');
    const nextChallenges = [...state.challenges, created];
    setState((prev) => ({
      ...prev,
      challenges: nextChallenges,
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    scheduleDriveSave(nextChallenges);
    if (firebaseUser) {
      void syncCreateChallenge(firebaseUser.uid, created).catch(handleAsyncFirestoreError);
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleSaveReflection = (entry: Omit<ReflectionEntry, 'id' | 'createdAt'>) => {
    const created: ReflectionEntry = {
      ...entry,
      id: `ref-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const actItem = createActivityItem(
      `Recorded ${entry.mood} Muhasabah reflection`,
      'Reflection'
    );
    setState((prev) => ({
      ...prev,
      reflections: [created, ...prev.reflections],
      activities: [actItem, ...prev.activities].slice(0, 20),
    }));
    if (firebaseUser) {
      void syncCreateReflection(firebaseUser.uid, created).catch(handleAsyncFirestoreError);
      void syncCreateActivity(firebaseUser.uid, actItem).catch(handleAsyncFirestoreError);
    }
  };

  const handleDeleteReflection = (reflectionId: string) => {
    setState((prev) => ({
      ...prev,
      reflections: prev.reflections.filter((r) => r.id !== reflectionId),
    }));
    if (firebaseUser) {
      void syncDeleteReflection(firebaseUser.uid, reflectionId).catch(
        handleAsyncFirestoreError
      );
    }
  };

  const handleSendReminderToStudio = (reminder: IslamicReminder) => {
    setStudioDraft({
      headline: reminder.theme,
      subtitle: reminder.text,
      reference: reminder.source,
    });
    setActiveTab('studio');
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Dashboard';
  const avatarUrl = firebaseUser ? accountMeta.photoURL : '';

  return (
    <div className="min-h-screen islamic-lattice-bg flex flex-col lg:flex-row text-[#0F2537] dark:text-[#F0F9FF] transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#0B3B66]/12 dark:border-white/10 bg-white/88 dark:bg-[#0B1B2C]/92 backdrop-blur-md z-30">
        <div className="px-6 py-5 border-b border-[#0B3B66]/10 dark:border-white/10">
          <span className="block text-sm font-bold tracking-tight text-[#0B3B66] dark:text-white leading-tight">
            Digital Muslim Assistant
          </span>
          <span className="block text-[11px] text-[#0891B2] dark:text-[#38BDF8] mt-0.5">
            Technology with Purpose
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                    : 'text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/8 dark:hover:bg-white/8'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#22D3EE] dark:text-white' : 'text-[#0891B2] dark:text-[#38BDF8]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#0B3B66]/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#0B3B66]/6 dark:hover:bg-white/8 transition-colors text-left cursor-pointer"
          >
            {avatarUrl && !avatarFailed ? (
              <img
                src={avatarUrl}
                alt={`${state.profileName} profile portrait`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-10 h-10 rounded-full object-cover border border-[#0891B2]/50 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#0B3B66] dark:bg-[#0284C7] text-[#22D3EE] dark:text-white flex items-center justify-center font-semibold text-sm shrink-0">
                {firebaseUser ? (
                  state.profileName.slice(0, 1).toUpperCase()
                ) : (
                  <UserIcon className="w-4 h-4" />
                )}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#0F2537] dark:text-white truncate">
                {firebaseUser ? state.profileName : 'Guest Mode'}
              </p>
              <p className="text-xs text-[#0891B2] dark:text-[#38BDF8] truncate">
                {firebaseUser
                  ? accountMeta.email || 'Cloud account'
                  : 'Sign in to sync'}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] bg-white dark:bg-[#0B1B2C] h-full p-5 flex flex-col justify-between z-10 border-r border-[#0B3B66]/15 dark:border-white/10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#0B3B66]/10 dark:border-white/10">
                <span className="text-sm font-bold text-[#0B3B66] dark:text-white truncate">
                  Digital Muslim Assistant
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-[#0F2537]/70 dark:text-white/70"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="mt-5 space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                        isActive
                          ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                          : 'text-[#0F2537]/80 dark:text-[#F0F9FF]/80'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setAccountModalOpen(true);
              }}
              className="w-full flex items-center gap-2.5 p-2.5 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-left cursor-pointer"
            >
              <UserIcon className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F2537] dark:text-white truncate">
                  {firebaseUser ? state.profileName : 'Sign In'}
                </p>
                <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60 truncate">
                  {firebaseUser ? 'Manage account' : 'Sync with Google'}
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 glass-surface border-b border-[#0B3B66]/12 dark:border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-[#0B3B66] dark:text-white cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-semibold text-[#0B3B66] dark:text-[#38BDF8] whitespace-nowrap hidden sm:inline">
                Digital Muslim Assistant
              </span>
              <span className="text-[#0F2537]/35 dark:text-white/30 hidden sm:inline">/</span>
              <span className="font-medium text-[#0F2537] dark:text-white truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleDarkMode}
              aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 text-[#0F2537] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              disabled={!authReady}
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 bg-white/85 dark:bg-[#0D2034] hover:bg-[#0B3B66]/6 dark:hover:bg-white/10 text-[#0B3B66] dark:text-[#38BDF8] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {firebaseUser ? (
                <>
                  {avatarUrl && !avatarFailed ? (
                    <img
                      src={avatarUrl}
                      alt={state.profileName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5" />
                  )}
                  <span className="max-w-[110px] truncate hidden sm:inline">
                    {state.profileName}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{authReady ? 'Sign In' : 'Loading...'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('screentime')}
              className="px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Log Screen Time
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {/* Medium-Large Logo Header Across All Tabs */}
          <div className="flex flex-col items-center justify-center text-center gap-2.5 pb-5 mb-6 border-b border-[#0B3B66]/10 dark:border-white/10">
            <GeometricMark className="w-20 h-20 sm:w-24 sm:h-24 text-[#0B3B66] dark:text-[#38BDF8] drop-shadow-sm shrink-0" />
            <div>
              <p className="text-base sm:text-lg font-bold tracking-tight text-[#0B3B66] dark:text-white">
                Digital Muslim Assistant
              </p>
              <p className="text-xs text-[#0891B2] dark:text-[#38BDF8]">
                Technology with Purpose · Digital Life with Islamic Values
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  state={state}
                  onNavigate={setActiveTab}
                  onSendReminderToStudio={handleSendReminderToStudio}
                />
              )}
              {activeTab === 'screentime' && (
                <ScreenTimeView
                  state={state}
                  onAddEntry={handleAddScreenEntry}
                  onDeleteEntry={handleDeleteScreenEntry}
                  onUpdateGoal={handleUpdateGoal}
                  onUpdateBreakInterval={handleUpdateBreakInterval}
                />
              )}
              {activeTab === 'habitjournal' && (
                <HabitJournalView
                  state={state}
                  onToggleMonthlyHabitDate={handleToggleMonthlyHabitDate}
                  onSyncScreenTimeToHabits={handleSyncScreenTimeToHabits}
                  onAddCustomMonthlyHabit={handleAddCustomMonthlyHabit}
                  onDeleteMonthlyHabit={handleDeleteChallenge}
                  onSaveJournalEntry={handleSaveReflection}
                  onDeleteJournalEntry={handleDeleteReflection}
                  driveStatus={driveStatus}
                  driveLastSavedAt={driveLastSavedAt}
                  driveError={driveError}
                  driveBusy={driveBusy || authBusy}
                  onConnectDrive={() => void handleConnectDrive()}
                  onSaveToDriveNow={handleManualSaveToDrive}
                  onReloadFromDrive={handleReloadFromDrive}
                />
              )}
              {activeTab === 'detox' && (
                <DetoxView
                  state={state}
                  onToggleChallenge={handleToggleChallenge}
                  onAddCustomChallenge={handleAddCustomChallenge}
                  onDeleteChallenge={handleDeleteChallenge}
                  onSaveReflection={handleSaveReflection}
                />
              )}
              {activeTab === 'planner' && (
                <PlannerView
                  state={state}
                  onTogglePlannerDate={handleTogglePlannerDate}
                  onAddPlannerItem={handleAddPlannerItem}
                  onDeletePlannerItem={handleDeleteChallenge}
                />
              )}
              {activeTab === 'dalil' && (
                <DalilView onSendToStudio={handleSendReminderToStudio} />
              )}
              {activeTab === 'advisor' && (
                <AiAdvisorView state={state} onLogActivity={handleLogActivity} />
              )}
              {activeTab === 'studio' && (
                <SvgStudioView
                  initialHeadline={studioDraft.headline}
                  initialSubtitle={studioDraft.subtitle}
                  initialReference={studioDraft.reference}
                  onLogActivity={handleLogActivity}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-5 border-t border-[#0B3B66]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
          <span>Digital Muslim Assistant · Technology with Purpose, Digital Life with Islamic Values.</span>
          <span>
            {driveStatus === 'saving'
              ? 'Saving habits to Google Drive...'
              : driveStatus === 'saved'
                ? `Saved to Drive${driveLastSavedAt ? ` (${driveLastSavedAt})` : ''}`
                : firebaseUser
                  ? 'Cloud synced to your account'
                  : 'Guest mode · Sign in to sync across devices'}
          </span>
        </footer>
      </div>

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => {
          setAuthError(null);
          setAccountModalOpen(false);
        }}
        authReady={authReady}
        user={firebaseUser}
        displayName={state.profileName}
        email={accountMeta.email}
        photoURL={accountMeta.photoURL}
        stats={{
          screenEntriesCount: state.screenEntries.length,
          challengesCount: state.challenges.length,
          reflectionsCount: state.reflections.length,
        }}
        driveStatus={driveStatus}
        driveLastSavedAt={driveLastSavedAt}
        authBusy={authBusy}
        authError={authError}
        onSignInGoogle={handleSignInGoogle}
        onConnectDrive={handleConnectDrive}
        onSignOut={handleSignOut}
        onUpdateDisplayName={handleUpdateDisplayName}
      />

      <DriveConfirmModal
        isOpen={Boolean(driveConfirmModal)}
        existingFileFound={Boolean(driveConfirmModal?.existingFileFound)}
        habitsCount={driveConfirmModal?.habitsCount ?? state.challenges.length}
        busy={driveBusy}
        onConfirm={() => void handleConfirmDriveSync()}
        onCancel={() => {
          setDriveConfirmModal(null);
          setDriveStatus('needs_confirm');
        }}
      />
    </div>
  );
}
