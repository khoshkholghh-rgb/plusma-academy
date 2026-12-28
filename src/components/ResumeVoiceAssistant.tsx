import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { apiFetch } from '../lib/api';

export type VoiceFields = { fullName:string; headline:string; city:string; summary:string; experience:string; education:string; skills:string; projects:string; targetRole:string };
const EMPTY:VoiceFields={fullName:'',headline:'',city:'',summary:'',experience:'',education:'',skills:'',projects:'',targetRole:''};
const questions:Array<{key:keyof VoiceFields;label:string;prompt:string}>=[
 {key:'fullName',label:'نام و نام خانوادگی',prompt:'نام و نام خانوادگی شما چیست؟'},
 {key:'headline',label:'عنوان حرفه‌ای',prompt:'در چه زمینه‌ای تخصص دارید؟ برای مثال مهندس معماری، حسابدار یا کارشناس BIM.'},
 {key:'city',label:'شهر',prompt:'در چه شهری فعالیت می‌کنید؟'},
 {key:'targetRole',label:'شغل هدف',prompt:'به دنبال چه موقعیت شغلی هستید؟'},
 {key:'summary',label:'خلاصه حرفه‌ای',prompt:'در چند جمله درباره تخصص و تجربه واقعی خود توضیح دهید.'},
 {key:'experience',label:'سابقه کاری',prompt:'شرکت‌ها، عنوان شغلی، بازه زمانی و دستاوردهای خود را بگویید.'},
 {key:'education',label:'تحصیلات',prompt:'رشته، مقطع، دانشگاه و سال تحصیل را بگویید.'},
 {key:'skills',label:'مهارت‌ها',prompt:'مهارت‌ها و نرم‌افزارهایی را که واقعاً بلدید، با مکث یا ویرگول بگویید.'},
 {key:'projects',label:'پروژه‌ها',prompt:'نام پروژه، نقش خود و نتیجه را بگویید.'},
];
type RecResult={isFinal:boolean;0:{transcript:string}};
type Recognition={lang:string;continuous:boolean;interimResults:boolean;onresult:((event:{resultIndex:number;results:ArrayLike<RecResult>})=>void)|null;onerror:((event:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void};
type BrowserSpeech=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
const Button='rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 font-semibold disabled:opacity-40';
const Main='rounded-xl bg-[var(--primary)] text-[var(--navy-deep)] px-4 py-2 font-bold disabled:opacity-40';
export function ResumeVoiceAssistant({language,onApply,authenticated}:{language:'fa'|'en';onApply:(f:VoiceFields)=>void;authenticated:boolean}){
 const [open,setOpen]=useState(false);const [mode,setMode]=useState<'guided'|'free'>('guided');
 const [answers,setAnswers]=useState<VoiceFields>({...EMPTY});const [idx,setIdx]=useState(0);const [transcript,setTranscript]=useState('');
 const [listening,setListening]=useState(false);const [speechConsent,setSpeechConsent]=useState(false);const [aiConsent,setAiConsent]=useState(false);
 const [aiReady,setAiReady]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [review,setReview]=useState(false);
 const recRef=useRef<Recognition|null>(null);
 const Ctor=(window as BrowserSpeech).SpeechRecognition||(window as BrowserSpeech).webkitSpeechRecognition;
 useEffect(()=>{return()=>{recRef.current?.abort();recRef.current=null;};},[]);
 useEffect(()=>{let alive=true;if(authenticated)apiFetch<{available:boolean}>('/api/career/resume-assistant/status').then(r=>{if(alive)setAiReady(r.available);}).catch(()=>{if(alive)setAiReady(false);});else setAiReady(false);return()=>{alive=false;};},[authenticated]);
 const current=questions[idx];
 const update=(key:keyof VoiceFields,value:string)=>setAnswers(a=>({...a,[key]:value}));
 function start(){
  if(!Ctor||!speechConsent)return;setError('');
  const target=mode==='guided'?current.key:null;const r=new Ctor();recRef.current=r;r.lang=language==='fa'?'fa-IR':'en-US';r.continuous=false;r.interimResults=false;
  r.onresult=e=>{let words='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)words+=' '+e.results[i][0].transcript;}words=words.trim();if(!words)return;if(target)setAnswers(a=>({...a,[target]:[a[target],words].filter(Boolean).join(' ')}));else setTranscript(t=>[t,words].filter(Boolean).join(' '));};
  r.onerror=e=>{setError(e.error==='not-allowed'?'دسترسی میکروفون داده نشد. می‌توانید پاسخ را تایپ کنید.':'تبدیل گفتار انجام نشد. دوباره تلاش کنید یا متن را وارد کنید.');};
  r.onend=()=>{setListening(false);recRef.current=null;};
  try{r.start();setListening(true);}catch{setError('میکروفون در دسترس نیست.');setListening(false);}
 }
 async function process(){
  if(!transcript.trim()||!aiReady||!aiConsent)return;setBusy(true);setError('');
  try{const r=await apiFetch<{fields:Partial<VoiceFields>}>('/api/career/resume-assistant',{method:'POST',body:JSON.stringify({transcript,language,consent:true})});const f={...EMPTY};for(const q of questions){const v=r.fields[q.key];if(typeof v==='string')f[q.key]=v;}setAnswers(f);setReview(true);}catch(e){setError(e instanceof Error?e.message:'تجزیه متن ناموفق بود.');}finally{setBusy(false);}
 }
 function close(){recRef.current?.abort();recRef.current=null;setListening(false);setOpen(false);}
 const filled=Object.values(answers).some(v=>v.trim());
 return <section className="rounded-2xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
 <div className="flex flex-wrap justify-between items-center gap-3"><div><h2 className="text-[length:var(--pm-text-subsection)] font-bold">دستیار ساخت رزومه با صدا</h2><p className="text-[var(--muted)] text-[length:var(--pm-text-ui)]">به سؤال‌ها پاسخ دهید؛ متن به فیلدهای رزومه منتقل می‌شود.</p></div><button type="button" className={Main} onClick={()=>open?close():setOpen(true)}>{open?'بستن دستیار':'شروع مصاحبه صوتی'}</button></div>
 {open&&<div className="space-y-4 border-t border-[var(--border)] pt-4">
 <div className="flex flex-wrap gap-2"><button type="button" className={mode==='guided'?Main:Button} disabled={listening||busy} onClick={()=>{setMode('guided');setReview(false);}}>مصاحبه مرحله‌ای</button><button type="button" className={mode==='free'?Main:Button} disabled={listening||busy} onClick={()=>{setMode('free');setReview(false);}}>توضیح آزاد با هوش مصنوعی</button></div>
 <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={speechConsent} disabled={listening} onChange={e=>setSpeechConsent(e.target.checked)}/><span>اجازه تبدیل گفتار به متن. ممکن است مرورگر صدا را برای سرویس تشخیص گفتار خود ارسال کند؛ آکادمی فایل صوتی ذخیره نمی‌کند.</span></label>
 {!Ctor&&<p className="text-[var(--muted)]">مرورگر شما تشخیص گفتار ندارد؛ ورودی متنی همچنان در دسترس است.</p>}
 {mode==='free'&&!aiReady&&<p className="text-[var(--muted)]">{authenticated?'موتور هوش مصنوعی آزاد هنوز از سمت سرور تنظیم نشده است.':'برای استفاده از تحلیل هوش مصنوعی وارد حساب شوید.'} مصاحبه مرحله‌ای بدون این سرویس کار می‌کند.</p>}
 {!review&&<><h3 className="font-bold">{mode==='guided'?current.prompt:'درباره تخصص، تحصیلات، مهارت‌ها و تجارب واقعی خود صحبت کنید.'}</h3>
 {mode==='guided'&&<p className="text-sm text-[var(--muted)]">سؤال {idx+1} از {questions.length} · پاسخ اختیاری و قابل ویرایش</p>}
 <label className="block"><span className="font-semibold">{mode==='guided'?'پاسخ شما':'متن پیاده‌شده'}</span><textarea rows={4} className="block w-full mt-1 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]" value={mode==='guided'?answers[current.key]:transcript} onChange={e=>mode==='guided'?update(current.key,e.target.value):setTranscript(e.target.value)}/></label>
 <div className="flex flex-wrap gap-2">{listening?<button type="button" className={Main} onClick={()=>recRef.current?.stop()}><MicOff className="inline w-4 h-4 me-1"/>پایان صحبت</button>:<button type="button" className={Main} disabled={!Ctor||!speechConsent||busy} onClick={start}><Mic className="inline w-4 h-4 me-1"/>شروع صحبت</button>}
 {mode==='guided'&&<><button type="button" className={Button} disabled={idx===0||listening} onClick={()=>setIdx(i=>i-1)}>سؤال قبل</button><button type="button" className={Button} disabled={listening} onClick={()=>idx===questions.length-1?setReview(true):setIdx(i=>i+1)}>{idx===questions.length-1?'بازبینی':'سؤال بعد'}</button><button type="button" className={Button} disabled={!filled||listening} onClick={()=>setReview(true)}>پایان و بازبینی</button></>}</div>
 {mode==='free'&&<><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={aiConsent} onChange={e=>setAiConsent(e.target.checked)}/>با ارسال متن به موتور هوش مصنوعی برای استخراج اطلاعات رزومه موافقم. سرویس پردازش ممکن است سوابق درخواست را نگه دارد؛ اطلاعات محرمانه یا شناسه‌های شخصی را وارد نکنید.</label><button type="button" className={Main} disabled={!aiReady||!aiConsent||!transcript.trim()||busy||listening} onClick={()=>void process()}>{busy?'در حال استخراج…':'ساخت پیش‌نویس با هوش مصنوعی'}</button></>}
 </>}
 {review&&<div className="space-y-3"><h3 className="font-bold">بازبینی اطلاعات قبل از انتقال</h3><p className="text-[var(--muted)] text-sm">متن شناسایی‌شده ممکن است خطا داشته باشد. با تأیید، فیلدهای غیرخالی جایگزین می‌شوند و مهارت‌ها و سوابق کاری/تحصیلی به اطلاعات موجود اضافه می‌شوند.</p>{questions.map(q=><label key={q.key} className="block"><span className="font-semibold text-sm">{q.label}</span><textarea rows={2} className="block w-full mt-1 p-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]" value={answers[q.key]} onChange={e=>update(q.key,e.target.value)}/></label>)}<div className="flex flex-wrap gap-2"><button type="button" className={Main} disabled={!filled} onClick={()=>{onApply(answers);setReview(false);setAnswers({...EMPTY});setIdx(0);setTranscript('');close();}}>تأیید و انتقال به رزومه</button><button type="button" className={Button} onClick={()=>setReview(false)}>بازگشت</button></div></div>}
 {error&&<p role="alert" className="text-[var(--error)]">{error}</p>}
 </div>}
 </section>;
}
