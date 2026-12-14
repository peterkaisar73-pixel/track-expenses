import {useEffect,useState,type FormEvent} from 'react';
import {Line,LineChart,Bar,BarChart,CartesianGrid,Cell,Legend,Pie,PieChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {load,save} from './db';
import * as C from './calc';
import type {State,Tx,Type} from './calc';
const T:Record<Type,string>={income:'دخل',expense:'مصروف',transfer:'تحويل بين حساباتي',investment:'ادخار / استثمار',liability:'سداد الشقة'};
const uid=()=>crypto.randomUUID(),today=()=>new Date().toLocaleDateString('en-CA');
const seed:State={accts:[{id:'fawry',name:'فوري للادخار',kind:'ادخار'},{id:'cib',name:'بنك CIB',kind:'حساب بنكي'},{id:'cash',name:'نقدي / مصاريف البيت',kind:'نقدي'},{id:'inv',name:'حساب الاستثمار',kind:'استثمار'}],
 txs:[],goals:[{id:'gold',name:'شراء ذهب',target:0},{id:'emg',name:'صندوق الطوارئ',target:0}],assets:[{id:'g1',name:'جنيه ذهب',qty:3,weight:8,cost:0,price:0,date:''}],
 cats:['مصروفات المنزل','البقالة والطعام','المواصلات والوقود','كهرباء ومياه وغاز','إنترنت وموبايل','مصروفات طبية','مصروفات الأطفال','مصروفات شخصية','ترفيه','تسوق','مطاعم','أقساط','مصروفات أخرى','راتبي','راتب الزوجة','جمعية','فوائد ادخار','مكافأة','دخل آخر'],aptTarget:160000};
const PER:[string,string][]=[['cur','هذا الشهر'],['prev','الشهر الماضي'],['3','آخر 3 شهور'],['6','آخر 6 شهور'],['year','هذه السنة'],['all','الكل'],['custom','فترة مخصصة']];
const dl=(name:string,data:string,type:string)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click()};
const COL=['#2f9e6e','#1b3a5f','#c2543f','#d9a441','#6b7686','#5b8fb9','#8d6bb0','#3b8e8e'];

