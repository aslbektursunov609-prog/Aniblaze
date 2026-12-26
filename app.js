const db=supabase.createClient(CONFIG.url,CONFIG.key),app=document.getElementById('app');
const GENRES=['Jangari','Sarguzasht','Komediya','Drama','Fantastika','Fentezi','Romantika','Dahshat','Sport','Detektiv'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const https=u=>{try{const x=new URL(u);return x.protocol==='https:'?x:null}catch{return null}};
const ok=r=>{if(r.error)throw r.error;return r.data};
const poster=a=>https(a.poster_url)?`<img loading="lazy" src="${esc(a.poster_url)}" alt="${esc(a.title)}">`:'<div class="ph"></div>';
const cards=l=>l.length?`<div class="grid">${l.map(a=>`<a class="card" href="#/a/${a.id}">${poster(a)}<div>${esc(a.title)}</div></a>`).join('')}</div>`:'<p class="muted">Hozircha anime topilmadi.</p>';
const list=async()=>ok(await db.from('anime').select('*').eq('published',true).order('created_at',{ascending:false}));
function video(u){const x=https(u);if(!x)return null;
 const h=x.hostname.replace('www.','');let id=h==='youtu.be'?x.pathname.slice(1):h==='youtube.com'?(x.searchParams.get('v')||x.pathname.split('/embed/')[1]):null;
 if(id&&/^[\w-]{11}$/.test(id))return `<iframe src="https://www.youtube-nocookie.com/embed/${id}" allow="fullscreen; encrypted-media" allowfullscreen></iframe>`;
 return /\.(mp4|webm)$/i.test(x.pathname)?`<video controls playsinline preload="metadata" src="${esc(x.href)}"></video>`:null}
const pages={
 async ''(){app.innerHTML=`<section class="hero"><h1>YOUR ANIME WORLD</h1><p class="muted">Sevimli animelaringiz bir joyda.</p></section><h2>Yangi qo‘shilganlar</h2>${cards((await list()).slice(0,12))}`},
 async anime(g){const l=await list(),n=g&&decodeURIComponent(g);app.innerHTML=`<h2>${esc(n||'Barcha animelar')}</h2>${cards(n?l.filter(a=>a.genres.includes(n)):l)}`},
 async search(){const l=await list();app.innerHTML=`<input id="q" type="search" placeholder="Anime nomini yozing"><div id="r">${cards(l)}</div>`;
  q.oninput=()=>r.innerHTML=cards(l.filter(a=>a.title.toLowerCase().includes(q.value.trim().toLowerCase())))},
 async genres(){app.innerHTML='<h2>Janrlar</h2>'+GENRES.map(g=>`<a class="chip" href="#/anime/${encodeURIComponent(g)}">${g}</a>`).join('')},
 async a(id){const a=ok(await db.from('anime').select('*,episodes(*)').eq('id',id).eq('published',true).single());
  const e=a.episodes.filter(x=>x.published).sort((x,y)=>x.number-y.number);
  app.innerHTML=`<div class="poster">${poster(a)}</div><h2>${esc(a.title)}</h2><p class="muted">${esc(a.genres.join(', '))}</p><p>${esc(a.description)}</p>${e.map(x=>`<a class="btn" href="#/watch/${x.id}">${x.number}-qism</a>`).join('')||'<p class="muted">Qismlar hali qo‘shilmagan.</p>'}`},
 async watch(id){const e=ok(await db.from('episodes').select('*,anime(title)').eq('id',id).single());
  app.innerHTML=`${video(e.video_url)||'<p class="row">Video manbasi mavjud emas.</p>'}<h2>${esc(e.anime.title)}, ${e.number}-qism</h2><p id="ve" class="muted"></p><a class="btn" href="#/a/${e.anime_id}">Barcha qismlar</a>`;
  const v=app.querySelector('video');if(v)v.onerror=()=>ve.textContent='Videoni ochib bo‘lmadi. Keyinroq urinib ko‘ring.'}
};
async function route(){const [,p='',id]=location.hash.split('/');app.innerHTML='<div class="spin"></div>';
 try{await(pages[p]||pages[''])(id)}catch(e){console.error(e);app.innerHTML='<p class="row">Ma’lumot yuklanmadi. Internetni tekshirib, sahifani yangilang.</p>'}}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route);
