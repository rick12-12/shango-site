// SHANGO - scripts (sections, contenu admin, menu, animations, médias, BIDAF)
const files=[['menu.html','site-menu'],['accueil.html','section-accueil'],['services.html','section-services'],['galerie.html','section-galerie'],['programme.html','section-programme'],['staff.html','section-staff'],['bidaf.html','section-bidaf'],['soirees.html','section-soirees'],['footer.html','site-footer'],['whatsapp.html','site-whatsapp']];
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const defaults = {
  accueil:{brand:"SHANGO Lumière",title:"L'école de référence Afro-latine à Cotonou",dances:"Salsa - Urban Kiz - Kizomba - Konpa - Bachata - Semba - Cha-Cha",signature:"Là où la nuit prend feu",video:"assets/videos/accueil.mp4"},
  galerie:{title:"Nos moments forts",description:"Revivez l’énergie SHANGO en images.",images:["assets/images/galerie/galerie-1.jpg","assets/images/galerie/galerie-2.jpg","assets/images/galerie/galerie-3.jpg","assets/images/galerie/galerie-4.jpg"]},
  staff:{title:"Notre Staff",description:"Une équipe passionnée à votre service qui vous accompagne sur la piste.",members:[
    {name:"Nom Prénom",role:"Rôle",photo:"assets/images/staff/staff-1.jpg"},{name:"Nom Prénom",role:"Rôle",photo:"assets/images/staff/staff-2.jpg"},
    {name:"Nom Prénom",role:"Rôle",photo:"assets/images/staff/staff-3.jpg"},{name:"Nom Prénom",role:"Rôle",photo:"assets/images/staff/staff-4.jpg"}
  ]},
  bidaf:{smallTitle:"BIDAF - SHANGO",title:"Benin International Dance Festival",dateText:"29 Mars au 04 Avril 2027",start:"2027-03-29T00:00:00+01:00",end:"2027-04-04T23:59:59+01:00",beforeText:"13e édition terminée - 14e édition à venir.",duringText:"14e édition en cours",afterLine1:"14e édition terminée",afterLine2:"15e édition à venir",billetterie:"Billetterie et réservation disponibles dès janvier.",video:"assets/videos/bidaf.mp4"},
  soirees:{title:"Soirées Nomades",description:"Rencontres • Musique • Culture • Ville • Réseautage • Nightlife",items:[{title:"Bientôt",photo:"assets/images/soirees/soiree-1.jpg"},{title:"Bientôt",photo:"assets/images/soirees/soiree-2.jpg"}]},
  site:{logo:"assets/logo/logo-shango.jpg"}
};
const merge=(base,over)=>{ if(Array.isArray(base)) return Array.isArray(over)?over:base; if(base&&typeof base==='object'){const out={...base}; if(over&&typeof over==='object') for(const k of Object.keys(base)) out[k]=k in over?merge(base[k],over[k]):base[k]; return out;} return over??base; };

