import type { IpcMain } from 'electron';
import { app } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

// Lightweight settings persistence using userData JSON file.
// (Avoids requiring electron-store at compile time; can swap later.)

const SETTINGS_FILE = 'settings.json';

function settingsPath(): string {
  return path.join(app.getPath('userData'), SETTINGS_FILE);
}

function readSettings(): unknown | null {
  try {
    const p = settingsPath();
    if (!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[settings] read failed:', err);
    return null;
  }
}

function writeSettings(value: unknown): boolean {
  try {
    const p = settingsPath();
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(value, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('[settings] write failed:', err);
    return false;
  }
}

export function registerSettingsHandlers(ipc: IpcMain): void {
  ipc.handle('settings:get', () => readSettings());
  ipc.handle('settings:save', (_evt, value: unknown) => writeSettings(value));
}
