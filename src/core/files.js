import { isPlainObject, base64ToBytes, bytesToBase64 } from '../internal.js';

function escapeCsvCell(value, delimiter) {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delimiter)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const files = {
  /** Trigger a browser file download from a Blob, TypedArray, string, or JSON object */
  download(data, filename = 'download.txt', mimeType) {
    let blob;
    if (data instanceof Blob) {
      blob = data;
    } else if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
      blob = new Blob([data], { type: mimeType || 'application/octet-stream' });
    } else if (isPlainObject(data) || Array.isArray(data)) {
      blob = new Blob([JSON.stringify(data, null, 2)], {
        type: mimeType || 'application/json;charset=utf-8',
      });
    } else {
      blob = new Blob([String(data)], { type: mimeType || 'text/plain;charset=utf-8' });
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  },

  downloadJson(data, filename = 'data.json', space = 2) {
    const content = JSON.stringify(data, null, space);
    this.download(content, filename, 'application/json;charset=utf-8');
  },

  downloadCsv(rows, filename = 'data.csv', options = {}) {
    const csv = this.toCsv(rows, options);
    this.download(csv, filename, 'text/csv;charset=utf-8');
  },

  readAsText(blob, encoding = 'utf-8') {
    if (typeof blob?.text === 'function' && encoding.toLowerCase() === 'utf-8') {
      return blob.text();
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob, encoding);
    });
  },

  readAsArrayBuffer(blob) {
    if (typeof blob?.arrayBuffer === 'function') return blob.arrayBuffer();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
  },

  readAsDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  },

  async readJson(blob) {
    return JSON.parse(await this.readAsText(blob));
  },

  async blobToBase64(blob) {
    const buffer = await this.readAsArrayBuffer(blob);
    return bytesToBase64(new Uint8Array(buffer));
  },

  base64ToBlob(base64, mimeType = 'application/octet-stream') {
    const clean = String(base64).includes(',') ? String(base64).split(',')[1] : base64;
    return new Blob([base64ToBytes(clean)], { type: mimeType });
  },

  dataUrlToBlob(dataUrl) {
    const [header, payload] = String(dataUrl).split(',');
    const mimeMatch = header.match(/data:([^;]+)/i);
    const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    if (/;base64$/i.test(header)) return this.base64ToBlob(payload, mimeType);
    return new Blob([decodeURIComponent(payload || '')], { type: mimeType });
  },

  /** Open a native file picker and resolve with selected File[] */
  pickFiles({ accept = '*/*', multiple = false } = {}) {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept;
      input.multiple = multiple;
      input.style.display = 'none';

      let settled = false;
      const finish = (list) => {
        if (settled) return;
        settled = true;
        input.remove();
        resolve(list);
      };

      input.addEventListener('change', () => finish(Array.from(input.files || [])));
      input.addEventListener('cancel', () => finish([]));

      document.body.appendChild(input);
      input.click();
    });
  },

  /** RFC-4180 quote-aware CSV parser */
  parseCsv(text, { delimiter = ',', headers = true } = {}) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    const str = String(text).replace(/^\uFEFF/, '');

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const next = str[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        row.push(field);
        field = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && next === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    if (!headers || rows.length === 0) return rows;
    const [headerRow, ...dataRows] = rows;
    return dataRows
      .filter((r) => r.some((cell) => cell !== ''))
      .map((r) => Object.fromEntries(headerRow.map((h, idx) => [h.trim(), r[idx] ?? ''])));
  },

  /** Serialize an array of objects or 2D array into CSV */
  toCsv(rows, { delimiter = ',', headers } = {}) {
    if (!Array.isArray(rows) || rows.length === 0) return '';

    if (Array.isArray(rows[0])) {
      const lines = headers ? [headers, ...rows] : rows;
      return lines
        .map((r) => r.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter))
        .join('\n');
    }

    const cols = headers || Array.from(
      rows.reduce((set, obj) => {
        for (const k of Object.keys(obj || {})) set.add(k);
        return set;
      }, new Set())
    );

    const headerLine = cols.map((c) => escapeCsvCell(c, delimiter)).join(delimiter);
    const bodyLines = rows.map((obj) =>
      cols.map((c) => escapeCsvCell(obj?.[c], delimiter)).join(delimiter)
    );
    return [headerLine, ...bodyLines].join('\n');
  },

  formatBytes(bytes, decimals = 2) {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n === 0) return '0 B';
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    const k = 1024;
    const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.min(Math.floor(Math.log(abs) / Math.log(k)), units.length - 1);
    const val = abs / Math.pow(k, i);
    return `${sign}${Number(val.toFixed(Math.max(0, decimals)))} ${units[i]}`;
  },

  getExtension(filename = '') {
    const base = String(filename).split(/[\\/]/).pop() || '';
    const idx = base.lastIndexOf('.');
    return idx > 0 ? base.slice(idx + 1).toLowerCase() : '';
  },

  stripExtension(filename = '') {
    const str = String(filename);
    const slashIdx = Math.max(str.lastIndexOf('/'), str.lastIndexOf('\\'));
    const dotIdx = str.lastIndexOf('.');
    return dotIdx > slashIdx + 1 ? str.slice(0, dotIdx) : str;
  },

  sanitizeFilename(name = '', replacement = '_') {
    return String(name)
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, replacement)
      .replace(/\s+/g, ' ')
      .trim();
  },
};