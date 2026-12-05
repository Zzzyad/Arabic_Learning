import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { FORMES_ORDRE, getCardKey } from '@/lib/alphabetUtils';

const STORAGE_KEY = 'arabic-learning-progress-v1';
const EMPTY_SNAPSHOT = '{}';

const listeners = new Set();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function getSnapshot() {
  if (typeof window === 'undefined') return EMPTY_SNAPSHOT;
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerSnapshot() {
  return EMPTY_SNAPSHOT;
}

function parseStats(raw) {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function useProgress(alphabetData) {
  const rawSnapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const stats = useMemo(() => parseStats(rawSnapshot), [rawSnapshot]);

  const recordResult = useCallback((lettreId, forme, isSuccess) => {
    const key = getCardKey(lettreId, forme);
    const currentStats = parseStats(getSnapshot());
    const current = currentStats[key] || { ok: 0, fail: 0, streak: 0, lastResult: null };
    const updated = {
      ...currentStats,
      [key]: {
        ok: current.ok + (isSuccess ? 1 : 0),
        fail: current.fail + (isSuccess ? 0 : 1),
        streak: isSuccess ? current.streak + 1 : 0,
        lastResult: isSuccess ? 'ok' : 'fail',
        updatedAt: Date.now(),
      },
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors (private mode, quota, etc.)
    }
    emitChange();
  }, []);

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    emitChange();
  }, []);

  // Cartes considérées comme "points faibles" :
  // - dernier essai raté, OU taux de réussite < 65% avec au moins 1 erreur
  const weakCards = useMemo(() => {
    const result = [];
    for (const lettre of alphabetData) {
      for (const forme of FORMES_ORDRE) {
        const key = getCardKey(lettre.id, forme);
        const entry = stats[key];
        if (!entry) continue;
        const total = entry.ok + entry.fail;
        if (total === 0) continue;
        const rate = entry.ok / total;
        const isWeak =
          entry.lastResult === 'fail' || (entry.fail > 0 && rate < 0.65 && entry.streak < 2);
        if (isWeak) {
          result.push({
            lettre,
            forme,
            key,
            failCount: entry.fail,
            okCount: entry.ok,
            rate,
          });
        }
      }
    }
    return result.sort((a, b) => b.failCount - a.failCount || a.rate - b.rate);
  }, [alphabetData, stats]);

  // Statut synthétique par lettre pour la pastille discrète sur la grille
  const letterStatusMap = useMemo(() => {
    const map = {};
    for (const lettre of alphabetData) {
      let ok = 0;
      let fail = 0;
      let weakCount = 0;
      let practicedForms = 0;

      for (const forme of FORMES_ORDRE) {
        const entry = stats[getCardKey(lettre.id, forme)];
        if (entry && entry.ok + entry.fail > 0) {
          practicedForms += 1;
          ok += entry.ok;
          fail += entry.fail;
          const total = entry.ok + entry.fail;
          if (
            entry.lastResult === 'fail' ||
            (entry.fail > 0 && entry.ok / total < 0.65 && entry.streak < 2)
          ) {
            weakCount += 1;
          }
        }
      }

      let status = 'new'; // 'new' | 'weak' | 'learning' | 'mastered'
      if (weakCount > 0) {
        status = 'weak';
      } else if (practicedForms === 4 && ok >= 4 && fail === 0) {
        status = 'mastered';
      } else if (practicedForms >= 3 && ok / Math.max(1, ok + fail) >= 0.85) {
        status = 'mastered';
      } else if (ok + fail > 0) {
        status = 'learning';
      }

      map[lettre.id] = { status, ok, fail, weakCount, practicedForms };
    }
    return map;
  }, [alphabetData, stats]);

  const summary = useMemo(() => {
    let totalOk = 0;
    let totalFail = 0;
    let practicedCards = 0;

    Object.values(stats).forEach((entry) => {
      const total = (entry?.ok || 0) + (entry?.fail || 0);
      if (total > 0) {
        practicedCards += 1;
        totalOk += entry.ok || 0;
        totalFail += entry.fail || 0;
      }
    });

    const totalAttempts = totalOk + totalFail;
    const accuracy = totalAttempts > 0 ? Math.round((totalOk / totalAttempts) * 100) : null;

    return {
      totalOk,
      totalFail,
      totalAttempts,
      practicedCards,
      accuracy,
      weakCount: weakCards.length,
    };
  }, [stats, weakCards.length]);

  return {
    stats,
    weakCards,
    letterStatusMap,
    summary,
    recordResult,
    resetProgress,
  };
}
