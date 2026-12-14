// Slimvos: rekengeneratoren en hulpfuncties (gedeeld door leerlingensite en leraarscherm)
window.SV=(()=>{
// Niveau 1 (makkelijker), 2 (normaal) of 3 (moeilijker). 0 = alles door elkaar (leraarscherm).
// Op niveau 1 kiest r() uit het onderste deel van het bereik (kleinere getallen), op niveau 3 uit het bovenste deel.
let LV=0;
const setLv=n=>{LV=n};
const r=(a,b)=>{if(LV===1||LV===3){const sp=b-a;if(sp>=2){const h=Math.floor(sp*.55);if(LV===1)b=a+h;else a=b-h}}return a+Math.floor(Math.random()*(b-a+1))};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>{const s=(Math.round(n*1e6)/1e6).toString();let [i,d]=s.split('.');i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return d?i+','+d:i};
const money=n=>'€ '+n.toFixed(2).replace('.',',');
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
/* ---------- rekenen-generatoren ---------- */
const G={
 mul:[
  ()=>{const a=r(12,98),b=r(12,98);return{s:'Reken uit (cijferend of kolomsgewijs)',p:`${a} × ${b}`,k:'num',a:a*b,show:fmt(a*b),t:`${a} × ${b%10} = ${fmt(a*(b%10))} en ${a} × ${b-b%10} = ${fmt(a*(b-b%10))}. Samen ${fmt(a*b)}.`}},
  ()=>{const a=r(3,9),b=r(112,989);return{s:'Reken uit (cijferend of kolomsgewijs)',p:`${a} × ${b}`,k:'num',a:a*b,show:fmt(a*b),t:`Splits ${b}: ${a} × ${Math.floor(b/100)*100} + ${a} × ${b%100} = ${fmt(a*b)}.`}},
  ()=>{const d=pick([12,18,24,36,48]),n=r(14,85);return{s:'Hoeveel in totaal?',p:`In één doos zitten ${d} pakjes drinken. De school bestelt ${n} dozen. Hoeveel pakjes zijn dat?`,k:'num',a:d*n,show:fmt(d*n),t:`${n} × ${d} = ${fmt(d*n)}.`}},
  ()=>{const a=r(21,89),b=r(21,89),ra=Math.round(a/10)*10,rb=Math.round(b/10)*10,e=ra*rb;return{s:'Welke schatting past het best?',p:`${a} × ${b}`,k:'choice',o:shuffle([e,e*10,e/10]).map(fmt),a:fmt(e),t:`Rond af: ${ra} × ${rb} = ${fmt(e)}.`}},
  ()=>{const p=r(12,48)*5,n=r(16,65);return{s:'Wat kost het samen?',p:`Een kaartje voor het pretpark kost € ${p}. Groep 8 gaat met ${n} kinderen. Wat kost dat?`,k:'num',a:p*n,show:'€ '+fmt(p*n),t:`${n} × ${p} = ${fmt(p*n)}.`}}
 ],
 div:[
  ()=>{const d=r(3,9),q=r(112,989);return{s:'Reken uit (kolomsgewijs)',p:`${fmt(d*q)} : ${d}`,k:'num',a:q,show:fmt(q),t:`Hoe vaak past ${d} erin? Haal steeds grote happen weg: 100 × ${d}, 10 × ${d}… Controle: ${fmt(q)} × ${d} = ${fmt(d*q)}.`}},
  ()=>{const d=r(12,36),q=r(21,89);return{s:'Reken uit (kolomsgewijs)',p:`${fmt(d*q)} : ${d}`,k:'num',a:q,show:fmt(q),t:`Begin met 10 × ${d} = ${d*10}. Controle: ${q} × ${d} = ${fmt(d*q)}.`}},
  ()=>{const d=pick([24,32,36,48,52]),q=r(8,25);return{s:'Hoeveel bussen?',p:`${fmt(d*q)} leerlingen gaan op schoolreis. In een bus passen ${d} leerlingen. Hoeveel bussen zijn er precies vol?`,k:'num',a:q,show:q,t:`${fmt(d*q)} : ${d} = ${q}.`}},
  ()=>{const d=pick([6,8,12,15,24]),q=r(8,40),rest=r(1,d-1),tot=d*q+rest;return{s:'Hoeveel heb je minstens nodig?',p:`Er moeten ${tot} eieren in dozen van ${d}. Hoeveel dozen heb je minstens nodig?`,k:'num',a:q+1,show:q+1,t:`${tot} : ${d} = ${q} rest ${rest}. Voor de rest heb je nog een doos nodig: ${q+1}.`}}
 ],
 fdiv:[
  ()=>{const n=r(2,9),d=pick([2,3,4,5,8]);return{s:'Reken uit',p:`${n} : ${fr(1,d)}`,k:'num',a:n*d,show:n*d,t:`Hoe vaak past ${fr(1,d)} in 1? ${d} keer. Dus in ${n}: ${n} × ${d} = ${n*d}.`}},
  ()=>{const a=pick([2,3]),b=pick([4,5,8].filter(x=>x>a)),k=r(1,5);return{s:'Reken uit',p:`${a*k} : ${fr(a,b)}`,k:'num',a:k*b,show:k*b,t:`${fr(1,b)} past ${a*k*b} keer in ${a*k}. ${fr(a,b)} past dan ${a} keer zo weinig: ${a*k*b} : ${a} = ${k*b}.`}},
  ()=>{const w=r(1,4),f=pick([[1,2],[1,4],[3,4]]),q=f[1]===2?pick([2,4,8]):pick([4,8]),v=w+f[0]/f[1];return{s:'Reken uit',p:`${w} ${fr(f[0],f[1])} : ${fr(1,q)}`,k:'num',a:v*q,show:fmt(v*q),t:`${fr(1,q)} past ${q} keer in 1. ${w} ${fr(f[0],f[1])} × ${q} = ${fmt(v*q)}.`}},
  ()=>{const b=pick([2,3,4,5]),m=pick([2,3,4]),c=b*m,a=pick([1,2,3,4].filter(x=>x<b&&gcd(x,b)===1));return{s:'Reken uit',p:`${fr(a,b)} : ${fr(1,c)}`,k:'num',a:a*m,show:a*m,t:`Maak de noemers gelijk: ${fr(a,b)} = ${fr(a*m,c)}. Hoe vaak past ${fr(1,c)} in ${fr(a*m,c)}? ${a*m} keer.`}},
  ()=>{const l=r(2,6),g=pick([4,5,8,10]);return{s:'Hoeveel glazen?',p:`Je hebt ${l} liter limonade. Je schenkt glazen van ${fr(1,g)} liter. Hoeveel glazen kun je vullen?`,k:'num',a:l*g,show:l*g,t:`In 1 liter passen ${g} glazen. ${l} × ${g} = ${l*g}.`}},
  ()=>{const x=pick([['4 '+fr(1,2),4.5],['6',6],['3 '+fr(3,4),3.75],['7 '+fr(1,2),7.5],['9',9]]);return{s:'Hoeveel stukken?',p:`Een plank is ${x[0]} meter lang. Je zaagt stukken van ${fr(3,4)} meter. Hoeveel stukken krijg je?`,k:'num',a:x[1]/.75,show:fmt(x[1]/.75),t:`In 3 meter passen 4 stukken van ${fr(3,4)} m. Reken verder met een verhoudingstabel.`}}
 ],
 kdiv:[
  ()=>{const q=r(3,19),d=pick([.5,.2,.1,.25]),a=q*d;const m=d===.25?100:10;return{s:'Reken uit',p:`${fmt(a)} : ${fmt(d)}`,k:'num',a:q,show:q,t:`Maak beide getallen ${m} keer zo groot. Dan blijft de uitkomst hetzelfde: ${fmt(a*m)} : ${fmt(d*m)} = ${q}.`}},
  ()=>{const x=r(12,89)/10,d=pick([2,3,4,5,6]),a=Math.round(d*x*10)/10,heel=Math.floor(a/d)*d,rest=Math.round((a-heel)*10)/10;return{s:'Reken uit met splitsen',p:`${fmt(a)} : ${d}`,k:'num',a:x,show:fmt(x),t:`Splits: ${fmt(heel)} : ${d} = ${fmt(heel/d)} en ${fmt(rest)} : ${d} = ${fmt(rest/d)}. Samen ${fmt(x)}.`}},
  ()=>{const x=r(12,69)/10,d=pick([2,3,4,6]),a=Math.round(d*x*10)/10;return{s:'Hoeveel per krat?',p:`${fmt(a)} kg appels wordt eerlijk verdeeld over ${d} kratten. Hoeveel kg komt er in elke krat?`,k:'num',a:x,show:fmt(x)+' kg',t:`Splits ${fmt(a)} in handige stukken die je door ${d} kunt delen.`}},
  ()=>{const q=r(3,12),d=pick([.5,.2,.25]),a=q*d,m=d===.25?100:10;return{s:'Welke som heeft dezelfde uitkomst?',p:`${fmt(a)} : ${fmt(d)}`,k:'choice',o:shuffle([`${fmt(a*m)} : ${fmt(d*m)}`,`${fmt(a*m)} : ${fmt(d)}`,`${fmt(a)} : ${fmt(d*m)}`]),a:`${fmt(a*m)} : ${fmt(d*m)}`,t:'Als je beide getallen even vaak groter maakt, blijft de uitkomst gelijk.'}},
  ()=>{const q=r(4,16),d=pick([.5,.25]),a=q*d;return{s:'Hoeveel flesjes?',p:`Je hebt ${fmt(a)} liter sap en vult flesjes van ${fmt(d)} liter. Hoeveel flesjes worden vol?`,k:'num',a:q,show:q,t:`${fmt(a)} : ${fmt(d)}. Maak er hele getallen van: ${fmt(a*100)} : ${fmt(d*100)} = ${q}.`}}
 ],
 gew:[
  ()=>{const U=['kg','hg','dag','g','dg','cg','mg'];let i=r(0,4),j=r(i+1,Math.min(6,i+3));const f=10**(j-i);if(Math.random()<.5){const x=r(11,95)/10;return{s:'Reken om',p:`${fmt(x)} ${U[i]} = … ${U[j]}`,k:'num',a:x*f,show:fmt(x*f)+' '+U[j],t:`Van ${U[i]} naar ${U[j]}: ${j-i} stap${j-i>1?'pen':''} kleiner, dus × ${fmt(f)}.`}}const y=r(2,95)*f/10;return{s:'Reken om',p:`${fmt(y)} ${U[j]} = … ${U[i]}`,k:'num',a:y/f,show:fmt(y/f)+' '+U[i],t:`Van ${U[j]} naar ${U[i]}: ${j-i} stap${j-i>1?'pen':''} groter, dus : ${fmt(f)}.`}},
  ()=>{const x=r(12,95)/10;return Math.random()<.5?{s:'Reken om',p:`${fmt(x)} ton = … kg`,k:'num',a:x*1000,show:fmt(x*1000)+' kg',t:'1 ton = 1.000 kg.'}:{s:'Reken om',p:`${fmt(x*1000)} kg = … ton`,k:'num',a:x,show:fmt(x)+' ton',t:'1.000 kg = 1 ton.'}},
  ()=>{const pk=r(5,40)*40,g=pick([100,200,250,500,750]);return{s:'Wat kost het?',p:`Kaas kost ${money(pk/100)} per kilo. Wat kost ${g} gram?`,k:'num',a:pk*g/100000,show:money(pk*g/100000),t:`${g} gram is ${fmt(g/1000)} kg. Reken via een verhoudingstabel: 1.000 g → ${money(pk/100)}.`}},
  ()=>{const g=pick([100,200,250,500]),p=r(3,30)*20;const f=1000/g;return{s:'Wat kost 1 kilo?',p:`${g} gram noten kost ${money(p/100)}. Wat kost 1 kg?`,k:'num',a:p*f/100,show:money(p*f/100),t:`1 kg = ${f} × ${g} gram. Dus ${f} × ${money(p/100)}.`}},
  ()=>{const pk=r(6,20)*50,half=Math.round(pk/2+pick([-1,1])*r(2,6)*10);const A=half*2,B=pk;const best=A<B?'Zak A (500 gram)':'Zak B (1 kg)';return{s:'Welke is goedkoper per kilo?',p:`Zak A: 500 gram voor ${money(half/100)}. Zak B: 1 kg voor ${money(pk/100)}.`,k:'choice',o:['Zak A (500 gram)','Zak B (1 kg)'],a:best,t:`Reken zak A om naar 1 kg: 2 × ${money(half/100)} = ${money(A/100)}.`}},
  ()=>{const x=pick([['een paperclip','1 gram'],['een pak melk','1 kilogram'],['een volwassen olifant','5 ton'],['een appel','2 hectogram'],['een mier','5 milligram']]);const all=['1 gram','1 kilogram','5 ton','2 hectogram','5 milligram'];return{s:'Wat past het best?',p:`Hoeveel weegt ${x[0]} ongeveer?`,k:'choice',o:shuffle([x[1],...shuffle(all.filter(y=>y!==x[1])).slice(0,2)]),a:x[1],t:'Denk aan iets wat je kent: een pak melk weegt ongeveer 1 kg.'}}
 ],
 pi:[
  ()=>{const d=r(2,30);return{s:'Bereken de omtrek (gebruik π ≈ 3,14)',p:`Een cirkel heeft een diameter van ${d} cm. Hoe groot is de omtrek?`,k:'num',a:3.14*d,show:fmt(3.14*d)+' cm',t:`Omtrek = π × diameter = 3,14 × ${d} = ${fmt(3.14*d)}.`}},
  ()=>{const s=r(2,15);return{s:'Bereken de omtrek (gebruik π ≈ 3,14)',p:`Een cirkel heeft een straal van ${s} cm. Hoe groot is de omtrek?`,k:'num',a:3.14*2*s,show:fmt(3.14*2*s)+' cm',t:`De diameter is 2 × de straal = ${2*s} cm. 3,14 × ${2*s} = ${fmt(3.14*2*s)}.`}},
  ()=>{const d=r(2,20);return{s:'Hoe groot is de diameter? (π ≈ 3,14)',p:`De omtrek van een cirkel is ${fmt(3.14*d)} cm. Hoe groot is de diameter?`,k:'num',a:d,show:d+' cm',t:`Diameter = omtrek : 3,14 = ${d}.`}},
  ()=>({s:'Wat weet je over π?',p:'De omtrek van een cirkel is ongeveer … keer zo groot als de diameter.',k:'choice',o:shuffle(['3,14','2','4']),a:'3,14',t:'Dat getal heet pi (π). Het is altijd hetzelfde, bij elke cirkel.'}),
  ()=>{const d=pick([50,60,70]);return{s:'Hoe ver rolt het wiel?',p:`Een fietswiel heeft een diameter van ${d} cm. Hoeveel cm rolt de fiets vooruit als het wiel 1 keer helemaal ronddraait?`,k:'num',a:3.14*d,show:fmt(3.14*d)+' cm',t:`Eén keer rond = de omtrek = 3,14 × ${d}.`}}
 ],
 big:[
  ()=>{const n=r(12,989)*1000+r(1,999);const a=Math.round(n/1000)*1000;return{s:'Rond af op duizendtallen',p:fmt(n),k:'num',a,show:fmt(a),t:'Kijk naar het honderdtal. Is dat 5 of meer? Dan rond je naar boven af.'}},
  ()=>{const a=r(13,89),b=r(12,48);return{s:'Reken uit',p:`${a} × ${b}`,k:'num',a:a*b,show:fmt(a*b),t:`Splits het: ${a} × ${b-b%10} + ${a} × ${b%10}.`}},
  ()=>{const d=r(12,25),q=r(14,48);return{s:'Reken uit',p:`${fmt(d*q)} : ${d}`,k:'num',a:q,show:q,t:`Controleer met keer: ${q} × ${d} = ${fmt(d*q)}.`}},
  ()=>{let n,s,pos;do{n=r(1000000,9899999);s=String(n);pos=r(0,5)}while(s[pos]==='0'||s.split(s[pos]).length!==2);const d=+s[pos],v=d*10**(6-pos);return{s:'Wat is de waarde van het dikgedrukte cijfer?',p:'',pv:[s,pos],k:'choice',o:shuffle([v,v*10,v/10]).map(fmt),a:fmt(v),t:'Tel de plaatsen vanaf rechts: eenheden, tientallen, honderdtallen, duizendtallen…'}},
  ()=>{const m=r(1,9),t=pick([[100,'honderd'],[250,'tweehonderdvijftig'],[500,'vijfhonderd'],[750,'zevenhonderdvijftig']]);const w=['één','twee','drie','vier','vijf','zes','zeven','acht','negen'][m-1];const v=m*1e6+t[0]*1000;return{s:'Schrijf in cijfers',p:`${w} miljoen ${t[1]}duizend`,k:'choice',o:shuffle([v,m*1e6+t[0]*100,m*1e7+t[0]*1000]).map(fmt),a:fmt(v),t:'Een miljoen heeft zes nullen: 1.000.000.'}},
  ()=>{const n=r(100,989)*1000+r(0,999),plus=pick([1000,10000,100000]);return{s:'Welk getal is '+fmt(plus)+' meer?',p:fmt(n)+' + '+fmt(plus),k:'num',a:n+plus,show:fmt(n+plus),t:'Alleen één cijfer verandert (tenzij je over de 9 gaat).'}}
 ],
 frac:[
  ()=>{const d=pick([2,3,4,5,8,10]),n=r(1,d-1),m=r(2,12),tot=d*m;return{s:'Reken uit',p:`${fr(n,d)} deel van ${tot}`,k:'num',a:n*m,show:n*m,t:`Eerst ${fr(1,d)}: ${tot} : ${d} = ${m}. Dan × ${n}.`}},
  ()=>{const b=pick([[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8]]),k=r(2,6);return{s:'Schrijf zo eenvoudig mogelijk',p:fr(b[0]*k,b[1]*k),k:'frac',exact:true,a:b[0]+'/'+b[1],show:b[0]+'/'+b[1],ph:'bijv. 2/3',t:`Deel teller en noemer door hetzelfde getal: ${k}.`}},
  ()=>{const d=pick([5,6,7,8,9,10,12]),a=r(1,d-2),b=r(1,d-1-a);return{s:'Reken uit. Typ je antwoord als breuk.',p:`${fr(a,d)} + ${fr(b,d)}`,k:'frac',v:(a+b)/d,show:`${a+b}/${d}`,ph:'bijv. 3/8',t:'Gelijke noemers: tel alleen de tellers op.'}},
  ()=>{const [d1,d2]=pick([[2,4],[2,8],[4,8],[3,6],[5,10],[2,6],[2,10],[3,9]]);const a=r(1,d1-1),b=r(1,d2-1);const tn=a*d2/d1+b;const g=gcd(tn,d2);return{s:'Reken uit. Typ je antwoord als breuk.',p:`${fr(a,d1)} + ${fr(b,d2)}`,k:'frac',v:a/d1+b/d2,show:`${tn/g}/${d2/g}`,ph:'bijv. 3/4',t:`Maak de noemers gelijk: ${fr(a,d1)} = ${fr(a*d2/d1,d2)}.`}},
  ()=>{const set=shuffle([[1,2],[2,3],[3,4],[3,5],[5,8],[2,5],[7,10],[1,3]]).slice(0,3);const best=set.reduce((m,x)=>x[0]/x[1]>m[0]/m[1]?x:m);return{s:'Welke breuk is het grootst?',p:'',k:'choice',o:set.map(x=>fr(x[0],x[1])),a:fr(best[0],best[1]),t:'Maak er kommagetallen van, of maak de noemers gelijk.'}},
  ()=>{const d=pick([4,5,8,10]),n=r(1,d-1),tot=d*r(3,9)*10;return{s:'Hoeveel kinderen?',p:`Van de ${tot} kinderen op school komt ${fr(n,d)} deel met de bus.`,k:'num',a:tot/d*n,show:tot/d*n,t:`${tot} : ${d} × ${n}.`}}
 ],
 dec:[
  ()=>{const x=r(11,999)/100,f=pick([10,100,1000]),m=Math.random()<.5;return{s:'Reken uit',p:`${fmt(x)} ${m?'×':':'} ${fmt(f)}`,k:'num',a:m?x*f:x/f,show:fmt(m?x*f:x/f),t:m?'Bij keer 10, 100, 1000 schuift de komma naar rechts.':'Bij delen door 10, 100, 1000 schuift de komma naar links.'}},
  ()=>{const a=r(100,999)/100,b=r(10,99)/10;return{s:'Reken uit',p:`${fmt(a)} + ${fmt(b)}`,k:'num',a:a+b,show:fmt(a+b),t:'Zet de komma’s onder elkaar.'}},
  ()=>{const a=r(500,999)/100,b=r(100,450)/100;return{s:'Reken uit',p:`${fmt(a)} − ${fmt(b)}`,k:'num',a:a-b,show:fmt(a-b),t:'Zet de komma’s onder elkaar.'}},
  ()=>{const f=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[1,10],[7,10],[1,8],[1,20]]);return{s:'Schrijf als kommagetal',p:fr(f[0],f[1]),k:'num',a:f[0]/f[1],show:fmt(f[0]/f[1]),t:'Deel de teller door de noemer.'}},
  ()=>{const t=pick([['0,5','0,45','0,405'],['2,3','2,25','2,099'],['0,7','0,69','0,075'],['1,1','1,08','1,009']]);return{s:'Welk getal is het grootst?',p:'',k:'choice',o:shuffle(t),a:t[0],t:'Vergelijk eerst de tienden, dan de honderdsten. Meer cijfers is niet altijd groter!'}},
  ()=>{const p=r(12,48)/10,n=r(3,6);return{s:'Hoeveel betaal je?',p:`Een schrift kost ${money(p)}. Je koopt er ${n}.`,k:'num',a:p*n,show:money(p*n),t:`${fmt(p)} × ${n}.`}}
 ],
 pct:[
  ()=>{const p=pick([10,20,25,50,75,5,40,30]),n=r(2,30)*20;return{s:'Reken uit',p:`${p}% van ${n}`,k:'num',a:n*p/100,show:fmt(n*p/100),t:`Eerst 10% of 1% uitrekenen helpt. 10% van ${n} = ${fmt(n/10)}.`}},
  ()=>{const n=r(2,9)*100,p=r(2,9);return{s:'Reken uit',p:`${p}% van ${fmt(n)}`,k:'num',a:n*p/100,show:fmt(n*p/100),t:`1% van ${fmt(n)} = ${n/100}.`}},
  ()=>{const p=pick([10,20,25,50]),pr=r(1,10)*20;return{s:'Wat betaal je?',p:`Een skateboard kost ${money(pr)}. Je krijgt ${p}% korting.`,k:'num',a:pr*(1-p/100),show:money(pr*(1-p/100)),t:`Korting: ${p}% van ${pr} = ${fmt(pr*p/100)}. Haal dat van de prijs af.`}},
  ()=>{const f=pick([[1,2,50],[1,4,25],[3,4,75],[1,5,20],[2,5,40],[1,10,10],[3,10,30],[1,20,5]]);return{s:'Hoeveel procent is dit?',p:fr(f[0],f[1])+' = … %',k:'num',a:f[2],show:f[2]+'%',t:'Maak er honderdsten van: hoeveel van de 100?'}},
  ()=>{const tot=pick([20,25,50]),part=r(2,tot-2);const a=part*100/tot;return{s:'Hoeveel procent?',p:`In groep 8 zitten ${tot} kinderen. Er komen er ${part} op de fiets.`,k:'num',a,show:a+'%',t:`${tot} kinderen is 100%. Eén kind is ${100/tot}%.`}}
 ],
 ver:[
  ()=>{const n=r(2,4),u=r(6,30)*10,m=n*r(2,4);return{s:'Wat kost het?',p:`${n} pakken sap kosten ${money(n*u/100)}. Wat kosten ${m} pakken?`,k:'num',a:m*u/100,show:money(m*u/100),t:'Maak een verhoudingstabel: eerst 1 pak, dan het aantal dat je zoekt.'}},
  ()=>{const g=r(2,6)*50,p=pick([2,6,8,10,12]);return{s:'Hoeveel gram?',p:`Voor 4 personen heb je ${g} gram pasta nodig. Hoeveel voor ${p} personen?`,k:'num',a:g*p/4,show:fmt(g*p/4)+' gram',t:`Eerst voor 1 persoon: ${g} : 4 = ${fmt(g/4)} gram.`}},
  ()=>{const s=pick([[100000,1],[50000,.5],[25000,.25],[200000,2]]),cm=r(2,9);return{s:'Hoeveel km in het echt?',p:`Schaal 1 : ${fmt(s[0])}. Op de kaart is de afstand ${cm} cm.`,k:'num',a:cm*s[1],show:fmt(cm*s[1])+' km',t:`1 cm op de kaart is ${fmt(s[0])} cm = ${fmt(s[1])} km.`}},
  ()=>{const v=pick([40,60,80,100,120,16]),t=pick([['30 minuten',.5],['1,5 uur',1.5],['2 uur',2],['15 minuten',.25],['45 minuten',.75]]);return{s:'Hoe ver kom je?',p:`Je gaat ${v} km per uur. Hoeveel km leg je af in ${t[0]}?`,k:'num',a:v*t[1],show:fmt(v*t[1])+' km',t:'Een half uur is de helft, een kwartier is een kwart van een uur.'}},
  ()=>{const a=r(2,5),b=r(2,5)+a,k=r(2,6);return{s:'Vul de verhoudingstabel aan',p:`Voor ${a} glazen limonade heb je ${b} dl water nodig. Hoeveel dl voor ${a*k} glazen?`,k:'num',a:b*k,show:b*k+' dl',t:`${a*k} is ${k} keer zo veel als ${a}.`}}
 ],
 met:[
  ()=>{const c=pick([['km','m',1000],['m','cm',100],['kg','g',1000],['l','ml',1000],['l','dl',10],['m','mm',1000],['cm','mm',10],['l','cl',100]]);if(Math.random()<.5){const x=r(11,99)/10;return{s:'Reken om',p:`${fmt(x)} ${c[0]} = … ${c[1]}`,k:'num',a:x*c[2],show:fmt(x*c[2])+' '+c[1],t:`1 ${c[0]} = ${fmt(c[2])} ${c[1]}.`}}const y=r(2,90)*c[2]/10;return{s:'Reken om',p:`${fmt(y)} ${c[1]} = … ${c[0]}`,k:'num',a:y/c[2],show:fmt(y/c[2])+' '+c[0],t:`1 ${c[0]} = ${fmt(c[2])} ${c[1]}.`}},
  ()=>{const h=pick([1.5,2.5,.75,3.25,1.25,.25]);return{s:'Hoeveel minuten?',p:`${fmt(h)} uur = … minuten`,k:'num',a:h*60,show:h*60+' minuten',t:'1 uur = 60 minuten. Een kwartier = 15 minuten.'}},
  ()=>{const h=r(8,15),m=pick([0,15,20,30,45,50]),d=r(7,28)*5;const e=h*60+m+d;const tt=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');return{s:'Hoe lang duurt het?',p:`De film begint om ${tt(h*60+m)} en is klaar om ${tt(e)}. Hoeveel minuten duurt de film?`,k:'num',a:d,show:d+' minuten',t:'Tel eerst door tot het hele uur, dan verder.'}},
  ()=>{const l=r(3,12),b=r(2,9);return{s:'Oppervlakte',p:`Een moestuin is ${l} m lang en ${b} m breed. Hoeveel m² is de oppervlakte?`,k:'num',a:l*b,show:l*b+' m²',t:'Oppervlakte = lengte × breedte.'}},
  ()=>{const l=r(3,15),b=r(2,9);return{s:'Omtrek',p:`Om een veld van ${l} m bij ${b} m komt een hek. Hoeveel meter hek is dat?`,k:'num',a:2*(l+b),show:2*(l+b)+' m',t:'Omtrek = alle zijden bij elkaar opgeteld.'}}
 ]
};

/* ---------- niveau per leerling per unit (gedeeld met leraarscherm) ---------- */
// niv[unitId] = {m: 0-100, n: aantal antwoorden, t: 'jjjj-mm-dd' laatst geoefend}
// Na 3 dagen niet oefenen zakt het niveau langzaam (1,5 punt per dag): dan is herhalen slim.
const pdate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const effM=(x,vandaag)=>{if(!x||!x.n)return null;const dg=x.t?Math.max(0,Math.round((pdate(vandaag)-pdate(x.t))/864e5)):0;return Math.max(0,Math.round(x.m-Math.max(0,dg-3)*1.5))};
const lvFor=m=>m==null?2:m<40?1:m<70?2:3;
// Elo-achtig: goed op een moeilijk niveau levert meer op, fout op een makkelijk niveau kost meer.
const updM=(m,lv,score)=>{const p=1/(1+Math.pow(10,(lv*30-m)/40));return Math.max(0,Math.min(100,m+8*(score-p)))};
const nivLabel=m=>m==null?'nog niet geoefend':m<40?'nog lastig':m<70?'gaat goed':'sterk';
const nivKleur=m=>m==null?'#c9c9d6':m<40?'#e5484d':m<70?'#f5a524':'#14a06a';

return{r,pick,shuffle,fmt,money,fr,gcd,G,setLv,effM,lvFor,updM,nivLabel,nivKleur};
})();
