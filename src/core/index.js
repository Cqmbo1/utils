import { crypto } from './crypto.js';
import { asyncUtils } from './async.js';
import { collection } from './collection.js';
import { logic } from './logic.js';
import { files } from './files.js';
import { storage, cookies } from './storage.js';
import { idb, openDB, deleteDB } from './idb.js';
import { events, EventEmitter, createEventBus } from './events.js';
import { input } from './input.js';
import { dom } from './dom.js';
import { nav } from './nav.js';
import { text } from './text.js';
import { encode } from './encode.js';
import { time } from './time.js';
import { math } from './math.js';
import { regex, PATTERNS } from './regex.js';
import { iframe } from './iframe.js';
import { libs } from './libs.js';

export {
  crypto,
  asyncUtils,
  collection,
  logic,
  files,
  storage,
  cookies,
  idb,
  openDB,
  deleteDB,
  events,
  EventEmitter,
  createEventBus,
  input,
  dom,
  nav,
  text,
  encode,
  time,
  math,
  regex,
  PATTERNS,
  iframe,
  libs,
};

export const core = {
  crypto,
  async: asyncUtils,
  asyncUtils,
  collection,
  logic,
  files,
  storage,
  cookies,
  idb,
  openDB,
  deleteDB,
  events,
  EventEmitter,
  createEventBus,
  input,
  dom,
  nav,
  text,
  encode,
  time,
  math,
  regex,
  PATTERNS,
  iframe,
  libs,
};