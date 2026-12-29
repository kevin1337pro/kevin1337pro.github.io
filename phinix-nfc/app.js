'use strict';
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const {models,plans,mail,wa,shipping}=JSON.parse(one('#catalog').textContent);
const {page,base}=document.body.dataset;
const model=id=>models.find(m=>m.id===id);
const asset=id=>base+'assets/'+id+'.webp';
const safeStore={get:(k,def)=>{try{return JSON.parse(sessionStorage.getItem('phinix-'+k))??def}catch{return def}},set:(k,v)=>{try{sessionStorage.setItem('phinix-'+k,JSON.stringify(v))}catch{}}};
const nav=one('#nav'),menu=one('#menu');
function toggle(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
 menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const fav=new Set(safeStore.get('fav',[]).filter(model));
const allcards=all('#grid .card'),filters=all('[data-filter]');
let prefs=safeStore.get('filter',{category:'-1',expand:false});
let filter=prefs.category,expand=prefs.expand;
if(!filters.some(b=>b.dataset.filter===filter))filter='-1';
function updateFav(){
 all('[data-heart]').forEach(h=>{
 const m=model(h.dataset.heart),has=fav.has(m.id);
 h.setAttribute('aria-pressed',has);h.setAttribute('aria-label',m.name+(has?' aus Merkliste entfernen':' merken'));
 });
 if(!page)one('#favcount').textContent=fav.size;
}
function render(){
 if(page)return;
 const cards=allcards.filter(c=>filter==='-1'||c.dataset.cat===filter||(filter==='fav'&&fav.has(c.dataset.id)));
 const limit=filter==='-1'&&!expand?8:cards.length;
 const shown=new Set(cards.slice(0,limit));
 for(const card of allcards)card.hidden=!shown.has(card);
 for(const b of filters)b.setAttribute('aria-pressed',b.dataset.filter===filter);
 one('.empty').hidden=!!cards.length;
 one('#status').textContent=shown.size+' Designs angezeigt';
 const more=one('#showall');more.hidden=filter!=='-1';
 more.firstChild.nodeValue=expand?'Weniger anzeigen ':'Alle '+models.length+' Designs zeigen ';
 more.classList.toggle('on',expand);
 safeStore.set('filter',{category:filter,expand});
}
function syncFav(){
 fav.clear();safeStore.get('fav',[]).filter(model).forEach(id=>fav.add(id));
 updateFav();render();
}
window.addEventListener('pageshow',e=>{if(e.persisted)syncFav()});
all('[data-heart]').forEach(h=>h.onclick=()=>{
 const id=h.dataset.heart;fav.has(id)?fav.delete(id):fav.add(id);
 safeStore.set('fav',[...fav]);updateFav();render();
});
updateFav();
if(!page){
 render();
 filters.forEach(b=>b.onclick=()=>{filter=b.dataset.filter;expand=false;render();if(innerWidth<531)b.scrollIntoView({block:'nearest',inline:'nearest'})});
 one('#showall').onclick=()=>{expand=!expand;render();if(!expand)one('#designs').scrollIntoView();else allcards[8].querySelector('a').focus({preventScroll:true})};
 const highlights=['noir','carbon','papagei','marea','kontur'];
 let ix=0;const alt=one('#alternate'),cover=one('#cover'),item=one('#highlight');
 function slide(shift){
  ix=(ix+shift+highlights.length)%highlights.length;const m=model(highlights[ix]);
  if(ix){alt.src=asset(m.id);alt.alt='NFC-Aufsteller '+m.name}
  alt.hidden=!ix;cover.hidden=!!ix;one('.hero').classList.toggle('alt',!!ix);
  item.firstChild.nodeValue=m.name+' ';item.querySelector('span').textContent=m.price+' €';
  item.href='./'+m.id+'/';
 }
 one('#prev').onclick=()=>slide(-1);one('#next').onclick=()=>slide(1);
 let start;const hero=one('.hero');
 hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
 hero.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.6)slide(x>0?-1:1);start=null},{passive:true});
 const movie=one('#film-player'),still=one('#demo-image'),restart=one('#restartFilm');
 const playFilm=()=>{
  movie.hidden=false;still.hidden=true;
  movie.currentTime=0;
  movie.play().catch(()=>{restart.querySelector('span').textContent='Film ansehen'});
 };
 restart.onclick=playFilm;
 one('#watchDemo').onclick=e=>{
  e.preventDefault();
  one('#funktion').scrollIntoView({block:'start',behavior:'instant'});
  movie.focus({preventScroll:true});
  playFilm();
 };
 movie.addEventListener('play',()=>{restart.querySelector('span').textContent='Von vorn starten'});
 movie.addEventListener('ended',()=>{restart.querySelector('span').textContent='Noch mal ansehen'});
 const photos=['Handy am Graupapagei mit NFC-Schild','Google-Bewertungsformular auf dem Smartphone neben dem Aufsteller','Beispiel für einen Google-Bewertungslink mit farbigem Papagei'];
 all('.demo').forEach(button=>button.onclick=()=>{
  all('.demo').forEach(b=>b.setAttribute('aria-pressed',b===button));
  if(!movie.paused)movie.pause();
  movie.hidden=true;still.hidden=false;restart.querySelector('span').textContent='Zurück zum Film';
  one('#demo-image').src=asset('tap-'+button.dataset.demo);
  one('#demo-image').alt=photos[button.dataset.demo];
 });
}
let variantIndex=0,displayGoal='Google-Bewertung';
if(page){
 const vid=one('#rotation'),pic=one('#product'),zoom=one('.zoom'),light=one('#light');
 zoom.onclick=()=>{one('#light img').src=pic.src;light.showModal()};
 function changeMedia(button){
  const {variant,view}=button.dataset;const play=view==='360';
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b===button));
  zoom.hidden=play;vid.hidden=!play;
  if(play){vid.play().catch(()=>{});return}
  vid.pause();pic.src=asset(view);pic.alt='Aufsteller Papagei – '+button.getAttribute('aria-label');
  const index=Number(variant);variantIndex=index<4?index:index%2===0?2:0;
  displayGoal=index>=6?'Facebook':index>=4?'Instagram':'Google-Bewertung';
 }
 all('[data-view]').forEach(b=>b.onclick=()=>changeMedia(b));
 if(vid&&location.hash==='#varianten'){changeMedia(one('[data-view="360"]'));requestAnimationFrame(()=>one('.detail-media').scrollIntoView({block:'center'}))}
}
const dialog=one('#request'),form=one('#config'),amount=one('#amount'),design=one('#model'),target=one('#target'),variant=one('#variant'),note=one('#note'),company=one('#company');
const audit=one('#audit'),extra=()=>audit.checked?79:0,output=one('#message');
const printSelect=one('#print'),platformButtons=all('[data-platform]');
let previousChoice=null,cardPlatform='Google-Bewertung';
function setPlatform(value){
 cardPlatform=value;
 for(const b of platformButtons){
  const active=b.dataset.platform===value;
  b.setAttribute('aria-pressed',active);
  document.getElementById(b.getAttribute('aria-controls')).hidden=!active;
 }
}
platformButtons.forEach(b=>b.onclick=()=>setPlatform(b.dataset.platform));
target.addEventListener('change',()=>{
 if(design.value==='karte'&&platformButtons.some(b=>b.dataset.platform===target.value))setPlatform(target.value);
});
const money=x=>x.toLocaleString('de-DE',{minimumFractionDigits:Number.isInteger(x)?0:2,maximumFractionDigits:2})+' €';
const postage=shipping.cents/100;
const totalWithShipping=subtotal=>(subtotal*100+shipping.cents)/100;
let compareQty=1;
function compare(qty){
 compareQty=qty;
 all('[data-qty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.qty===qty));
 all('.package-sum').forEach((box,i)=>{
  box.querySelector('small').textContent=qty+' Stück inkl. Versand';
  box.querySelector('strong').textContent=money(totalWithShipping(plans[i].price*qty))+' netto';
 });
 one('#tier-tip').hidden=qty<3;
}
all('[data-qty]').forEach(b=>b.onclick=()=>compare(+b.dataset.qty));

function current(){
 const m=model(design.value);
 if(m)return m;
 const selected=plans.find(p=>p.sample===design.value)||plans[1];
 return {name:({karte:'NFC-Karte',premium:'Modell noch offen',eigen:'Eigene Idee'})[selected.sample],card:selected.sample==='karte',price:selected.price,pack:selected.name};

}
function updatePrice(){
 const m=current(),qty=amount.valueAsNumber,ok=amount.validity.valid;
 const par=m.id==='papagei';one('#choice').hidden=!par;
 const thumb=one('#mini');thumb.hidden=!m.id;
 one('#print-choice').hidden=!m.card;
 printSelect.disabled=!m.card;
 audit.closest('.addon').hidden=!!m.card;
 audit.disabled=!!m.card;
 all('[data-count]').forEach(b=>b.disabled=Number(b.dataset.count)<0?qty<=1:qty>=999);
 if(m.card)audit.checked=false;
 if(m.id)thumb.src=asset((par?['papagei','papagei-qr','papagei-natur','papagei-ara'][variant.selectedIndex]:m.id)+'-s');
 one('#sumdesc').textContent=m.pack+(ok?' · '+qty+' × '+money(m.price)+(extra()?' + '+money(extra())+' Profil-Check':'')+' + '+money(postage)+' Versand':'');
 one('#total').textContent=ok?'Gesamt '+money(totalWithShipping(qty*m.price+extra())):'Bitte 1 bis 999 Stück wählen';
 const notes=['Netto zzgl. MwSt. · Deutschland · '+shipping.lead+'.'];
 if(m.card&&printSelect.selectedIndex===2)notes.push('Blanko ohne QR-Code.');
 if(m.pack==='Unikat')notes.push('Korrekturen vereinbaren wir vorab.');
 if(qty>=3)notes.push('Wir fragen deinen Staffelpreis an. Hier siehst du den regulären Preis.');
 one('#qnote').textContent=notes.join(' ');
}
function step(n){
 one('#first').hidden=n!==1;one('#second').hidden=n!==2;
 one('#step').textContent='Schritt '+n+' von 2';one('#reqtitle').firstChild.nodeValue=n===1?'Deine Anfrage':'Kontakt wählen';
 one('#copy span').textContent='Text kopieren';dialog.scrollTop=0;
}
function openOrder(id){
 const selection=id==='menge'?(previousChoice||'premium'):id||page||previousChoice||'premium';
 if(id==='karte')target.value=cardPlatform;
 if(id==='menge')amount.value=Math.max(compareQty,Number(amount.value)||0,3);
 if(selection==='papagei'&&page==='papagei'){
  variant.selectedIndex=variantIndex;target.value=displayGoal;
 }
 design.value=selection;step(1);updatePrice();dialog.showModal();dialog.scrollTop=0;
}
all('[data-order]').forEach(b=>b.onclick=()=>{
 if(b.closest('.price-grid')){
  amount.value=compareQty;
  audit.checked=false;
 }
 openOrder(b.dataset.order);
});
all('dialog').forEach(d=>{
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 d.querySelector('[data-dismiss]').onclick=()=>d.close();
});
dialog.addEventListener('close',()=>previousChoice=design.value);
all('[data-count]').forEach(b=>b.onclick=()=>{amount.value=Math.min(999,Math.max(1,Math.floor(+amount.value||1)+Number(b.dataset.count)));updatePrice()});
form.addEventListener('input',updatePrice);form.addEventListener('change',updatePrice);
one('#edit').onclick=()=>{step(1);design.focus({preventScroll:true})};
form.onsubmit=e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const m=current(),qty=Number(amount.value);
 const lines=m.card?['Hallo PHINIX.MEDIA,','','ich möchte ein unverbindliches Angebot für '+qty+(qty===1?' NFC-Karte':' NFC-Karten')+' erhalten.','Ausführung: '+printSelect.value]:['Hallo PHINIX.MEDIA,','','ich möchte ein unverbindliches Angebot für '+qty+' NFC-Aufsteller erhalten.','Modell: '+m.name+' ('+m.pack+')'];
 if(m.id==='papagei')lines.push('Motiv: '+variant.value);
 lines.push('Ziel: '+target.value);
 if(extra())lines.push('Mit Google-Profil-Check für einen Standort (+79 € einmalig)');
 lines.push('Stückpreis '+m.pack+': '+money(m.price)+' netto');
 const subtotal=m.price*qty+extra();
 lines.push('Zwischensumme: '+money(subtotal)+' netto');
 lines.push('Versand (Deutschland): '+money(postage)+' netto');
 lines.push('Gesamt: '+money(totalWithShipping(subtotal))+' netto zzgl. MwSt.');
 lines.push('Lieferzeit: '+shipping.lead);
 if(m.pack==='Unikat')lines.push('Bitte stimmt den Umfang und die Korrekturen vorab mit mir ab.');
 const logo=window.phinixLogoLine?.();if(logo)lines.push(logo);
 if(company.value.trim())lines.push('Unternehmen: '+company.value.trim());
 if(note.value.trim())lines.push('Wünsche: '+note.value.trim());
 if(qty>=3)lines.push('Bitte nennt mir für diese Menge einen individuellen Staffelpreis.');
 lines.push('','Bitte sendet mir euer Angebot. Vielen Dank!');
 output.textContent=lines.join('\n');
 one('#whatsapp').href='https://wa.me/'+wa+'?text='+encodeURIComponent(output.textContent);
 one('#email').href='mailto:'+mail+'?subject='+encodeURIComponent(m.card?'Anfrage NFC-Karten · '+qty+' × '+target.value:'Anfrage NFC-Aufsteller · '+qty+' × '+m.name)+'&body='+encodeURIComponent(lines.join('\r\n'));
 step(2);one('#whatsapp').focus({preventScroll:true});
};
one('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(output.textContent);one('#copy span').textContent='Text kopiert'}
 catch{const range=document.createRange();range.selectNodeContents(output);getSelection().removeAllRanges();getSelection().addRange(range);one('#copy span').textContent='Text markiert – jetzt kopieren'}
};

