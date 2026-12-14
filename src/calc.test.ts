import test from 'node:test';import assert from 'node:assert/strict';import * as C from './calc';
const mk=(t:Partial<C.Tx>):C.Tx=>({id:Math.random()+'',type:'expense',amount:0,date:'2026-11-01',acct:'cib',cat:'x',note:'',...t});
const s:C.State={accts:[{id:'cib',name:'CIB',kind:'b'},{id:'cash',name:'Cash',kind:'c'},{id:'fawry',name:'F',kind:'s'},{id:'inv',name:'I',kind:'i'}],goals:[{id:'g',name:'g',target:1}],cats:[],aptTarget:160000,
 assets:[{id:'a',name:'gold',qty:3,weight:8,cost:30000,price:40000,date:''}],
 txs:[mk({type:'income',amount:20000}),mk({type:'transfer',amount:5000,to:'fawry'}),mk({type:'transfer',amount:3000,to:'cash'}),mk({type:'expense',amount:500,acct:'cash'}),
  mk({type:'income',amount:100,acct:'fawry'}),mk({type:'liability',amount:10000}),mk({type:'investment',amount:2000,to:'inv',goal:'g'})]};
test('transfers are not income/expense',()=>{assert.equal(C.income(s.txs),20100);assert.equal(C.expense(s.txs),500);assert.equal(C.transfers(s.txs),10000)});
test('balances',()=>{assert.equal(C.balance(s,'cib'),0);assert.equal(C.balance(s,'cash'),2500);assert.equal(C.balance(s,'fawry'),5100);assert.equal(C.balance(s,'inv'),2000)});
test('gold not counted as cash',()=>{assert.equal(C.cash(s),9600);assert.equal(C.assetsValue(s),120000)});
test('apartment liability',()=>{assert.equal(C.aptLeft(s),150000);assert.equal(C.netWorth(s),9600+120000-150000);assert.equal(C.goalSaved(s,'g'),2000)});
test('series: final point equals net worth',()=>{const r=C.series(s);assert.equal(r[r.length-1].networth,C.netWorth(s))});
