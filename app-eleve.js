/* app-eleve.js — version élève de « Lancers EPS » (portail MesAppsEPS Élève). Identifiant d'application : "lancers" (identique à la version professeur).
   Aucun réglage du barème ici : barème par défaut, ou barème reçu du professeur par QR code (EPS-L1, comme CréaTournoi). Ce barème est propre à cette application
   (localStorage « lancers_eleve_bareme_v1 »), indépendant de celui de la version professeur. Identification et sauvegarde via eleve-core.js (base locale « EPSEleves »). */
const APP_ID='lancers';
const $=s=>document.querySelector(s),esc=LS.esc;
document.getElementById('ver').textContent=APP_VERSION;
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('act'));b.classList.add('act');$('#'+b.dataset.t).classList.add('act');if(b.dataset.t==='t2')resultats()});

const KEY_E='lancers_eleve_bareme_v1',META_E='lancers_eleve_bareme_meta';
let BAR=LSTORE.charger(KEY_E);
let cur=null;
async function majEleve(){try{cur=await ELEVE.courant()}catch(e){cur=null}try{saisie.refresh()}catch(e){}}
document.addEventListener('eleve-change',async()=>{await majEleve();if($('#t2').classList.contains('act'))resultats()});

ELEVE.exigerSexe(); // barème différent filles / garçons : le sexe est obligatoire à l'identification
const saisie=LS.mount($('#saisie'),{
 getSx:()=>cur&&cur.sexe?(cur.sexe==='F'?'F':'G'):'',
 getBaremes:()=>BAR,isCustom:ep=>LSTORE.isCustom(BAR,ep),source:ep=>BAR[ep].source||null,
 provMsg:'⚠ Barème provisoire pour cette épreuve : la note n’est pas définitive, demande le barème officiel à ton professeur.',
 getWho:()=>({nom:cur?cur.prenom+' '+cur.nom.toUpperCase():'',classe:cur?cur.classe:'',ok:true}),
 saveLabel:'💾 Enregistrer mes résultats',
 onSave:async l=>{
  const e=await ELEVE.demander();await majEleve();
  if(e&&e.sexe&&l['Catégorie']!==LS.SX[e.sexe==='F'?'F':'G'])throw new Error('Ta catégorie vient d’être réglée sur « '+LS.SX[e.sexe==='F'?'F':'G']+' » : vérifie ton résultat puis enregistre à nouveau.');
  if(!e)throw new Error('Tu n’es pas identifié : rien n’a été enregistré. Utilise « Fiche PDF » ou identifie-toi.');
  const ok=await ELEVE.enregistrer(APP_ID,l);if(!ok)throw new Error('Enregistrement impossible : identifie-toi d’abord.');
  return `✅ Enregistré (${l['Épreuve']}, ${LS.fmt(l.Note_totale,1)}/20). Retrouve-le dans « Mes résultats ».`}
});

async function resultats(){
 await majEleve();let d={};try{d=await ELEVE.donnees()}catch(e){}
 LIG=(d[APP_ID]||[]).slice();bilanMaj();const ls=(d[APP_ID]||[]).slice().sort((a,b)=>String(b.Date).localeCompare(String(a.Date)));
 $('#rTb').innerHTML=ls.map(l=>`<tr><td>${esc(String(l.Date||'').split('-').reverse().join('/'))}</td><td>${esc(l['Épreuve'])}</td><td>${esc(l['Catégorie']||'')}</td><td>${LS.fmt(l.Meilleur_m)}</td><td>${LS.fmt(l.M3_m)}</td><td>${l['Prévision_m']!=null?LS.fmt(l['Prévision_m']):'–'}</td><td><b>${LS.fmt(l.Note_totale,1)}</b></td></tr>`).join('')
  ||`<tr><td colspan="7">${cur?'Aucune saisie pour le moment.':'Identifie-toi (onglet Saisie) pour enregistrer et retrouver tes résultats.'}</td></tr>`;
 $('#rSum').textContent=ls.length?`${ls.length} saisie(s) enregistrée(s) sur cet appareil.`:'';
}
/* ───── Bilan de séance → QR code pour le professeur ───── */
let LIG=[];
function bilanMaj(){const D=BILAN.dates(LIG),sel=$('#bDate'),old=sel.value;
 sel.innerHTML=D.map(d=>`<option value="${esc(d)}">${esc(d.split('-').reverse().join('/'))}${d===LS.today()?' (aujourd’hui)':''}</option>`).join('');if(D.includes(old))sel.value=old;
 $('#bQR').disabled=!D.length;bilanInfo()}
function bilanInfo(){const d=$('#bDate').value,L=d?BILAN.dujour(LIG,d):[];
 $('#bInfo').textContent=L.length?L.map(([i,l])=>`${l['Épreuve']} : M3 ${LS.fmt(l.M3_m)} m`+(l['Prévision_m']?` · prévu ${LS.fmt(l['Prévision_m'])} m`:' · sans prévision')).join('  |  '):'Enregistre d’abord une saisie (onglet Saisie).'}