export default function App(){
 const[s,setS]=useState<State|null>(null);const[tab,setTab]=useState('home');const[p,setP]=useState('cur');const[cr,setCr]=useState<[string,string]>([today(),today()]);
 const[ra,setRa]=useState('');const[edit,setEdit]=useState<Partial<Tx>|null>(null);const[q,setQ]=useState({text:'',acct:'',cat:'',type:''});
 useEffect(()=>{load().then(d=>setS(d??seed)).catch(()=>setS(seed))},[]);
 useEffect(()=>{if(s)save(s).catch(()=>alert('تعذر حفظ البيانات في المتصفح'))},[s]);
 if(!s)return<main>جارٍ التحميل…</main>;
 const up=(f:(x:State)=>State)=>setS(f(s));
 const[from,to]=p==='custom'?cr:C.range(p);const per=s.txs.filter(t=>t.date>=from&&t.date<=to);
 const rp=per.filter(t=>!ra||t.acct===ra||t.to===ra);const name=(id?:string)=>s.accts.find(a=>a.id===id)?.name??'';
 const act=s.accts.filter(a=>!a.archived);
 const inc=C.income(per),exp=C.expense(per);
 const go=(type:Type)=>{setEdit({type,date:today(),acct:act[0]?.id,cat:type==='expense'?s.cats[0]:''});setTab('tx')};
 const del=(m:string,f:()=>void)=>{if(confirm(m))f()};
 const saveTx=(t:Tx)=>{up(x=>({...x,txs:x.txs.some(y=>y.id===t.id)?x.txs.map(y=>y.id===t.id?t:y):[...x.txs,t]}));setEdit(null)};
 const shown=s.txs.filter(t=>(!q.acct||t.acct===q.acct||t.to===q.acct)&&(!q.cat||t.cat===q.cat)&&(!q.type||t.type===q.type)&&(!q.text||(t.note+t.cat).includes(q.text))&&t.date>=from&&t.date<=to).sort((a,b)=>b.date.localeCompare(a.date));
 const goalsAll=s.goals;
 const Period=<div className="row np"><select value={p} onChange={e=>setP(e.target.value)}>{PER.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  {p==='custom'&&<><input type="date" value={cr[0]} onChange={e=>setCr([e.target.value,cr[1]])}/><input type="date" value={cr[1]} onChange={e=>setCr([cr[0],e.target.value])}/></>}</div>;
 const paid=C.aptPaid(s),left=C.aptLeft(s),pct=s.aptTarget?Math.min(100,paid/s.aptTarget*100):0;
 const Card=({l,v,c,k}:{l:string;v:number;c?:string;k?:string})=><div className={'card '+(k||'')}><small>{l}</small><b className={c}>{C.fmt(v)}</b></div>;
 return<><header className="np"><h1>إدارة أموالي</h1><nav>{[['home','الرئيسية'],['tx','المعاملات'],['acc','الحسابات'],['goals','الأهداف والأصول'],['rep','التقارير والنسخ الاحتياطي']].map(([k,v])=>
  <button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{v}</button>)}</nav></header><main>
 {tab==='home'&&<>{Period}
  <div className="grid"><Card k="big" l="صافي الثروة" v={C.netWorth(s)}/><Card l="السيولة في كل الحسابات" v={C.cash(s)}/><Card l="الدخل في الفترة" v={inc} c="pos"/><Card l="المصروفات في الفترة" v={exp} c="neg"/>
   <Card l="صافي التدفق النقدي" v={inc-exp} c={inc-exp>=0?'pos':'neg'}/><Card l="قيمة الذهب والأصول" v={C.assetsValue(s)}/><Card l="المتبقي من الشقة" v={left}/></div>
  <h2 className="np">إجراءات سريعة</h2><div className="row np">{(['expense','income','transfer','investment','liability'] as Type[]).map(t=><button key={t} className="q" onClick={()=>go(t)}>{t==='expense'?'إضافة مصروف':t==='income'?'إضافة دخل':t==='transfer'?'تحويل أموال':t==='investment'?'إضافة ادخار':'سداد دفعة للشقة'}</button>)}</div>
  <div className="card"><small>سداد باقي الشقة: {C.fmt(paid)} من {C.fmt(s.aptTarget)}</small><div className="bar"><i style={{width:pct+'%'}}/></div></div>
  <Charts s={s} per={per} act={act}/></>}
 {tab==='tx'&&<>{edit&&<TxForm key={edit.id||'new'} init={edit} s={s} act={act} onSave={saveTx} onCancel={()=>setEdit(null)}/>}
  {!edit&&<button className="p" onClick={()=>go('expense')}>+ معاملة جديدة</button>}{Period}
  <div className="row np"><input placeholder="بحث…" value={q.text} onChange={e=>setQ({...q,text:e.target.value})}/>
   <select value={q.acct} onChange={e=>setQ({...q,acct:e.target.value})}><option value="">كل الحسابات</option>{s.accts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
   <select value={q.cat} onChange={e=>setQ({...q,cat:e.target.value})}><option value="">كل التصنيفات</option>{s.cats.map(c=><option key={c}>{c}</option>)}</select>
   <select value={q.type} onChange={e=>setQ({...q,type:e.target.value})}><option value="">كل الأنواع</option>{Object.entries(T).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
  {shown.length===0?<div className="card">لا توجد معاملات في هذه الفترة. أضف أول معاملة من الزر بالأعلى.</div>:
  <div className="tw"><table><thead><tr><th>التاريخ</th><th>الوصف</th><th>التصنيف</th><th>الحساب</th><th>النوع</th><th>المبلغ</th><th className="np"></th></tr></thead><tbody>{shown.map(t=><tr key={t.id}>
   <td>{t.date}</td><td>{t.note}</td><td>{t.cat}</td><td>{name(t.acct)}{t.to?' ← '+name(t.to):''}</td><td>{T[t.type]}</td><td className={t.type==='income'?'pos':t.type==='expense'?'neg':''}>{C.fmt(t.amount)}</td>
   <td className="np"><button onClick={()=>{setEdit(t);scrollTo(0,0)}}>تعديل</button><button className="d" onClick={()=>del('حذف هذه المعاملة؟',()=>up(x=>({...x,txs:x.txs.filter(y=>y.id!==t.id)})))}>حذف</button></td></tr>)}</tbody></table></div>}</>}
 {tab==='acc'&&<><h2>الحسابات</h2><div className="grid">{s.accts.map(a=><div className="card" key={a.id} style={{opacity:a.archived?.5:1}}><small>{a.kind}{a.archived?' (مؤرشف)':''}</small><b>{a.name}</b><div>{C.fmt(C.balance(s,a.id))}</div>
   <div className="row"><button onClick={()=>{const n=prompt('الاسم الجديد',a.name);if(n)up(x=>({...x,accts:x.accts.map(y=>y.id===a.id?{...y,name:n}:y)}))}}>تسمية</button>
   <button onClick={()=>up(x=>({...x,accts:x.accts.map(y=>y.id===a.id?{...y,archived:!y.archived}:y)}))}>{a.archived?'استعادة':'أرشفة'}</button></div></div>)}</div>
  <div className="row"><button className="p" onClick={()=>{const n=prompt('اسم الحساب الجديد');if(n)up(x=>({...x,accts:[...x.accts,{id:uid(),name:n,kind:prompt('النوع (نقدي / بنك / ادخار / استثمار)')||'حساب'}]}))}}>+ حساب جديد</button>
   <button onClick={()=>{const n=prompt('تصنيف جديد');if(n)up(x=>({...x,cats:[...x.cats,n]}))}}>+ تصنيف جديد</button></div></>}
 {tab==='goals'&&<><h2>سداد باقي الشقة</h2><div className="card"><div className="grid"><div><small>المدفوع</small><b>{C.fmt(paid)}</b></div><div><small>المتبقي</small><b>{C.fmt(left)}</b></div><div><small>الإنجاز</small><b>{pct.toFixed(1)}%</b></div></div>
   <div className="bar"><i style={{width:pct+'%'}}/></div><div className="row"><button onClick={()=>{const n=+(prompt('إجمالي الالتزام الجديد',''+s.aptTarget)||0);if(n>0)up(x=>({...x,aptTarget:n}))}}>تعديل إجمالي الالتزام</button><button className="p" onClick={()=>go('liability')}>تسجيل دفعة</button></div></div>
  <h2>أهداف الادخار</h2><div className="grid">{goalsAll.map(g=>{const sv=C.goalSaved(s,g.id);return<div className="card" key={g.id}><b>{g.name}</b><small>المدخر {C.fmt(sv)} · المستهدف {C.fmt(g.target)}</small><small>المتبقي {C.fmt(Math.max(0,g.target-sv))}</small>
   <div className="bar"><i style={{width:(g.target?Math.min(100,sv/g.target*100):0)+'%'}}/></div><div className="row"><button onClick={()=>{const n=+(prompt('المستهدف',''+g.target)||0);up(x=>({...x,goals:x.goals.map(y=>y.id===g.id?{...y,target:n}:y)}))}}>تعديل الهدف</button></div></div>})}</div>
  <div className="row"><button className="p" onClick={()=>{const n=prompt('اسم الهدف');if(n)up(x=>({...x,goals:[...x.goals,{id:uid(),name:n,target:+(prompt('المبلغ المستهدف')||0)}]}))}}>+ هدف جديد</button><button className="q" onClick={()=>go('investment')}>تحويل إلى هدف</button></div>
  <h2>الأصول والاستثمارات – Assets</h2><small>الذهب أصل وليس سيولة؛ لا يُحسب ضمن أرصدة الحسابات.</small><div className="tw"><table><thead><tr><th>الأصل</th><th>العدد</th><th>الوزن (جم)</th><th>سعر الشراء/وحدة</th><th>السعر الحالي/وحدة</th><th>القيمة</th><th>الربح/الخسارة</th><th></th></tr></thead><tbody>{s.assets.map(a=>{
   const set=(k:'qty'|'weight'|'cost'|'price')=>(e:React.ChangeEvent<HTMLInputElement>)=>up(x=>{const assets=x.assets.map(y=>y.id===a.id?{...y,[k]:+e.target.value}:y),m=today().slice(0,7);return{...x,assets,snaps:[...(x.snaps||[]).filter(z=>z.m!==m),{m,gold:C.assetsValue({...x,assets})}]}});const pl=a.qty*(a.price-a.cost);
   return<tr key={a.id}><td>{a.name}</td>{(['qty','weight','cost','price'] as const).map(k=><td key={k}><input type="number" min="0" style={{width:100}} value={a[k]} onChange={set(k)}/></td>)}<td>{C.fmt(a.qty*a.price)}</td><td className={pl>=0?'pos':'neg'}>{C.fmt(pl)}</td>
   <td><button className="d" onClick={()=>del('حذف هذا الأصل؟',()=>up(x=>({...x,assets:x.assets.filter(y=>y.id!==a.id)})))}>حذف</button></td></tr>})}</tbody></table></div>
  <div className="row"><button className="p" onClick={()=>{const n=prompt('اسم الأصل');if(n)up(x=>({...x,assets:[...x.assets,{id:uid(),name:n,qty:1,weight:0,cost:0,price:0,date:today()}]}))}}>+ أصل جديد</button></div></>}
 {tab==='rep'&&<><div className="np">{Period}<div className="row"><select value={ra} onChange={e=>setRa(e.target.value)}><option value="">كل الحسابات</option>{s.accts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></div></div><div id="rep"><h2>تقرير {ra?name(ra):'كل الحسابات'} – الفترة {from} إلى {to}</h2>
  <div className="grid"><Card l="إجمالي الدخل" v={C.income(rp)} c="pos"/><Card l="إجمالي المصروفات" v={C.expense(rp)} c="neg"/><Card l="صافي الادخار" v={C.income(rp)-C.expense(rp)}/><Card l="التحويلات الداخلية (غير محسوبة كمصروف)" v={C.transfers(rp)}/><Card l="قيمة الذهب والأصول" v={C.assetsValue(s)}/><Card l="المتبقي من الشقة" v={left}/><Card l="صافي الثروة" v={C.netWorth(s)}/></div>
  <h2>المصروفات حسب التصنيف</h2><div className="tw"><table><tbody>{C.byCat(rp).map(c=><tr key={c.name}><td>{c.name}</td><td>{C.fmt(c.value)}</td></tr>)}</tbody></table></div>
  <h2>تفاصيل المصروفات</h2><div className="tw"><table><thead><tr><th>التاريخ</th><th>الحساب</th><th>التصنيف</th><th>الوصف</th><th>المبلغ</th></tr></thead><tbody>{rp.filter(t=>t.type==='expense').sort((a,b)=>a.date.localeCompare(b.date)).map(t=><tr key={t.id}><td>{t.date}</td><td>{name(t.acct)}</td><td>{t.cat}</td><td>{t.note}</td><td>{C.fmt(t.amount)}</td></tr>)}<tr><th colSpan={4}>الإجمالي</th><th>{C.fmt(C.expense(rp))}</th></tr></tbody></table></div><h2>أرصدة الحسابات</h2><div className="tw"><table><tbody>{act.map(a=><tr key={a.id}><td>{a.name}</td><td>{C.fmt(C.balance(s,a.id))}</td></tr>)}</tbody></table></div></div>
  <div className="row np"><button className="p" onClick={()=>print()}>تصدير تقرير المصروفات PDF (اختر «حفظ كـ PDF»)</button>
   <button onClick={()=>dl('transactions.csv','\ufeff'+['التاريخ,النوع,المبلغ,الحساب,إلى,التصنيف,الوصف',...s.txs.map(t=>[t.date,T[t.type],t.amount,name(t.acct),name(t.to),t.cat,'"'+t.note.replace(/"/g,'""')+'"'].join(','))].join('\n'),'text/csv')}>تصدير CSV</button>
   <button onClick={()=>dl('backup-'+today()+'.json',JSON.stringify(s),'application/json')}>تصدير نسخة احتياطية JSON</button>
   <label><button onClick={e=>(e.currentTarget.nextSibling as HTMLInputElement).click()}>استيراد نسخة احتياطية</button><input hidden type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.accts||!d.txs)throw 0;if(confirm('سيتم استبدال كل البيانات الحالية. متابعة؟'))setS(d)}catch{alert('ملف غير صالح')}e.target.value=''}}/></label></div>
  <div className="card np">بياناتك محفوظة على هذا الجهاز وهذا المتصفح فقط، ولا تتم مزامنتها تلقائياً مع أجهزة أخرى. صدّر نسخة احتياطية بانتظام.</div></>}
 </main></>}

function Charts({s,per,act}:{s:State;per:Tx[];act:State['accts']}){
 const cats=C.byCat(per),bal=act.map(a=>({name:a.name,value:C.balance(s,a.id)}));
 return<div className="charts"><div className="card"><small>الدخل مقابل المصروفات</small><div className="ch"><ResponsiveContainer><BarChart data={C.monthly(per)}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Legend/><Bar dataKey="income" name="دخل" fill="#2f9e6e"/><Bar dataKey="expense" name="مصروف" fill="#c2543f"/></BarChart></ResponsiveContainer></div></div>
 <div className="card"><small>المصروفات حسب التصنيف</small><div className="ch"><ResponsiveContainer><PieChart><Pie data={cats} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{cats.map((_,i)=><Cell key={i} fill={COL[i%COL.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div>
 <div className="card"><small>تطور صافي الثروة</small><div className="ch"><ResponsiveContainer><LineChart data={C.series(s)}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Line dataKey="networth" name="صافي الثروة" stroke="#1b3a5f" strokeWidth={2}/></LineChart></ResponsiveContainer></div></div>
 <div className="card"><small>تطور قيمة الذهب والأصول</small><div className="ch"><ResponsiveContainer><LineChart data={C.series(s)}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Line dataKey="gold" name="قيمة الذهب" stroke="#d9a441" strokeWidth={2}/></LineChart></ResponsiveContainer></div></div>
 <div className="card"><small>مقارنة أرصدة الحسابات</small><div className="ch"><ResponsiveContainer><BarChart data={bal}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" name="الرصيد" fill="#1b3a5f"/></BarChart></ResponsiveContainer></div></div></div>}

function TxForm({init,s,act,onSave,onCancel}:{init:Partial<Tx>;s:State;act:State['accts'];onSave:(t:Tx)=>void;onCancel:()=>void}){
 const[f,setF]=useState<Partial<Tx>>(init);const set=(k:keyof Tx)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF({...f,[k]:k==='amount'?+e.target.value:e.target.value});
 const two=f.type==='transfer'||f.type==='investment';
 const sub=(e:FormEvent)=>{e.preventDefault();if(!f.amount||f.amount<=0)return alert('أدخل مبلغاً صحيحاً');if(two&&(!f.to||f.to===f.acct))return alert('اختر حساباً مختلفاً للتحويل إليه');
  onSave({id:f.id||uid(),type:f.type!,amount:f.amount,date:f.date||today(),acct:f.acct!,to:two?f.to:undefined,cat:f.cat||'',note:f.note||'',goal:f.type==='investment'?f.goal||undefined:undefined})};
 const A=(v:string|undefined,fn:any)=><select required value={v||''} onChange={fn}><option value="">اختر حساباً</option>{act.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>;
 return<form onSubmit={sub}><select value={f.type} onChange={set('type')}>{Object.entries(T).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <input type="number" step="0.01" min="0" placeholder="المبلغ (ج.م)" required value={f.amount||''} onChange={set('amount')}/><input type="date" required value={f.date||''} onChange={set('date')}/>
  {A(f.acct,set('acct'))}{two&&A(f.to,set('to'))}
  {(f.type==='expense'||f.type==='income')&&<select value={f.cat||''} onChange={set('cat')}><option value="">التصنيف</option>{s.cats.map(c=><option key={c}>{c}</option>)}</select>}
  {f.type==='investment'&&<select value={f.goal||''} onChange={set('goal')}><option value="">بدون هدف</option>{s.goals.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select>}
  <input placeholder="وصف / ملاحظات" value={f.note||''} onChange={set('note')}/><div className="row"><button className="p">حفظ</button><button type="button" onClick={onCancel}>إلغاء</button></div></form>}
