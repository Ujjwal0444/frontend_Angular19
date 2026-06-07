import type { Environment } from 'monaco-editor';

let workersConfigured = false;

/**
 * Registers Monaco web workers before `monaco-editor` is imported.
 * Uses the AMD `min/vs` bundle copied to `assets/monaco/vs` (see `angular.json`).
 */
export function ensureMonacoWorkers(documentRef: Document): void {
  if (workersConfigured) {
    return;
  }

  const win = documentRef.defaultView;
  if (!win) {
    return;
  }

  workersConfigured = true;

  const vsRoot = new URL('assets/monaco/vs/', documentRef.baseURI).href;

  const getWorkerUrl = (_workerId: string, label: string): string => {
    const base = vsRoot;
    switch (label) {
      case 'json':
        return `${base}language/json/jsonWorker.js`;
      case 'css':
      case 'scss':
      case 'less':
        return `${base}language/css/cssWorker.js`;
      case 'html':
      case 'handlebars':
      case 'razor':
        return `${base}language/html/htmlWorker.js`;
      case 'typescript':
      case 'javascript':
        return `${base}language/typescript/tsWorker.js`;
      default:
        return `${base}base/worker/workerMain.js`;
    }
  };

  const env: Environment = { getWorkerUrl };
  (win as Window & { MonacoEnvironment?: Environment }).MonacoEnvironment = env;
}
