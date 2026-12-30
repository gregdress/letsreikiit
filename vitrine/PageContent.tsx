function notFound(){throw Error('Page inconnue')} const redirect=notFound,permanentRedirect=notFound;
import {ReikiWebsite,pageTitles} from './Website';
import PricingPage from './PricingPage';
import {PaymentPreview} from './DemoForms';
import LearningSpace from './LearningSpace';
import {learningData} from '../src/learning-data';
import {BlogIndex,BlogPost,type BlogArticle} from './Blog';
import articlesData from '../src/blog-content.json';
import blogRedirects from '../src/blog-redirects.json';
const articles=articlesData as BlogArticle[];
export function ReikiPageContent({slug=[],base}:{slug?:string[];base:string}){
 const page=slug[0]||'accueil';if(!Object.hasOwn(pageTitles,page))notFound();
 if(page==='journal')redirect(base+'/blog');
 let content;
 if(page==='blog'){
  if(slug.length>2)notFound();
  const legacy=blogRedirects[slug[1] as keyof typeof blogRedirects];
  if(legacy)permanentRedirect(base+'/blog/'+legacy);
  const article=articles.find(a=>a.slug===slug[1]);
  if(slug[1]&&!article)notFound();
  content=article?<BlogPost article={article} articles={articles} base={base}/>:<BlogIndex articles={articles} base={base}/>;
 }else if(page==='espace'){
  const area=slug[1];if(area==='assistant')redirect(base+'/espace?chat=1');if(slug.length>3||(area&&!['auto-soin','challenge','assistant','communaute','aide'].includes(area)))notFound();
  if(area==='auto-soin'&&slug[2]&&!learningData.lessons.some(l=>l.id===slug[2]))notFound();
  if(area==='challenge'&&slug[2]&&!learningData.challenge.some(d=>String(d.day)===slug[2]))notFound();
  if(['assistant','communaute','aide'].includes(area||'')&&slug.length>2)notFound();
  content=<LearningSpace base={base} segments={slug.slice(1)} data={learningData}/>;
 }else if(page==='tarifs'){
  if(slug.length>1)notFound();content=<PricingPage base={base}/>;
 }else if(page==='paiement'){
  if(slug.length>2||(slug[1]&&!['45','60'].includes(slug[1])))notFound();
  if(slug[1]==='45')redirect(base+'/tarifs');
  content=<PaymentPreview base={base} initialDuration={60}/>;
 }else if(page==='newsletter'||page==='guide'){
  if(slug.length>1)notFound();redirect(base+'#restons-en-lien');
 }else if(slug.length>1)notFound();
 return <ReikiWebsite page={page} base={base} content={content}/>;
}