function applyContent(c){
  // Logo
  if(c.site?.logo) $$('.brand img, link[rel="icon"]').forEach(el=>{ if(el.tagName==='LINK') el.href=c.site.logo; else el.src=c.site.logo; });
  // Accueil
  const a=c.accueil||{};
  const ab=$('#accueil .small-title'); if(ab && a.brand) ab.textContent=a.brand;
  const at=$('#accueil .big-title'); if(at && a.title) at.textContent=a.title;
  const ad=$('.hero-dances'); if(ad && a.dances) ad.textContent=a.dances;
  const asig=$('.hero-signature'); if(asig && a.signature) asig.textContent=a.signature;
  setVideo('#accueil video', a.video);
  // Galerie
  const g=c.galerie||{};
  setText('#galerie .big-title', g.title); setText('#galerie .small-desc', g.description);
  $$('#galerie .galerie-item img').forEach((img,i)=>{ if(g.images?.[i]){ img.removeAttribute('src'); img.src=g.images[i]; img.closest('.galerie-item')?.classList.remove('missing'); }});
  // Staff
  const s=c.staff||{};
  setText('#staff .big-title', s.title); setText('#staff .small-desc', s.description);
  $$('#staff .staff-card').forEach((card,i)=>{ const m=s.members?.[i]; if(!m) return;
    const img=card.querySelector('img'); if(img && m.photo){ img.src=m.photo; img.alt=`${m.name||''} - ${m.role||''}`; card.querySelector('.staff-photo')?.classList.remove('missing'); }
    setTextIn(card,'h3',m.name); setTextIn(card,'p',m.role);
  });
  // BIDAF
  const b=c.bidaf||{};
  setText('#bidaf .small-title', b.smallTitle); setText('#bidaf .big-title', b.title);
  setText('#bidaf-date', b.dateText);
  const beforeP=$('#bidaf-before p'); if(beforeP && b.beforeText) beforeP.textContent=b.beforeText;
  const duringP=$('#bidaf-during .status-line'); if(duringP && b.duringText) duringP.textContent=b.duringText;
  const afterLines=$$('#bidaf-after .status-line'); if(afterLines[0] && b.afterLine1) afterLines[0].textContent=b.afterLine1; if(afterLines[1] && b.afterLine2) afterLines[1].textContent=b.afterLine2;
  setText('.bidaf-billetterie', b.billetterie);
  setVideo('#bidaf video', b.video);
  initBidaf(b);
  // Soirees
  const so=c.soirees||{};
  setText('#soirees .big-title', so.title); setText('#soirees .small-desc', so.description);
  $$('#soirees .soiree-card').forEach((card,i)=>{ const it=so.items?.[i]; if(!it) return;
    const img=card.querySelector('img'); if(img && it.photo){ img.src=it.photo; img.alt=`Soirée Nomade - ${it.title||'Bientôt'}`; card.querySelector('.soiree-photo')?.classList.remove('missing'); }
    setTextIn(card,'h3',it.title);
  });
  markMissing();
}

function setText(sel,val){ const el=$(sel); if(el && val!=null) el.textContent=val; }
function setTextIn(root,sel,val){ const el=root.querySelector(sel); if(el && val!=null) el.textContent=val; }
function setVideo(sel,src){ if(!src) return; const v=$(sel); if(!v) return; const s=v.querySelector('source'); if(s){ s.dataset.src=src; s.src=src; } v.load(); v.play().catch(()=>{}); }
function showPreviewBanner(){
  const b=document.createElement('div');
  b.style.cssText='position:fixed;left:12px;bottom:12px;z-index:3000;background:#ff9d00;color:#000;padding:10px 12px;border-radius:10px;font:600 13px/1.3 Arial;box-shadow:0 8px 24px rgba(0,0,0,.35)';
  b.textContent='Aperçu admin (non publié)';
  document.body.appendChild(b);
}
function markMissing(){
  $$('.galerie-item img,.soiree-photo img,.staff-photo img').forEach(img=>{
    const wrap=img.closest('.galerie-item,.soiree-photo,.staff-photo'); if(!wrap) return;
    const mark=()=>{ if(img.complete && !img.naturalWidth) wrap.classList.add('missing'); };
    mark(); img.addEventListener('error',mark,{once:true}); img.addEventListener('load',()=>wrap.classList.remove('missing'));
  });
}

