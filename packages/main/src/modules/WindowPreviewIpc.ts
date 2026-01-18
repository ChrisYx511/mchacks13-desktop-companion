import type {AppModule} from '../AppModule.js';
import type {ModuleContext} from '../ModuleContext.js';
import {desktopCapturer, ipcMain, systemPreferences} from 'electron';

type PreviewSource = {
  id: string;
  name: string;
  thumbnailDataUrl: string;
};

export class WindowPreviewIpc implements AppModule {
  enable({app}: ModuleContext): void {
    app.on('ready', () => {
      ipcMain.handle(
        'get-window-sources',
        async (
          _event,
          {
            approvedApps,
            size,
          }: {approvedApps: string[]; size: {width: number; height: number}},
        ): Promise<PreviewSource[]> => {
          try {
            const sources = await desktopCapturer.getSources({
              types: ['window'],
              thumbnailSize: size,
              fetchWindowIcons: false,
            });

          const allowlist = approvedApps.map((appName) => appName.toLowerCase());
          const formattedSources = sources.map((source) => ({
            id: source.id,
            name: source.name,
            thumbnailDataUrl: source.thumbnail.toDataURL(),
          }));

          const filtered = formattedSources.filter((source) =>
            allowlist.some((appName) => source.name.toLowerCase().includes(appName)),
          );

          if (process.env.NODE_ENV === 'development') {
            console.info('[SpyPreview] available window sources:', sources.map((s) => s.name));
            console.info('[SpyPreview] allowlist:', allowlist);
            console.info('[SpyPreview] filtered window sources:', filtered.map((s) => s.name));
          }

          return filtered.length > 0 ? filtered : formattedSources;
          } catch (error) {
            const status =
              process.platform === 'darwin'
                ? systemPreferences.getMediaAccessStatus('screen')
                : 'unknown';
            console.error(
              `[SpyPreview] Failed to get window sources (screen access: ${status}).`,
              error,
            );
            return [];
          }
        },
      );
    });
  }
}

export function windowPreviewIpc(...args: ConstructorParameters<typeof WindowPreviewIpc>) {
  return new WindowPreviewIpc(...args);
}
