import {sha256sum} from './nodeCrypto.js';
import {versions} from './versions.js';
import {ipcRenderer} from 'electron';

function send(channel: string, message: string) {
  return ipcRenderer.invoke(channel, message);
}

type PreviewSource = {
  id: string;
  name: string;
  thumbnailDataUrl: string;
};

async function getWindowSources(
  approvedApps: string[],
  size = {width: 240, height: 140},
): Promise<PreviewSource[]> {
  // SAFETY: renderer cannot access desktopCapturer directly; IPC only.
  return ipcRenderer.invoke('get-window-sources', {approvedApps, size});
}

export {sha256sum, versions, send, getWindowSources};
