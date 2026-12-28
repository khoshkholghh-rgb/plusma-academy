import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';

type ImageItem = { id: string; src: string; caption: string };
type Project = { id: string; title: string; kind: string; location: string; date: string; role: string; client: string; size: string; tools: string; challenge: string; approach: string; outcome: string; link: string; images: ImageItem[] };
type Portfolio = { name: string; headline: string; intro: string; contact: string; theme: 'editorial' | 'minimal'; projects: Project[] };
const KEY = 'pa_portfolio_studio_v1';
const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2);
const blankProject = (): Project => ({id:uid(),title:'',kind:'',location:'',date:'',role:'',client:'',size:'',tools:'',challenge:'',approach:'',outcome:'',link:'',images:[]});
const blank = (): Portfolio => ({name:'',headline:'',intro:'',contact:'',theme:'editorial',projects:[]});
const controls = 'w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-[length:var(--pm-text-input)]';
const btn = 'rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 font-semibold disabled:opacity-40';
const primary = 'rounded-xl bg-[var(--primary)] text-[var(--navy-deep)] px-4 py-2 font-bold disabled:opacity-40';
const photoLimit = 12;
const fields: Array<[Exclude<keyof Project,'id'|'images'>,string,boolean?]> = [
 ['title','نام پروژه'],['kind','نوع پروژه (مثلاً طراحی معماری / BIM)'],['location','موقعیت'],['date','سال / بازه زمانی'],['role','نقش دقیق شما'],['client','کارفرما (اختیاری)'],['size','مقیاس / متراژ / ظرفیت'],['tools','نرم‌افزارها و ابزارها'],['challenge','مسئله و هدف پروژه',true],['approach','فرآیند و راهکار شما',true],['outcome','نتیجه و دستاورد',true],['link','پیوند مستندات یا نمونه‌کار'],
];
function Field({label,value,onChange,multi=false}:{label:string;value:string;onChange:(s:string)=>void;multi?:boolean}) {
 return <label className="block space-y-1"><span className="block font-semibold text-[length:var(--pm-text-label)]">{label}</span>{multi?<textarea rows={3} className={controls} value={value} onChange={e=>onChange(e.target.value)}/>:<input className={controls} value={value} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function load():Portfolio {try {const s=localStorage.getItem(KEY); if(s){const p=JSON.parse(s);if(p && Array.isArray(p.projects) && typeof p.name==='string')return p;}}catch{/* unavailable */}return blank();}
function safeLink(raw:string) {try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function photo(file:File):Promise<string> {
 if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>15*1024*1024) return Promise.reject(new Error('فقط JPG، PNG یا WebP تا ۱۵ مگابایت.'));
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file); const img=new Image();
  img.onload=()=>{try{const scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');if(!ctx)throw new Error('پردازش تصویر ممکن نیست.');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',.72);if(data.length>800000)throw new Error('تصویر پس از فشرده‌سازی همچنان بزرگ است.');resolve(data);}catch(e){reject(e);}finally{URL.revokeObjectURL(url);}};
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('تصویر قابل خواندن نیست.'));};img.src=url;
 });
}
function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>(({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' } as Record<string,string>)[c]||c));}
function download(p:Portfolio){
 const e=escapeHtml;
 const content=p.projects.filter(x=>x.title.trim()).map(x=>'<section><h2>'+e(x.title)+'</h2><p>'+[x.kind,x.location,x.date,x.role,x.client,x.size,x.tools].filter(Boolean).map(e).join(' | ')+'</p>'+x.images.filter(i=>i.src.startsWith('data:image/jpeg;base64,')).map(i=>'<figure><img alt="'+e(i.caption||x.title)+'" src="'+e(i.src)+'"><figcaption>'+e(i.caption)+'</figcaption></figure>').join('')+[['مسئله و هدف',x.challenge],['فرآیند و راهکار',x.approach],['نتیجه',x.outcome]].filter(v=>v[1]).map(v=>'<h3>'+e(v[0])+'</h3><p>'+e(v[1])+'</p>').join('')+(safeLink(x.link)?'<p><a href="'+e(safeLink(x.link))+'" rel="noreferrer">مستندات پروژه</a></p>':'')+'</section>').join('');
 const html='<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+e(p.name)+' | Portfolio</title><style>body{font-family:Tahoma,Arial,sans-serif;background:#f4f5f7;color:#142b3b;line-height:1.9;max-width:900px;margin:auto;padding:28px}header{background:'+(p.theme==='editorial'?'#142b3b;color:white':'white;color:#142b3b')+';padding:32px}section{background:white;padding:25px;margin:20px 0;break-inside:avoid}h2{border-bottom:2px solid #f7931e;padding-bottom:8px}img{width:100%;max-height:520px;object-fit:contain}figure{margin:12px 0}figcaption{font-size:.85em}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{padding:0;background:white}section{break-before:page}header{print-color-adjust:exact}}</style><header><h1>'+e(p.name)+'</h1><h2>'+e(p.headline)+'</h2><p>'+e(p.intro)+'</p><p>'+e(p.contact)+'</p></header>'+content+'</html>';
 const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='plusma-portfolio.html';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
export function PortfolioBuilderPage(){
 const {resumeData}=useAcademy();
 const [p,setP]=useState<Portfolio>(load);const ref=useRef(p);
 const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
 const [active,setActive]=useState<string|null>(p.projects[0]?.id||null);
 usePageMeta({title:'پورتفولیو‌ساز حرفه‌ای | پلاسما آکادمی',description:'ساخت پورتفولیو تصویری و مستند پروژه‌ها با خروجی چاپ و فایل HTML مستقل.',path:'/career/portfolio'});
 function save(next:Portfolio){ref.current=next;setP(next);try{const raw=JSON.stringify(next);localStorage.setItem(KEY,raw);setErr('');}catch{setErr('فضای ذخیره مرورگر کافی نیست. قبل از خروج فایل HTML را بگیرید یا تصاویر را کم کنید.');}}
 function edit(patch:Partial<Portfolio>){save({...ref.current,...patch});}
 function project(id:string,patch:Partial<Project>){edit({projects:ref.current.projects.map(x=>x.id===id?{...x,...patch}:x)});}
 function add(){if(p.projects.length>=20){setErr('حداکثر ۲۰ پروژه در یک پورتفولیو.');return;}const x=blankProject();edit({projects:[...p.projects,x]});setActive(x.id);}
 function move(id:string,delta:number){const a=[...ref.current.projects];const i=a.findIndex(x=>x.id===id);if(i<0||i+delta<0||i+delta>=a.length)return;[a[i],a[i+delta]]=[a[i+delta],a[i]];edit({projects:a});}
 async function upload(id:string,files:FileList){setBusy(true);try{for(const f of Array.from(files)){const now=ref.current;if(now.projects.reduce((n,x)=>n+x.images.length,0)>=photoLimit){setErr('حداکثر ۱۲ تصویر در کل پورتفولیو.');break;}const src=await photo(f);const x=ref.current.projects.find(x=>x.id===id);if(!x)break;project(id,{images:[...x.images,{id:uid(),src,caption:''}]});}}catch(e){setErr(e instanceof Error?e.message:'خطای تصویر');}finally{setBusy(false);}}
 const selected=p.projects.find(x=>x.id===active);const valid=p.name.trim()&&p.projects.some(x=>x.title.trim());
 return <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
 <style>{`
 .pf-paper{background:#fff;color:#142b3b;overflow-wrap:anywhere;line-height:1.8}
 .pf-paper[data-theme=editorial] .pf-cover{background:#142b3b;color:white;padding:32px}
 .pf-paper[data-theme=minimal] .pf-cover{padding:24px;border-bottom:3px solid #142b3b}
 .pf-project{padding:24px;border-bottom:1px solid #dfe4ea}
 .pf-project h3{font-weight:800;font-size:1.35rem}
 .pf-paper p{white-space:pre-wrap}
 .pf-paper figure{margin:0;break-inside:avoid}
 .pf-paper img{width:100%;max-height:360px;object-fit:contain;background:#f4f5f7}
 @media print{@page{size:A4;margin:12mm}body:has(.pf-paper) *:not(:has(.pf-paper)):not(.pf-paper):not(.pf-paper *){display:none!important}body:has(.pf-paper) *:has(.pf-paper){display:block!important;position:static!important;transform:none!important;opacity:1!important;overflow:visible!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important}.pf-paper{border:0!important;box-shadow:none!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}.pf-project{break-before:page}.pf-paper img{max-height:110mm}.pf-paper h3{break-after:avoid}}
 `}</style>
 <div className="rounded-2xl bg-[var(--navy)] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-[length:var(--pm-text-page)] leading-[var(--pm-lh-page)] font-extrabold">پورتفولیو‌ساز پلاسما</h1><p className="text-slate-200 mt-1">نمونه‌کارهای واقعی خود را به یک ارائه حرفه‌ای تبدیل کنید.</p></div><div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={!valid} onClick={()=>window.print()}>چاپ / ذخیره PDF</button><button type="button" className="rounded-xl border border-white/40 px-4 py-2 font-semibold disabled:opacity-40" disabled={!valid} onClick={()=>download(p)}>دانلود فایل HTML</button></div></div>
 <div className="flex flex-wrap gap-2"><Link className={btn} to="/career/resume">رزومه‌ساز</Link><Link className={btn} to="/profile">پروفایل حرفه‌ای و انتشار انتخابی نمونه‌کار</Link><button type="button" className={btn} onClick={()=>edit({name:p.name||resumeData.fullName,headline:p.headline||resumeData.headline,intro:p.intro||resumeData.summary})}>برداشت اطلاعات پایه از رزومه</button></div>
 <p className="text-[var(--muted)] text-[length:var(--pm-text-ui)]">پیش‌نویس و تصاویر فقط در این مرورگر ذخیره می‌شوند. فایل HTML مستقل و قابل اشتراک است؛ فقط تصاویر و اطلاعاتی را ثبت کنید که حق انتشارشان را دارید.</p>
 {err&&<p role="alert" className="text-[var(--error)]">{err}</p>}
 <div className="grid lg:grid-cols-2 gap-6 items-start">
 <div className="min-w-0 space-y-4">
 <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"><h2 className="text-[length:var(--pm-text-section)] font-bold">جلد و معرفی حرفه‌ای</h2><Field label="نام و نام خانوادگی / برند" value={p.name} onChange={v=>edit({name:v})}/><Field label="عنوان حرفه‌ای" value={p.headline} onChange={v=>edit({headline:v})}/><Field label="معرفی کوتاه و تخصص" value={p.intro} onChange={v=>edit({intro:v})} multi/><Field label="اطلاعات تماس یا لینک دلخواه (اختیاری)" value={p.contact} onChange={v=>edit({contact:v})}/></section>
 <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
 <div className="flex items-center justify-between gap-2"><h2 className="text-[length:var(--pm-text-section)] font-bold">پروژه‌ها و نمونه‌کارها</h2><button type="button" className={primary} onClick={add}>+ پروژه جدید</button></div>
 {p.projects.length===0&&<p className="text-[var(--muted)]">اولین پروژه خود را اضافه کنید؛ نقش، روند کار و نتیجه را مشخص کنید.</p>}
 {p.projects.map((x,i)=><div key={x.id} className="rounded-xl border border-[var(--border)] p-3 flex flex-wrap items-center gap-2"><button type="button" className="grow text-start font-semibold" onClick={()=>setActive(x.id)} aria-pressed={x.id===active}>{x.title||'پروژه بدون عنوان'}</button><button type="button" className={btn} disabled={i===0} onClick={()=>move(x.id,-1)} aria-label="انتقال پروژه به بالا">↑</button><button type="button" className={btn} disabled={i===p.projects.length-1} onClick={()=>move(x.id,1)} aria-label="انتقال پروژه به پایین">↓</button><button type="button" className={btn} onClick={()=>{if(window.confirm('این پروژه و تصاویرش حذف شود؟')){edit({projects:p.projects.filter(v=>v.id!==x.id)});if(active===x.id)setActive(null);}}}>حذف</button></div>)}
 {selected&&<div className="space-y-3 border-t border-[var(--border)] pt-4"><h3 className="font-bold">{selected.title||'ویرایش پروژه'}</h3><div className="grid sm:grid-cols-2 gap-3">{fields.map(([k,label,multi])=><div key={k} className={multi?'sm:col-span-2':''}><Field label={label} value={selected[k]} multi={multi} onChange={v=>project(selected.id,{[k]:v})}/></div>)}</div>
 <label className="block font-semibold">تصاویر پروژه، رندر، نقشه یا عکس اجرا<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="block w-full mt-2 text-sm" onChange={e=>{if(e.target.files)void upload(selected.id,e.target.files);e.target.value='';}}/></label><p className="text-[var(--muted)] text-sm">{busy?'در حال آماده‌سازی تصاویر…':p.projects.reduce((n,x)=>n+x.images.length,0)+' از '+photoLimit+' تصویر'}</p>
 {selected.images.map((img,i)=><div key={img.id} className="grid grid-cols-[90px_1fr] gap-3 items-center border border-[var(--border)] p-2 rounded-xl"><img src={img.src} alt={img.caption||'تصویر پروژه'} className="w-full aspect-square object-cover rounded-lg"/><div><Field label="شرح تصویر" value={img.caption} onChange={v=>project(selected.id,{images:selected.images.map(y=>y.id===img.id?{...y,caption:v}:y)})}/><button type="button" className="text-[var(--error)] mt-1" onClick={()=>project(selected.id,{images:selected.images.filter(y=>y.id!==img.id)})}>حذف تصویر {i+1}</button></div></div>)}
 </div>}
 </section>
 </div>
 <div className="min-w-0 space-y-3"><div className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] flex flex-wrap justify-between gap-2 items-center"><h2 className="font-bold">پیش‌نمایش زنده</h2><div className="flex gap-2"><button className={p.theme==='editorial'?primary:btn} type="button" onClick={()=>edit({theme:'editorial'})}>معماری / تحریریه‌ای</button><button className={p.theme==='minimal'?primary:btn} type="button" onClick={()=>edit({theme:'minimal'})}>مینیمال</button></div></div>
 <article className="pf-paper rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[480px]" data-theme={p.theme}>
 <div className="pf-cover"><div className="text-sm font-bold tracking-widest" dir="ltr">PORTFOLIO</div><h2 className="text-3xl font-extrabold mt-4">{p.name||'نام شما'}</h2><p className="font-bold">{p.headline||'عنوان حرفه‌ای'}</p>{p.intro&&<p className="mt-4">{p.intro}</p>}{p.contact&&<p className="mt-3 text-sm">{p.contact}</p>}</div>
 {p.projects.filter(x=>x.title.trim()).map(x=><section className="pf-project space-y-3" key={x.id}><h3>{x.title}</h3><p className="text-sm text-slate-600">{[x.kind,x.location,x.date].filter(Boolean).join(' | ')}</p><p className="text-sm">{[x.role,x.client,x.size,x.tools].filter(Boolean).join(' | ')}</p><div className="grid gap-3">{x.images.map(i=><figure key={i.id}><img src={i.src} alt={i.caption||x.title}/>{i.caption&&<figcaption className="text-xs text-slate-600">{i.caption}</figcaption>}</figure>)}</div>{([['مسئله و هدف',x.challenge],['فرآیند و راهکار',x.approach],['نتیجه و دستاورد',x.outcome]]).filter(v=>v[1]).map(([k,v])=><div key={k}><h4 className="font-bold text-sm text-[#9a5508]">{k}</h4><p>{v}</p></div>)}{safeLink(x.link)&&<a className="underline" href={safeLink(x.link)} target="_blank" rel="noopener noreferrer">مستندات پروژه</a>}</section>)}
 </article></div></div></div>;
}
