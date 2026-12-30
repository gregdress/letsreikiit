'use client';
const Link='a';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import s from './chat.module.css';
type Message={role:'user'|'assistant';content:string;sources?:{title:string;href:string}[];suggestions?:string[]};
export default function ChatWidget({base}:{base:string}){
 const[open,setOpen]=useState(false),[draft,setDraft]=useState(''),[messages,setMessages]=useState<Message[]>([]),[pending,setPending]=useState(false),[error,setError]=useState('');
 const input=useRef<HTMLTextAreaElement>(null),log=useRef<HTMLDivElement>(null),launcher=useRef<HTMLButtonElement>(null),busy=useRef(false),abort=useRef<AbortController|null>(null);
 useEffect(()=>{const timer=new URLSearchParams(window.location.search).get('chat')==='1'?window.setTimeout(()=>setOpen(true),0):undefined;return()=>{window.clearTimeout(timer);abort.current?.abort()}},[]);
 useEffect(()=>{if(open)input.current?.focus()},[open]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,pending,open]);
 function close(){setOpen(false);launcher.current?.focus()}
 async function sendMessage(value:string){
  const text=value.trim();if(!text||busy.current)return;
  busy.current=true;setPending(true);setError('');setDraft('');setMessages(v=>[...v,{role:'user',content:text}]);
  const controller=new AbortController();abort.current=controller;const timer=setTimeout(()=>controller.abort(),25000);
  try{const {replyFromCourse}=await import('../src/course-chat'); const data=replyFromCourse(text,undefined,decodeURIComponent(window.location.pathname.split('/blog/')[1]?.split('/')[0]||''));setMessages(v=>[...v,{role:'assistant',content:data.answer,sources:data.sources,suggestions:data.suggestions}])}
  catch{setError('La réponse n’a pas pu arriver. Tu peux renvoyer ta question.');setDraft(v=>v||text)}
  finally{clearTimeout(timer);busy.current=false;setPending(false);input.current?.focus()}
 }
 function send(e:FormEvent){e.preventDefault();void sendMessage(draft)}
 function suggest(text:string){void sendMessage(text)}
 return <div className={s.widget}>
 {open&&<section id="reiki-chat" className={s.panel} role="dialog" aria-label="Le petit chat Let’s Reiki It" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
 <header className={s.header}><div><strong>On en parle ?</strong><span>Le petit chat Let’s Reiki It</span></div><button type="button" onClick={close} aria-label="Fermer le chat">×</button></header>
 <div className={s.log} ref={log} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
 <div className={s.reply}><strong>Let’s Reiki It</strong><p>Coucou ♡ Une question sur le Reiki, une séance ou les tarifs ? Je suis là pour t’aider à y voir plus clair.</p><small>Réponses à partir du blog, des cours et des informations du site, sans IA. Aucun conseil médical personnalisé.</small></div>
 {messages.length===0&&<div className={s.suggestions}>{['Quels sont les tarifs ?','Comment se déroule une séance ?','Comment découvrir le Reiki ?'].map(q=><button type="button" key={q} disabled={pending} onClick={()=>suggest(q)}>{q}</button>)}</div>}
 {messages.map((m,i)=><div className={m.role==='user'?s.user:s.reply} key={i}><strong>{m.role==='user'?'Toi':'Let’s Reiki It'}</strong><p>{m.content}</p>{m.sources?.map(source=><Link key={source.href} href={source.href.startsWith('/')?base+source.href:source.href} target={source.href.startsWith('https:')?'_blank':undefined} rel={source.href.startsWith('https:')?'noopener noreferrer':undefined}>{source.title} ↗</Link>)}{m.suggestions&&<div className={s.suggestions}>{m.suggestions.map(q=><button type="button" key={q} disabled={pending} onClick={()=>suggest(q)}>{q}</button>)}</div>}</div>)}
 {pending&&<p className={s.pending} role="status">Un instant…</p>}
 </div>
 {error&&<p role="alert" className={s.error}>{error}</p>}
 <form onSubmit={send} className={s.composer}><label htmlFor="reiki-chat-message" className={s.srOnly}>Ton message</label><textarea ref={input} id="reiki-chat-message" rows={2} value={draft} maxLength={2000} onChange={e=>setDraft(e.target.value)} placeholder="Écris ta question…" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/><button type="submit" disabled={pending||!draft.trim()} aria-label="Envoyer le message">↑</button></form><p className={s.hint}>Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne</p>
 </section>}
 <button ref={launcher} className={s.launcher} type="button" aria-expanded={open} aria-controls="reiki-chat" onClick={()=>open?close():setOpen(true)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-3 2V11.5a10 10 0 0 1 20 0Z"/><path d="M7 11h.01M12 11h.01M17 11h.01" strokeLinecap="round" strokeWidth="3"/></svg>{open?'Fermer':'Une question ?'}</button>
 </div>;
}
