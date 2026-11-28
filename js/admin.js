const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const form = $('#admin-form');
const loginBox = $('#login-box');
const loginMsg = $('#login-msg');
const saveMsg = $('#save-msg');
let content = null;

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

const pass = () => sessionStorage.getItem('shango_admin_pw') || '';
const setMsg = (el, text, type='') => { el.textContent=text; el.className='msg'+(type?' '+type:''); };
const getPath = (obj, path) => path.split('.').reduce((o,k)=> (o==null?undefined:o[k]), obj);
const setPath = (obj, path, val) => { const ks=path.split('.'); let o=obj; ks.slice(0,-1).forEach(k=>{ if(o[k]==null||typeof o[k]!=='object') o[k]={}; o=o[k]; }); o[ks.at(-1)] = val; };
const merge = (base, over) => {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base==='object') { const out={...base}; if(over&&typeof over==='object') for(const k of Object.keys(base)) out[k]=k in over?merge(base[k],over[k]):base[k]; return out; }
  return over ?? base;
};

function renderDynamic() {
  const staff = $('#staff-fields'); staff.innerHTML='';
  content.staff.members.forEach((m,i)=>{
    staff.insertAdjacentHTML('beforeend', `<div class="item"><h3>Staff ${i+1}</h3>
      <label>Nom<input name="staff.members.${i}.name"></label>
      <label>Rôle<input name="staff.members.${i}.role"></label>
      <label>Photo<input name="staff.members.${i}.photo"></label>
      <label>Uploader photo<input type="file" data-upload="staff.members.${i}.photo" accept="image/*"></label></div>`);
  });
  const so = $('#soirees-fields'); so.innerHTML='';
  content.soirees.items.forEach((it,i)=>{
    so.insertAdjacentHTML('beforeend', `<div class="item"><h3>Soirée ${i+1}</h3>
      <label>Titre<input name="soirees.items.${i}.title"></label>
      <label>Photo<input name="soirees.items.${i}.photo"></label>
      <label>Uploader photo<input type="file" data-upload="soirees.items.${i}.photo" accept="image/*"></label></div>`);
  });
}

function fillForm() {
  $$('input[name]').forEach(inp => { const v=getPath(content, inp.name); inp.value = v ?? ''; });
}

function readForm() {
  $$('input[name]').forEach(inp => setPath(content, inp.name, inp.value));
}

async function api(path, opts={}) {
  const headers = { ...(opts.headers||{}), 'Authorization': `Bearer ${pass()}` };
  if (opts.body && !(opts.body instanceof FormData)) headers['Content-Type']='application/json';
  const r = await fetch(path, { ...opts, headers });
  const data = await r.json().catch(()=>({ok:false,error:'Réponse invalide'}));
  if (!r.ok || data.ok===false) throw new Error(data.error || 'Erreur serveur');
  return data;
}

async function loadContent() {
  setMsg(saveMsg,'Chargement...');
  try {
    const local = await fetch('data/content.json').then(r=>r.ok?r.json():defaults).catch(()=>defaults);
    const base = merge(defaults, local);
    const remote = await api('/.netlify/functions/content-get');
    content = merge(base, remote.content || {});
    renderDynamic(); fillForm(); bindUploads();
    setMsg(saveMsg,'Contenu chargé.','ok');
  } catch(e) { setMsg(saveMsg, 'Erreur: '+e.message, 'err'); }
}

function bindUploads() {
  $$('input[type=file][data-upload]').forEach(inp => {
    inp.onchange = async () => {
      const file = inp.files?.[0]; if (!file) return;
      const path = inp.dataset.upload;
      if (file.size > 4.5 * 1024 * 1024) {
        setMsg(saveMsg, `Fichier volumineux (${(file.size/1024/1024).toFixed(1)} Mo). Les uploads > ~4.5 Mo peuvent échouer via Netlify Functions. Compresse la vidéo MP4 ou utilise un fichier plus léger.`, 'err');
        inp.value=''; return;
      }
      setMsg(saveMsg, `Upload ${file.name}...`);
      try {
        const dataBase64 = await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result).split(',')[1]); fr.onerror=rej; fr.readAsDataURL(file); });
        const key = `uploads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
        const out = await api('/.netlify/functions/upload', { method:'POST', body: JSON.stringify({ key, contentType:file.type||'application/octet-stream', dataBase64 }) });
        const target = $(`input[name="${path}"]`); if (target) target.value = out.url;
        setMsg(saveMsg, `Upload terminé: ${file.name}`, 'ok');
      } catch(e) { setMsg(saveMsg, 'Upload erreur: '+e.message + ' (vidéos volumineuses: limite Netlify)', 'err'); }
      inp.value='';
    };
  });
}

$('#login-btn').addEventListener('click', async () => {
  const pw = $('#password').value.trim();
  if (!pw) return setMsg(loginMsg,'Mot de passe requis.','err');
  sessionStorage.setItem('shango_admin_pw', pw);
  setMsg(loginMsg,'Connexion...');
  try {
    await api('/.netlify/functions/content-save', { method:'POST', body: JSON.stringify({ check:true }) });
    loginBox.classList.add('hidden'); form.classList.remove('hidden');
    await loadContent();
  } catch(e) { setMsg(loginMsg,'Mot de passe incorrect ou erreur: '+e.message,'err'); }
});

$('#reload-btn').addEventListener('click', loadContent);

$('#preview-btn').addEventListener('click', () => {
  readForm();
  localStorage.setItem('shango_preview_content', JSON.stringify(content));
  window.open('index.html?preview=1', '_blank');
  setMsg(saveMsg, 'Aperçu ouvert (brouillon non publié).', 'ok');
});

function validate() {
  const s = Date.parse(content.bidaf?.start), e = Date.parse(content.bidaf?.end);
  if (!s || !e) return 'Dates BIDAF invalides. Utilise le format ISO, ex: 2027-03-29T00:00:00+01:00';
  if (e < s) return 'La date de fin BIDAF doit être après la date de début.';
  return '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault(); readForm();
  const err = validate();
  if (err) return setMsg(saveMsg, err, 'err');
  setMsg(saveMsg,'Publication...');
  try { await api('/.netlify/functions/content-save', { method:'POST', body: JSON.stringify({ content }) }); setMsg(saveMsg,'Publié. Les visiteurs verront les changements après rechargement.','ok'); }
  catch(e){ setMsg(saveMsg,'Erreur publication: '+e.message,'err'); }
});

if (pass()) { loginBox.classList.add('hidden'); form.classList.remove('hidden'); loadContent(); }
