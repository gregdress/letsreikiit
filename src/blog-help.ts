import articles from './blog-content.json';
const norm=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('comment pourquoi quelle quelles quel quels pour dans avec est sont une des les que qui quand faut peut peux bien quoi exactement vraiment reiki article retenir parle parleton lie cette ce ces aux mon ton tes mes'.split(' '));
const tokens=(value:string)=>[...new Set(norm(value).split(' ').filter(t=>(t.length>2||t==='ki'||t==='qi')&&!stop.has(t)))];
export function replyFromBlog(message:string,articleSlug?:string,exactOnly=false){
 const context=articles.find(a=>a.slug===articleSlug);const q=norm(message);const terms=tokens(message);
 const candidates=(context?[context]:articles).flatMap(a=>a.faq.map(f=>({article:a,faq:f,exact:norm(f.question)===q,score:terms.reduce((score,term)=>score+(norm(f.question).includes(term)?4:0)+(norm(a.title).includes(term)?3:0)+(norm(f.answer).includes(term)?1:0),0),matches:terms.filter(t=>norm(f.question+' '+f.answer+' '+a.title).includes(t)).length}))).sort((a,b)=>Number(b.exact)-Number(a.exact)||b.score-a.score);
 const best=candidates[0];if(!best)return null;
 if(exactOnly&&!best.exact)return null;
 // Generic repeated questions need an explicit article context; shared word « Reiki » alone never selects a topic.
 const exactAllowed=best.exact&&(!!context||articles.filter(a=>a.faq.some(f=>norm(f.question)===q)).length===1);
 const uniqueTopic=terms.length===1&&articles.filter(a=>norm(a.title).includes(terms[0])).length===1&&norm(best.article.title).includes(terms[0]);
 const contextTopic=!!context&&terms.length===1&&best.score>=4;
 if(!exactAllowed&&!uniqueTopic&&!contextTopic&&!(terms.length>=2&&best.matches>=2&&best.score>=8))return null;
 const sourceSlug='sourceSlug' in best.faq?best.faq.sourceSlug:undefined;
 const source=articles.find(a=>a.slug===sourceSlug)||best.article;
 return {status:'answered' as const,answer:best.faq.answer,sources:[{title:source.title,href:'/blog/'+source.slug}],suggestions:best.article.faq.filter(f=>f.question!==best.faq.question).slice(0,2).map(f=>f.question),method:'course-help' as const};
}
