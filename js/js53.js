/* ---------- Alternativen im Lager vorschlagen und nach Freigabe ersetzen (js53) ----------
   Nur Vorschläge. Die Zutat ändert sich erst, wenn der Nutzer eine Alternative bestätigt. Rückgängig im Editor möglich.
   Quellen: 1 Regeln (RZALT_REGELN, erweiterbar), 2 Sonjas Tauschstoff-Liste (i.alt / TBS.sn), 3 gleiche Katalog-Kategorie. */
const RZALT_REGELN=[['xanthan','guarkern'],['zitronensaure','milchsaure']];
{const st=document.createElement('style');st.textContent=`.ralt{display:block;font-size:.74rem;font-weight:600;color:#C2570C;margin-top:2px}.ralt.sw{font-weight:400}.ralt u{text-decoration:underline}
.ra-r small{display:block;color:var(--sub);font-size:.78rem;margin-top:2px}.ra-w{color:#C2570C;font-size:.82rem;margin-top:6px}`;document.head.appendChild(st)}
let RZAV=false;const rzAltZ=(pi,zi)=>RZAV?rzVer(rzGet(RC.id),RC.ver).d.phasen[pi].z[zi]:RE.d.phasen[pi].z[zi];
const rzAltDB=()=>S.alts||(S.alts={});
const rzAltKeyOf=n=>FOLD(String(n).split('|')[0]);
const rzAltNames=sp=>String(sp).split('|').map(x=>FOLD(x.trim())).filter(Boolean);
const rzAltMatch=(nm,sp)=>{const f=FOLD(nm);return !!f&&rzAltNames(sp).some(n=>f===n||(n.length>=5&&f.includes(n))||(f.length>=5&&n.includes(f)))};
function rzAltMissing(z){const i=rzItem(z);if(!i)return !/^(wasser|aqua|dest|h2o|h₂o)/i.test(z.name||'');const h=rzHave(z);return h.k==='ok'&&h.g<=0}
/* Reihenfolge: eigene Alternativliste (S.alts, auch Sonjas vorbefüllte), feste Regeln, zuletzt nur gleiche Kategorie (schwach). Menge im Lager spielt keine Rolle. */
/* vorbefüllte Einträge (Sonjas Öl-Tabelle) gelten nur für ätherische Öle: Aromen, Duftöle, Mazerate, Hydrolate, Wildrose u. ä. ausschließen */
const RZALT_NOT=/aroma|duft|mazerat|hydrolat|wasser|wildrose|hagebutt|rosenweihrauch|indicum|extrakt|butter/i;
function rzAltEntries(nm){return Object.keys(rzAltDB()).map(k=>S.alts[k]).filter(e=>e&&rzAltMatch(nm,e.von)&&!(e.tb&&!e.ed&&RZALT_NOT.test(nm)))}
function rzAlts(z){if(!z||!rzAltMissing(z))return [];const own=rzItem(z);const nm=rzName(z);const fn=FOLD(nm);const out=[];const add=(i,why)=>{if(!i||i===own||out.some(o=>o.i===i))return;out.push({i,why})};
rzAltEntries(nm).forEach(e=>(e.zu||[]).forEach(sp=>S.items.forEach(i=>{if(rzAltMatch(i.name,sp)&&!(e.tb&&!e.ed&&RZALT_NOT.test(i.name)))add(i,e.tb&&!e.ed?'Sonjas Liste':'Eigene Liste')})));
RZALT_REGELN.forEach(g=>{if(g.some(k=>fn.includes(k)))S.items.forEach(i=>{const f=FOLD(i.name);if(g.some(k=>!fn.includes(k)&&f.includes(k)))add(i,'Regel')})});
const k=rzKatOf(z);if(k&&!k.s){const n0=out.length;S.items.filter(i=>(i.kat||(i.cid&&CM[i.cid]&&CM[i.cid].k))===k.k).slice(0,40).forEach(i=>{if(out.length-n0<3)add(i,'Nur gleiche Kategorie')})}
return out}
const rzAltQ=k=>encodeURIComponent(k);
function rzAltEnsure(nm){const e=rzAltEntries(nm)[0];if(e)return rzAltKeyOf(e.von);const k=rzAltKeyOf(nm);rzAltDB()[k]={von:nm,zu:[],ed:1};return k}
function rzAltEdit(kq,back){const k=decodeURIComponent(kq);const e=rzAltDB()[k];if(!e)return;RZALTBK=back||RZALTBK;
openSheet(`<h2 class="nm">Alternativen für ${esc(String(e.von).split('|')[0])}</h2><div class="s" style="margin-bottom:6px">Deine Liste gilt für alle Rezepte. Es sind nur Vorschläge, der Tausch braucht immer deine Bestätigung.</div>`+
((e.zu||[]).length?e.zu.map((n,x)=>`<div class="row"><div class="t"><b class="nm">${esc(String(n).split('|')[0])}</b></div><button class="ib" style="width:40px;height:40px" data-click="rzAltDel" data-click-a0="${kq}" data-click-a1="${x}" aria-label="Entfernen">${ic('trash','var(--err)',20)}</button></div>`).join(''):'<div class="s" style="margin:8px 0">Noch keine Alternativen eingetragen.</div>')+
`<div class="btns" style="margin-top:12px"><button class="btn sec" data-click="rzAltPick" data-click-a0="${kq}">+ Alternative hinzufügen</button>${RZALTBK?`<button class="btn sec" ${CA(RZALTBK)}>Zurück</button>`:''}</div>${e.tb&&!e.ed?'<div class="hint" style="margin-top:10px">Vorbefüllt aus Sonjas Notizen (Testbestand).</div>':''}`)}
let RZALTBK='';
function rzAltDel(kq,x){const e=rzAltDB()[decodeURIComponent(kq)];if(!e)return;e.zu.splice(x,1);e.ed=1;save();rzAltEdit(kq)}
function rzAltPick(kq){openSheet(`<h2>Alternative hinzufügen</h2><label class="fld"><span>Rohstoff suchen</span><input id="raq" autocomplete="off" data-input="rzAltPickList" data-input-a0="${kq}" placeholder="Name"></label><div id="ral"></div>`);rzAltPickList(kq);setTimeout(()=>{const e=document.getElementById('raq');if(e)e.focus()},60)}
function rzAltPickList(kq){const q=FOLD(val('raq'));const own=S.items.filter(i=>!q||FOLD(i.name).includes(q)).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,30);const have=new Set(own.map(i=>FOLD(i.name)));
const cat=q?CAT.filter(c=>FOLD(c.n).includes(q)&&!have.has(FOLD(c.n))).slice(0,10):[];const t=val('raq').trim();
const row=(n,s)=>`<div class="row" data-click="rzAltAdd_decodeURIComponent" data-click-a0="${kq}" data-click-a1="${encodeURIComponent(n)}"><div class="t"><b class="nm">${esc(n)}</b>${s?`<div class="s">${s}</div>`:''}</div></div>`;
const el=document.getElementById('ral');if(el)el.innerHTML=own.map(i=>row(i.name,'im Lager')).join('')+cat.map(c=>row(c.n,'Katalog')).join('')+(t&&!have.has(FOLD(t))?row(t,'Eigenen Namen verwenden'):'')}
function rzAltAdd(kq,n){const e=rzAltDB()[decodeURIComponent(kq)];if(!e)return;e.zu=e.zu||[];if(!e.zu.some(x=>FOLD(String(x).split('|')[0])===FOLD(n)))e.zu.push(n);e.ed=1;save();rzAltEdit(kq)}
function rzAltTag(pi,zi,z){if(z.sw)return `<small class="ralt sw" data-click="stopPropagation_rzAltUndo" data-click-a0="${pi}" data-click-a1="${zi}">ersetzt: ${esc(z.sw.von)} · <u>Zurück</u></small>`;
const n=rzAlts(z).length;return n?`<small class="ralt" data-click="stopPropagation_RZAV_rzAltOpen" data-click-a0="${pi}" data-click-a1="${zi}">Alternativen im Lager: ${n}</small>`:''}
function rzAltOpen(pi,zi){const z=rzAltZ(pi,zi);const L=rzAlts(z);if(!L.length){closeSheet();return}
openSheet(`<h2 class="nm">Alternativen für ${esc(rzName(z))}</h2><div class="s" style="margin-bottom:6px">Das sind nur Vorschläge. Im Rezept ändert sich erst etwas, wenn du eine Alternative bestätigst.</div>`+L.map(o=>{const h=rzHave({item:o.i.id});return `<div class="row ra-r" data-click="rzAltAsk" data-click-a0="${pi}" data-click-a1="${zi}" data-click-a2="${o.i.id}"><div class="t"><b class="nm">${esc(o.i.name)}</b><small>${o.why} · ${h.k==='ok'?'im Lager '+rzG(h.g)+' g':'im Lager, Menge unbekannt'}</small></div></div>`}).join('')+`<div class="btns" style="margin-top:10px"><button class="btn sec" data-click="rzAltEdit_rzAltOpen" data-click-a0="${rzAltQ(rzAltEnsure(rzName(z)))}" data-click-a1="${pi}" data-click-a2="${zi}">Liste für diese Zutat bearbeiten</button></div><div class="hint" style="margin-top:10px">Ob ein Tausch fachlich passt, prüfst du selbst. Mengen und Eigenschaften können sich ändern.</div>`)}
function rzAltAsk(pi,zi,id){const z=rzAltZ(pi,zi);const i=getI(id);if(!i)return;const h=rzHave({item:i.id});const low=h.k==='ok'&&z.g>0&&h.g<z.g;
openSheet(`<h2>Ersetzen?</h2><div class="nm" style="margin:6px 0"><b>${esc(rzName(z))}</b> wird durch <b>${esc(i.name)}</b> ersetzt.</div><div class="s">Die Menge bleibt ${z.g>0?rzG(z.g)+' g':'unverändert'}. ${RZAV?'Das Rezept öffnet sich dafür im Editor. Gespeichert wird erst, wenn du es als neue Version speicherst, bis dahin bleibt alles wie es ist.':'Du kannst den Tausch im Editor mit „Zurück“ rückgängig machen. Gespeichert wird erst, wenn du das Rezept speicherst.'}</div>${low?`<div class="ra-w">Im Lager sind nur ${rzG(h.g)} g.</div>`:''}
<div class="btns" style="margin-top:14px"><button class="btn" data-click="rzAltDo" data-click-a0="${pi}" data-click-a1="${zi}" data-click-a2="${id}">Ersetzen</button><button class="btn sec" data-click="rzAltOpen" data-click-a0="${pi}" data-click-a1="${zi}">Zurück</button></div>`)}
function rzAltDo(pi,zi,id){let z;const i=getI(id);if(!i)return;if(RZAV){const zid=rzAltZ(pi,zi).id,rid=RC.id,vn=RC.ver;RZAV=false;closeSheet();rzEdit(rid,vn);RE.d.phasen.forEach((p,qi)=>p.z.forEach((x,xi)=>{if(x.id===zid){pi=qi;zi=xi}}));z=RE.d.phasen[pi].z[zi];toast('Rezept im Editor geöffnet. Prüfe den Tausch und speichere.')}else z=RE.d.phasen[pi].z[zi];z.sw={von:rzName(z),item:z.item||'',cid:z.cid||'',name:z.name||''};z.item=i.id;z.cid=i.cid||'';z.name=i.name;RE.dirty=true;closeSheet();rzEd()}
function rzCalcRow_L2(c,pi,zi){let h=rzCalcRow_L1.apply(this,arguments);try{const x=c.rows.find(a=>a.pi===pi&&a.zi===zi);const n=x&&x.z?rzAlts(x.z).length:0;if(n){const k='id="rzs_'+pi+'_'+zi+'">';const a=h.indexOf(k);const e=a<0?-1:h.indexOf('</div>',a);if(e>0)h=h.slice(0,e+6)+`<small class="ralt" data-click="stopPropagation_RZAV_rzAltOpen_2" data-click-a0="${pi}" data-click-a1="${zi}">Alternativen im Lager: ${n}</small>`+h.slice(e+6)}}catch(e){}return h}
function rzAltUndo(pi,zi){const z=RE.d.phasen[pi].z[zi];if(!z.sw)return;z.item=z.sw.item;z.cid=z.sw.cid;z.name=z.sw.name;delete z.sw;RE.dirty=true;rzEd()}
function rzZMenu_L2(pi,zi){rzZMenu_L1.apply(this,arguments);try{const z=RE.d.phasen[pi].z[zi];const n=rzAlts(z).length;const sh=document.querySelector('#sheet .row, .sheet .row');if((n||rzAltMissing(z))&&sh&&!document.getElementById('rzalm')){const r=document.createElement('div');r.className='row';r.id='rzalm';r.onclick=()=>{RZAV=false;if(n)rzAltOpen(pi,zi);else rzAltEdit(rzAltQ(rzAltEnsure(rzName(z))),"closeSheet")};r.innerHTML=n?`<div class="t"><b>Alternativen im Lager (${n})</b><div class="s">Vorschläge, du bestätigst</div></div>`:`<div class="t"><b>Alternativen festlegen</b><div class="s">Eigene Liste für diese Zutat</div></div>`;sh.parentNode.insertBefore(r,sh);if(LANG!=='de'&&typeof trWalk==='function')trWalk(r)}}catch(e){}}
Object.assign(ACTIONS,{
  "rzAltDel":function(event,a){rzAltDel(a[0],V(a[1]))},
  "rzAltPick":function(event,a){rzAltPick(a[0])},
  "rzAltPickList":function(event,a){rzAltPickList(a[0])},
  "rzAltAdd_decodeURIComponent":function(event,a){rzAltAdd(a[0],decodeURIComponent(a[1]))},
  "stopPropagation_rzAltUndo":function(event,a){event.stopPropagation();rzAltUndo(V(a[0]),V(a[1]))},
  "stopPropagation_RZAV_rzAltOpen":function(event,a){event.stopPropagation();RZAV=false;rzAltOpen(V(a[0]),V(a[1]))},
  "rzAltAsk":function(event,a){rzAltAsk(V(a[0]),V(a[1]),a[2])},
  "rzAltEdit_rzAltOpen":function(event,a){rzAltEdit(a[0],'rzAltOpen('+a[1]+','+a[2]+')')},
  "rzAltDo":function(event,a){rzAltDo(V(a[0]),V(a[1]),a[2])},
  "rzAltOpen":function(event,a){rzAltOpen(V(a[0]),V(a[1]))},
  "stopPropagation_RZAV_rzAltOpen_2":function(event,a){event.stopPropagation();RZAV=true;rzAltOpen(V(a[0]),V(a[1]))}
});

