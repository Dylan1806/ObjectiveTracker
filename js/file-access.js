(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DB_NAME = "det250-objective-tracker";
  const STORE = "handles";
  const HANDLE_KEY = "s27-workbook";

  function supportsFileSystemAccess() {
    return typeof window !== "undefined" && typeof window.showOpenFilePicker === "function";
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function saveHandle(handle) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(handle, HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }

  async function loadHandle() {
    const db = await openDb();
    const handle = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(HANDLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  }

  async function clearHandle() {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }

  async function ensureReadPermission(handle) {
    if (!handle) return false;
    const opts = { mode: "read" };
    if (handle.queryPermission) {
      const current = await handle.queryPermission(opts);
      if (current === "granted") return true;
    }
    if (handle.requestPermission) {
      const next = await handle.requestPermission(opts);
      return next === "granted";
    }
    return true;
  }

  async function pickWorkbookHandle() {
    const handles = await window.showOpenFilePicker({
      multiple: false,
      types: [{
        description: "Excel workbook",
        accept: {
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        },
      }],
    });
    const handle = handles[0];
    await saveHandle(handle);
    return handle;
  }

  async function readHandle(handle) {
    const allowed = await ensureReadPermission(handle);
    if (!allowed) throw new Error("Permission to read the linked workbook was not granted.");
    const file = await handle.getFile();
    const buffer = await file.arrayBuffer();
    return {
      buffer,
      filename: file.name,
      modifiedAt: file.lastModified ? new Date(file.lastModified).toISOString() : null,
      source: "cloud-handle",
    };
  }

  async function readFile(file) {
    const buffer = await file.arrayBuffer();
    return {
      buffer,
      filename: file.name,
      modifiedAt: file.lastModified ? new Date(file.lastModified).toISOString() : null,
      source: "file",
    };
  }

  return {
    supportsFileSystemAccess,
    saveHandle,
    loadHandle,
    clearHandle,
    pickWorkbookHandle,
    readHandle,
    readFile,
    ensureReadPermission,
  };
});
