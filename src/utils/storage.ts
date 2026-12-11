import { CompletedRunRecord, PlayerProgress } from '../types/game';

const SAVE_KEY = 'commit_quest_save_v1';
const RUNS_KEY = 'commit_quest_runs_v1';

export function saveGameProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restrictions cleanly
  }
}

export function loadGameProgress(): PlayerProgress | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (!parsed || typeof parsed.level !== 'number' || !parsed.zone) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearGameProgress(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}

export function saveCompletedRun(record: CompletedRunRecord): CompletedRunRecord[] {
  const existing = loadCompletedRuns();
  const next = [record, ...existing].slice(0, 8);
  try {
    localStorage.setItem(RUNS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadCompletedRuns(): CompletedRunRecord[] {
  try {
    const raw = localStorage.getItem(RUNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
