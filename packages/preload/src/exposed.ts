import * as exports from './index.js';
import {contextBridge} from 'electron';

const isExport = (key: string): key is keyof typeof exports => Object.hasOwn(exports, key);
const encodeKey = (value: string) =>
  typeof btoa === 'function' ? btoa(value) : Buffer.from(value, 'utf-8').toString('base64');

for (const exportsKey in exports) {
  if (isExport(exportsKey)) {
    contextBridge.exposeInMainWorld(encodeKey(exportsKey), exports[exportsKey]);
  }
}

// Provide a stable namespace for renderer access (safer than btoa lookups).
contextBridge.exposeInMainWorld('electronAPI', {
  getWindowSources: exports.getWindowSources,
});

// Re-export for tests
export * from './index.js';
