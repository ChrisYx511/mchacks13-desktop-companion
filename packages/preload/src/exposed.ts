import * as exports from './index.js';
import { contextBridge, ipcRenderer } from 'electron';


const isExport = (key: string): key is keyof typeof exports => Object.hasOwn(exports, key);

contextBridge.exposeInMainWorld('electron', {
  closeApp: () => ipcRenderer.send('close-app')
});

for (const exportsKey in exports) {
  if (isExport(exportsKey)) {
    contextBridge.exposeInMainWorld(btoa(exportsKey), exports[exportsKey]);
  }
}

// Re-export for tests
export * from './index.js';
