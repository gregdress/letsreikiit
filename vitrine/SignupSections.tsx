'use client';
import {useId,useState,type FormEvent} from 'react';
import s from './signup.module.css';
import copy from '../src/editorial.json';
import SocialLinks from './SocialLinks';
export default function SignupSections({variant='newsletter'}:{variant?:'guide'|'newsletter'}){
 return <div className={s.wrap}>{variant==='guide'&&<SignupCard guide/>}{variant==='newsletter'&&<SignupCard/>}</div>;
}
function SignupCard({guide=false}:{guide?:boolean}){
 const id=useId();const[done,setDone]=useState(false);const[consent,setConsent]=useState(false);
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();e.currentTarget.reset();setConsent(false);setDone(true)}
 return <section data-signup={guide?'guide':'newsletter'} className={guide?s.guide:s.newsletter}><div className={s.inner}><div className={s.copy}><span className={s.kicker}>{guide?'LE GUIDE DE CATIA':'ON GARDE LE LIEN ?'}</span><h2>{guide?<>Ton guide<br/><em>d’auto-pratique.</em></>:<>Chaque mois,<br/><em>un cadeau pour toi</em></>}</h2><p>{guide?'Déjà initié·e ? Garde les postures et les repères de Catia à portée de main.':copy.newsletter}</p></div><div className={s.formColumn}>{done?<div role="status" className={s.success}><h3>{guide?'Le voilà, ton compagnon de pratique.':'Merci, et à bientôt par ici ♡'}</h3><p>Dans cette maquette, ton adresse n’est pas enregistrée et aucun email n’est envoyé.</p>{guide&&<a className={s.button} href="/lets-reiki-it/guide-postures-auto-pratique-catia.pdf" target="_blank" rel="noopener noreferrer">Ouvrir le guide de Catia ↗</a>}<button className={s.back} onClick={()=>setDone(false)}>Revenir au formulaire</button></div>:<form onSubmit={submit}><div className={s.fields}><label htmlFor={id+'-email'}>Ton email<input id={id+'-email'} type="email" autoComplete="email" maxLength={254} required/></label></div><label className={s.consent}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required={!guide}/><span>{guide?'Je souhaite aussi recevoir les nouvelles de Let’s Reiki It (facultatif).':copy.newsletterConsent}</span></label><button className={s.button} type="submit">{guide?'Je découvre le guide':'Oui, on garde le lien'} ↗</button><p className={s.small}>Maquette : aucune adresse collectée, aucun email envoyé.</p></form>}{guide&&<p className={s.small}>PDF · 11 pages · 16 Mo. Pour les personnes initiées, selon le degré indiqué. Ne remplace pas un suivi médical.</p>}</div></div>{!guide&&<SocialLinks compact/>}</section>;
}