let bidafTimer;
function initBidaf(b){
  const countdown=$('#bidaf-countdown'), date=$('#bidaf-date'), before=$('#bidaf-before'), during=$('#bidaf-during'), after=$('#bidaf-after');
  if(!countdown) return;
  if(bidafTimer) clearInterval(bidafTimer);
  const start=new Date(b.start||defaults.bidaf.start).getTime(), end=new Date(b.end||defaults.bidaf.end).getTime();
  const m=$('#cd-months'), w=$('#cd-weeks'), d=$('#cd-days');
  const tick=()=>{
    const now=Date.now();
    const show=(el,on)=>el?.classList.toggle('hidden',!on);
    if(now>end){ show(before,false); show(date,false); show(countdown,false); show(during,false); show(after,true); return; }
    if(now>=start){ show(before,false); show(date,false); show(countdown,false); show(during,true); show(after,false); return; }
    show(before,true); show(date,true); show(countdown,true); show(during,false); show(after,false);
    let diff=start-now; const day=86400000, week=7*day, month=30.44*day;
    const mm=Math.floor(diff/month); diff-=mm*month; const ww=Math.floor(diff/week); diff-=ww*week; const dd=Math.floor(diff/day);
    if(m) m.textContent=mm; if(w) w.textContent=ww; if(d) d.textContent=dd;
  };
  tick(); bidafTimer=setInterval(tick,60000);
}

(async()=>{
  for(const [file,id] of files){
    try{const r=await fetch(file); if(!r.ok) throw 0; document.getElementById(id).innerHTML=await r.text();}
    catch{document.getElementById(id).innerHTML=`<p style="padding:16px;color:#c00">Impossible de charger ${file}. Ouvrir via un serveur local.</p>`;}
  }

  // Contenu admin (Netlify Blobs) avec fallback local
  let content = defaults;
  try {
    const local = await fetch('data/content.json').then(r=>r.ok?r.json():null).catch(()=>null);
    content = merge(defaults, local||{});
    const preview = new URLSearchParams(location.search).get('preview')==='1';
    if (preview) {
      const draft = JSON.parse(localStorage.getItem('shango_preview_content')||'null');
      if (draft) { content = merge(defaults, draft); showPreviewBanner(); }
    } else {
      const remote = await fetch('/.netlify/functions/content-get').then(r=>r.ok?r.json():null).catch(()=>null);
      if(remote?.ok && remote.content) content = merge(defaults, remote.content);
    }
  } catch {}
  applyContent(content);

  // Menu
  $$('.nav-link').forEach(link=>link.addEventListener('click',e=>{
    if(link.dataset.scrollTo==='whatsapp-float'){e.preventDefault();$('#whatsapp-float')?.scrollIntoView({behavior:'smooth',block:'center'});}
    else if(link.dataset.section){$$('.nav-link[data-section]').forEach(l=>l.classList.remove('active'));link.classList.add('active');}
  }));

  // Menu actif au scroll
  const spy=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting) $$('.nav-link[data-section]').forEach(l=>l.classList.toggle('active',l.dataset.section===e.target.id));
  }),{threshold:.35});
  ['accueil','programme','services','staff','soirees','bidaf','galerie'].forEach(id=>{const el=document.getElementById(id); if(el) spy.observe(el);});

  // Animations au scroll
  const rev=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');rev.unobserve(e.target);}}),{threshold:.15});
  $$('.reveal').forEach(el=>rev.observe(el));

  // Lightbox (zoom images)
  const box=$('#lightbox'), boxImg=$('#lightbox-img');
  if(box&&boxImg){
    const close=()=>{box.classList.remove('open');box.setAttribute('aria-hidden','true');boxImg.src='';};
    document.addEventListener('click',e=>{
      const t=e.target.closest('[data-lightbox]');
      if(t){const i=t.querySelector('img')||t; if(i.src&&i.complete&&i.naturalWidth>0){boxImg.src=i.currentSrc||i.src; boxImg.alt=i.alt||'Aperçu'; box.classList.add('open'); box.setAttribute('aria-hidden','false');}}
      if(e.target===box||e.target.closest('.lightbox-close')) close();
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape') close();});
  }

  // Lazy loading vidéos (fallback pour vidéos non gérées par contenu)
  $$('video[data-lazy]').forEach(v=>{
    const s=v.querySelector('source[data-src]');
    if(s && !s.src) { /* attend applyContent/setVideo */ }
  });
})();
