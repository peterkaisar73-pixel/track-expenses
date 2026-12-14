export type Type='income'|'expense'|'transfer'|'investment'|'liability';
export interface Tx{id:string;type:Type;amount:number;date:string;acct:string;to?:string;cat:string;note:string;goal?:string}
export interface Acct{id:string;name:string;kind:string;archived?:boolean}
export interface Goal{id:string;name:string;target:number}
export interface Asset{id:string;name:string;qty:number;weight:number;cost:number;price:number;date:string}
export interface State{accts:Acct[];txs:Tx[];goals:Goal[];assets:Asset[];cats:string[];aptTarget:number;snaps?:{m:string;gold:number}[]}
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
/** income: +acct | expense & liability: -acct | transfer & investment: -acct, +to */
export const balance=(s:State,id:string)=>sum(s.txs.map(t=>{
 const a=t.amount;let v=0;
 if(t.acct===id)v-= t.type==='income'?-a:a;
 if(t.to===id&&(t.type==='transfer'||t.type==='investment'))v+=a;
 return v}));
export const cash=(s:State)=>sum(s.accts.filter(a=>!a.archived).map(a=>balance(s,a.id)));
export const income=(t:Tx[])=>sum(t.filter(x=>x.type==='income').map(x=>x.amount));
export const expense=(t:Tx[])=>sum(t.filter(x=>x.type==='expense').map(x=>x.amount)); // transfers/investments/apartment excluded
export const transfers=(t:Tx[])=>sum(t.filter(x=>x.type==='transfer'||x.type==='investment').map(x=>x.amount));
export const aptPaid=(s:State)=>sum(s.txs.filter(t=>t.type==='liability').map(t=>t.amount));
export const aptLeft=(s:State)=>Math.max(0,s.aptTarget-aptPaid(s));
export const goalSaved=(s:State,id:string)=>sum(s.txs.filter(t=>t.type==='investment'&&t.goal===id).map(t=>t.amount));
export const assetsValue=(s:State)=>sum(s.assets.map(a=>a.qty*a.price));
export const assetsCost=(s:State)=>sum(s.assets.map(a=>a.qty*a.cost));
/** Gold lives only in assets, never in account balances */
export const netWorth=(s:State)=>cash(s)+assetsValue(s)-aptLeft(s);
export const byCat=(t:Tx[])=>{const m:Record<string,number>={};t.filter(x=>x.type==='expense').forEach(x=>m[x.cat]=(m[x.cat]||0)+x.amount);return Object.entries(m).map(([name,value])=>({name,value}))};
export const monthly=(t:Tx[])=>{const m:Record<string,{month:string;income:number;expense:number}>={};
 t.forEach(x=>{const k=x.date.slice(0,7);m[k]??={month:k,income:0,expense:0};if(x.type==='income')m[k].income+=x.amount;if(x.type==='expense')m[k].expense+=x.amount});
 return Object.values(m).sort((a,b)=>a.month.localeCompare(b.month))};
export const range=(p:string):[string,string]=>{const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=(a:Date)=>a.toLocaleDateString('en-CA');
 const M:Record<string,[Date,Date]>={cur:[new Date(y,m,1),new Date(y,m+1,0)],prev:[new Date(y,m-1,1),new Date(y,m,0)],'3':[new Date(y,m-2,1),new Date(y,m+1,0)],'6':[new Date(y,m-5,1),new Date(y,m+1,0)],year:[new Date(y,0,1),new Date(y,11,31)],all:[new Date(2000,0,1),new Date(2100,0,1)]};
 return [d(M[p][0]),d(M[p][1])]};
export const fmt=(n:number)=>n.toLocaleString('ar-EG',{maximumFractionDigits:2})+' ج.م';

/** Monthly evolution: net worth and gold value (gold uses the price snapshot saved each time you edit assets) */
export const series=(s:State)=>{const cur=new Date().toLocaleDateString('en-CA').slice(0,7),sn=[...(s.snaps||[])].sort((a,b)=>a.m.localeCompare(b.m));
 const ms=[...new Set([...s.txs.map(t=>t.date.slice(0,7)),...sn.map(x=>x.m),cur])].sort();
 return ms.map(m=>{const sub={...s,txs:s.txs.filter(t=>t.date<=m+'-31')};const k=sn.filter(x=>x.m<=m).pop()??sn[0];
  const gold=m===cur?assetsValue(s):k?k.gold:assetsValue(s);return{month:m,gold,networth:cash(sub)+gold-aptLeft(sub)}})};
