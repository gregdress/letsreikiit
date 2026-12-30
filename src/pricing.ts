/** Prices supplied by the owner on 21 October 2026 (WhatsApp tariff card).
 * Discovery sessions and the pack are cabinet-only, confirmed on 22 October 2026. */
export const REIKI_PRICES = [
 {id:'decouverte-30',title:'Un premier pas vers toi',subtitle:'Séance découverte',minutes:30,price:35,description:"Découvre le Reiki à travers une séance courte, pour commencer à relâcher les tensions et retrouver le contact avec toi-même.",home:false},
 {id:'decouverte-45',title:'Te poser, te reconnecter',subtitle:'Séance découverte',minutes:45,price:45,description:"Découvre le Reiki en prenant le temps de te détendre, d’écouter tes ressentis et de revenir à ton équilibre intérieur.",home:false},
 {id:'classique-60',title:'Retrouver ton équilibre',subtitle:'Séance Reiki classique',minutes:60,price:60,description:"Une séance de Reiki pour relâcher les tensions accumulées, apaiser ton mental et te reconnecter à toi. Un temps pour retrouver davantage d’équilibre au quotidien.",home:false},
 {id:'pack-3',title:'Du temps pour toi, régulièrement',subtitle:'Pack de 3 séances d’1 h',minutes:180,price:144,description:"Trois séances de Reiki pour te reconnecter à toi et retrouver ton équilibre, avec des rendez-vous au rythme qui te convient.",home:false},
 {id:'domicile-60',title:'Retrouver ton équilibre, chez toi',subtitle:'Séance d’1 h à domicile',minutes:60,price:75,description:"Je viens chez toi pour une séance de Reiki, pour relâcher les tensions et te reconnecter à toi, dans un environnement qui t’est familier.",home:true},
] as const;
export const priceForHome=(minutes:45|60)=>minutes===60?{amount:75,label:'75 €',detail:'Séance d’1 h à domicile'}:{amount:45,label:'45 €',detail:'Séance découverte de 45 min, uniquement au cabinet'};