$('#bDate').onchange=bilanInfo;
$('#bQR').onclick=()=>{if(!cur)return;const t=BILAN.encoder(cur,$('#bDate').value,LIG);if(!t)return;
 const code=QRT.pack(t),ov=document.createElement('div');ov.className='qr-ov';
 ov.innerHTML=`<div class="qr-box"><h3>Mon bilan du ${esc($('#bDate').value.split('-').reverse().join('/'))}</h3><p style="margin:0;color:#333">${esc(cur.prenom+' '+cur.nom.toUpperCase())}${cur.classe?' · '+esc(cur.classe):''} — montre ce QR à ton professeur.</p><div class="qrbig"></div>
  <details><summary>Code texte (si le professeur n’a pas de caméra)</summary><div class="code">${esc(code)}</div><div class="qr-row" style="margin-top:8px"><button class="btn" data-q="copy">Copier le code</button></div></details>
  <button class="btn b" data-q="close">Fermer</button></div>`;
 document.body.appendChild(ov);const anim=QRT.mount(ov.querySelector('.qrbig'),t,{taille:300});
 ov.addEventListener('click',async e=>{const b=e.target.closest('[data-q]');if(e.target===ov||(b&&b.dataset.q==='close')){anim.stop();return ov.remove()}
  if(b&&b.dataset.q==='copy'){try{await navigator.clipboard.writeText(code);b.textContent='✅ Copié'}catch(x){b.textContent='Copie impossible : sélectionne le code'}}})};
function msg(t,ok){const m=$('#rMsg');m.className='rgpd '+(ok?'ok':'ko');m.textContent=t}
$('#rExp').onclick=async()=>{try{await ELEVE.exporter([APP_ID]);msg('✅ Fichier exporté : remets-le à ton professeur.',true)}catch(e){msg('❌ '+(e&&e.message||e),false)}};
$('#rClr').onclick=async()=>{if(!confirm('Effacer toutes tes saisies « Lancers » sur cet appareil ?\n(Pense à exporter ton fichier avant.)'))return;
 try{const ok=await ELEVE.effacerApp(APP_ID);msg(ok?'Saisies effacées.':'Rien à effacer.',ok);resultats()}catch(e){msg('❌ '+(e&&e.message||e),false)}};

/* ───── Barème reçu du professeur par QR code (ou code collé) ───── */
const meta=()=>{try{return JSON.parse(localStorage.getItem(META_E)||'null')}catch(e){return null}};
function bareInfo(){const el=$('#bareInfo'),cust=LANCERS.EPREUVES.filter(ep=>LSTORE.isCustom(BAR,ep)),m=meta();
 el.textContent=cust.length?`Barème du professeur : ${cust.map(ep=>BAR[ep].nom).join(', ')}${m&&m.at?' (reçu le '+new Date(m.at).toLocaleDateString('fr-FR')+')':''}. Les autres épreuves utilisent le barème par défaut.`
  :'Barème par défaut. Ton professeur peut t’envoyer un barème précis : scanne son QR code.';
 $('#bareReset').hidden=!cust.length}
function bareMsg(t,ok){const m=$('#bareMsg');m.className='rgpd '+(ok?'ok':'ko');m.textContent=t}
function barRecu(txt){try{const r=LSTORE.decoder(txt,BAR);BAR=r.b;const ok=LSTORE.sauver(BAR,KEY_E);
  try{localStorage.setItem(META_E,JSON.stringify({t:r.t,at:Date.now()}))}catch(e){}
  saisie.refresh();bareInfo();
  const noms=ep=>r.eps.filter(x=>r.defaut.includes(x)===(ep==='d')).map(x=>BAR[x].nom).join(', ');
  bareMsg('✅ Barème reçu'+(noms('c')?' : '+noms('c'):'')+(noms('d')?' · remis par défaut : '+noms('d'):'')+'.'+(ok?'':' ⚠ Non conservé : le stockage du navigateur est indisponible.'),ok)}
 catch(e){bareMsg('❌ '+(e&&e.message||e),false)}}
$('#bareScan').onclick=()=>QRT.scan('Scanner le QR du professeur',barRecu);
$('#bareReset').onclick=()=>{if(!confirm('Revenir au barème par défaut ?'))return;BAR=LSTORE.defaut();try{localStorage.removeItem(KEY_E);localStorage.removeItem(META_E)}catch(e){}saisie.refresh();bareInfo();bareMsg('Barème par défaut rétabli.',true)};
bareInfo();

(async()=>{await majEleve();ELEVE.bandeau($('#bandeau'));
 if((!cur&&!ELEVE.sansIdentification())||(cur&&!cur.sexe))ELEVE.demander();
 resultats()})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
