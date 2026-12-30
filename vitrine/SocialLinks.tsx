import s from './website.module.css';
export default function SocialLinks({compact=false}:{compact?:boolean}){
 const links=[['Le podcast','Écouter le podcast','https://open.spotify.com/show/1cOWUVYdB8pA01SmHJBQPA?si=56632814b07844bc'],['Instagram','Me suivre sur Instagram','https://www.instagram.com/letsreikiit/'],['La communauté WhatsApp','Rejoindre la communauté','https://chat.whatsapp.com/CJeMnLjIHmX0PK5MWoJW5y']];
 return <div className={compact?s.socialCompact:s.cards} aria-label="Retrouve-moi">{links.map(([title,label,url])=><article key={url}><h3>{title}</h3><a className={s.textLink} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a></article>)}</div>;
}
