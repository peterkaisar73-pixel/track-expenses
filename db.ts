import type {State} from './calc';
const open=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('finance-app',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
export async function load():Promise<State|null>{const d=await open();return new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>res(q.result??null);q.onerror=()=>rej(q.error)})}
export async function save(s:State){const d=await open();return new Promise<void>((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(s,'state');t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
