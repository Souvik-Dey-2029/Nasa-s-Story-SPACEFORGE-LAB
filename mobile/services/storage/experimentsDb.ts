import * as SQLite from 'expo-sqlite';
import type { RoverConfig, RoverSimulationResult } from '../../../packages/spaceforge-core/src/index';

export interface SavedExperiment {
  id: string;
  name: string;
  roverName: string;
  config: RoverConfig;
  result: RoverSimulationResult;
  createdAt: string;
  updatedAt: string;
}

const DB_NAME = 'spaceforge_mobile.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS experiments (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          rover_name TEXT NOT NULL,
          config_json TEXT NOT NULL,
          result_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function listExperiments(): Promise<SavedExperiment[]> {
  try {
    const db = await getDb();
    const rows = await db.getAllAsync<{
      id: string;
      name: string;
      rover_name: string;
      config_json: string;
      result_json: string;
      created_at: string;
      updated_at: string;
    }>('SELECT * FROM experiments ORDER BY updated_at DESC');

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      roverName: r.rover_name,
      config: JSON.parse(r.config_json) as RoverConfig,
      result: JSON.parse(r.result_json) as RoverSimulationResult,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  } catch {
    return [];
  }
}

export async function saveExperiment(exp: SavedExperiment): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO experiments (id, name, rover_name, config_json, result_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      exp.id,
      exp.name,
      exp.roverName,
      JSON.stringify(exp.config),
      JSON.stringify(exp.result),
      exp.createdAt,
      exp.updatedAt,
    ]
  );
}

export async function renameExperiment(id: string, newName: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync('UPDATE experiments SET name = ?, updated_at = ? WHERE id = ?', [
    newName,
    now,
    id,
  ]);
}

export async function deleteExperiment(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM experiments WHERE id = ?', [id]);
}

export async function clearAllExperiments(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM experiments');
}
