'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

function previewUrl(filePath) {
  if (!filePath) return '';
  const encoded = Buffer.from(filePath, 'utf8').toString('base64url');
  return `cwfile://local/${encoded}`;
}

contextBridge.exposeInMainWorld('zzbz', {
  isDesktop: true,
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node
  },
  loadLibrary: () => ipcRenderer.invoke('library:load'),
  saveLibrary: (payload) => ipcRenderer.invoke('library:save', payload),
  pickFiles: () => ipcRenderer.invoke('dialog:pick-files'),
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  inspectPaths: (paths) => ipcRenderer.invoke('files:inspect-paths', paths),
  checkFiles: (paths) => ipcRenderer.invoke('files:check', paths),
  openFile: (filePath) => ipcRenderer.invoke('file:open', filePath),
  revealFile: (filePath) => ipcRenderer.invoke('file:reveal', filePath),
  saveFileAs: (options) => ipcRenderer.invoke('file:save-as', options),
  saveFilesAsBatch: (items) => ipcRenderer.invoke('files:save-as-batch', { items }),
  downloadFilesZip: (items) => ipcRenderer.invoke('files:download-zip', { items }),
  getPreviewUrl: previewUrl,
  saveText: (options) => ipcRenderer.invoke('export:text', options),
  savePng: (options) => ipcRenderer.invoke('file:save-png', options),
  openJson: () => ipcRenderer.invoke('dialog:open-json'),
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  getLicense: () => ipcRenderer.invoke('app:license'),
  chooseDataDir: () => ipcRenderer.invoke('data:choose-location'),
  getDataLocation: () => ipcRenderer.invoke('data:location'),
  listListening: () => ipcRenderer.invoke('listening:list'),
  importListening: (payload) => ipcRenderer.invoke('listening:import', payload),
  batchImportListening: (payload) => ipcRenderer.invoke('listening:batch-import', payload),
  deleteListening: (id) => ipcRenderer.invoke('listening:delete', id),
  chooseWallpaper: () => ipcRenderer.invoke('wallpaper:choose'),
  applyWallpaper: (dataUrl) => ipcRenderer.invoke('wallpaper:apply', dataUrl),
  applyWallpaperFile: (filePath) => ipcRenderer.invoke('wallpaper:apply-file', filePath),
  connectCloudreve: (payload) => ipcRenderer.invoke('cloudreve:connect', payload),
  uploadCloudreve: () => ipcRenderer.invoke('cloudreve:upload'),
  openDataDir: () => ipcRenderer.invoke('app:open-data-dir'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  importStudents: (filePath) => ipcRenderer.invoke('students:import', filePath),
  ai: {
    status: () => ipcRenderer.invoke('ai:key-status'),
    providerStatus: () => ipcRenderer.invoke('ai:provider-status'),
    saveProviderKey: (provider, key) => ipcRenderer.invoke('ai:save-provider-key', provider, key),
    clearProviderKey: (provider) => ipcRenderer.invoke('ai:clear-provider-key', provider),
    saveKey: (key) => ipcRenderer.invoke('ai:save-key', key),
    clearKey: () => ipcRenderer.invoke('ai:clear-key'),
    ask: (question) => ipcRenderer.invoke('ai:ask', question),
    readFile: (filePath) => ipcRenderer.invoke('ai:read-file', filePath),
    ocrImage: (filePath) => ipcRenderer.invoke('ocr:image', filePath)
  },
  startPhoneCast: () => ipcRenderer.invoke('phone:start'),
  stopPhoneCast: () => ipcRenderer.invoke('phone:stop'),
  phoneCastStatus: () => ipcRenderer.invoke('phone:status'),
  openBluetoothSettings: () => ipcRenderer.invoke('app:open-bluetooth-settings'),
  onPhoneFrame: (callback) => {
    const handler = (_event, dataUrl) => callback(dataUrl);
    ipcRenderer.on('phone:frame', handler);
    return () => ipcRenderer.removeListener('phone:frame', handler);
  },
  onUpdateProgress: (callback) => {
    const handler = (_event, progress) => callback(progress);
    ipcRenderer.on('update:progress', handler);
    return () => ipcRenderer.removeListener('update:progress', handler);
  },
  searchPolitics: (payload) => ipcRenderer.invoke('politics:search', payload),
  captureScreen: (options) => ipcRenderer.invoke('screen:capture', options),
  openClockFloat: (options) => ipcRenderer.invoke('clock:float', options),
  resizeClockFloat: (options) => ipcRenderer.invoke('clock:resize', options),
  openAnnotationOverlay: () => ipcRenderer.invoke('annotation:open'),
  setWindowFullscreen: (value) => ipcRenderer.invoke('window:set-fullscreen', value),
  widget: {
    configure: (config) => ipcRenderer.invoke('widget:configure', config),
    hide: () => ipcRenderer.send('widget:hide')
  },
  onNavigate: (callback) => {
    const handler = (_event, page) => callback(page);
    ipcRenderer.on('app:navigate', handler);
    return () => ipcRenderer.removeListener('app:navigate', handler);
  },
  checkUpdate: () => ipcRenderer.invoke('app:check-update'),
  downloadUpdate: (payload) => ipcRenderer.invoke('app:download-update', payload),
  launchInstaller: (filePath) => ipcRenderer.invoke('app:launch-installer', filePath),
  browserCredentials: {
    get: () => ipcRenderer.invoke('browser:get-credentials'),
    save: (payload) => ipcRenderer.invoke('browser:save-credentials', payload),
    clear: () => ipcRenderer.invoke('browser:clear-credentials')
  },
  usb: {
    list: () => ipcRenderer.invoke('usb:list'),
    scan: (root) => ipcRenderer.invoke('usb:scan', root),
    defenderScan: (root) => ipcRenderer.invoke('usb:defender-scan', root)
  },
  getDroppedPaths: (files) => {
    const paths = [];
    for (const file of files || []) {
      try {
        const filePath = webUtils.getPathForFile(file);
        if (filePath) paths.push(filePath);
      } catch (error) {
        /* 忽略无法获取路径的浏览器文件对象 */
      }
    }
    return paths;
  },
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
    close: () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
    onMaximizedChange: (callback) => {
      const listener = (_event, value) => callback(Boolean(value));
      ipcRenderer.on('window:maximized-state', listener);
      return () => ipcRenderer.removeListener('window:maximized-state', listener);
    }
  }
});
