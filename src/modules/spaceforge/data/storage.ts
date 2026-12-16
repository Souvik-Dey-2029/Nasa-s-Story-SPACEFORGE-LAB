import type { ExperimentRecord } from '../../../../packages/spaceforge-core/src/index';

const STORAGE_KEY = 'spaceforge_experiments_v1';

export function loadExperiments(): ExperimentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

export function saveExperiment(record: ExperimentRecord): ExperimentRecord[] {
  const existing = loadExperiments();
  const updated = [record, ...existing.filter((e) => e.id !== record.id)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function deleteExperiment(id: string): ExperimentRecord[] {
  const existing = loadExperiments();
  const updated = existing.filter((e) => e.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function exportExperimentJson(record: ExperimentRecord): void {
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${record.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
