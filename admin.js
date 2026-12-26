// Bu yerdagi tekshiruv faqat qulaylik uchun. Haqiqiy himoya: supabase.sql dagi RLS.
const isAdmin=async()=>(await db.rpc('is_admin')).data===true;
const fail=e=>alert('Xatolik: '+e.message);
pages.login=async()=>{app.innerHTML='<h2>Admin kirishi</h2><form id="f"><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Parol" required><button>Kirish</button></form>';
 f.onsubmit=async ev=>{ev.preventDefault();const {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(f)));
  if(error||!await isAdmin()){await db.auth.signOut();return alert('Kirish rad etildi.')}location.hash='#/admin'}};
pages.admin=async id=>{if(!await isAdmin()){location.hash='#/login';return}
 const l=ok(await db.from('anime').select('*,episodes(*)').order('created_at',{ascending:false}));
 const a=l.find(x=>x.id===id)||{title:'',description:'',genres:[],poster_url:'',episodes:[]};
 const files=(await db.storage.from('posters').list('',{limit:1000})).data||[];
 const mb=files.reduce((s,x)=>s+(x.metadata?.size||0),0)/1048576,eps=l.reduce((s,x)=>s+x.episodes.length,0);
 app.innerHTML=`<h2>Boshqaruv paneli</h2><p>Anime: ${l.length}, qismlar: ${eps}, posterlar: ${mb.toFixed(1)} MB / 1024 MB</p>
 ${mb>800||files.length>=1000?'<p class="row">Diqqat: poster xotirasi limitga yaqin bo‘lishi mumkin. Supabase → Usage ni tekshiring.</p>':''}
 <button id="out">Chiqish</button><a class="btn" href="#/admin">Yangi anime</a>
 <h3>${a.id?'Tahrirlash':'Anime qo‘shish'}</h3><form id="f"><input name="title" placeholder="Nomi" maxlength="150" required value="${esc(a.title)}"><textarea name="description" placeholder="Tavsif" rows="4" maxlength="3000">${esc(a.description)}</textarea>
 ${GENRES.map(g=>`<label class="c"><input type="checkbox" name="g" value="${g}" ${a.genres.includes(g)?'checked':''}>${g}</label>`).join('')}
 <input name="poster_url" type="url" placeholder="Poster manzili (https)" value="${esc(a.poster_url)}"><label>Yoki rasm yuklang (1 MB gacha)<input name="file" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <label class="c"><input type="checkbox" name="published" ${a.published?'checked':''}>E’lon qilish (Published)</label><button>Saqlash</button></form>
 ${a.id?`<h3>Qismlar</h3>${a.episodes.sort((x,y)=>x.number-y.number).map(e=>`<div class="row">${e.number}-qism (${e.published?'Published':'Draft'})<button data-edit="${e.id}">Tahrirlash</button><button data-del="${e.id}">O‘chirish</button></div>`).join('')}
 <form id="ef"><input type="hidden" name="id"><input name="number" type="number" min="1" placeholder="Qism raqami (tartib)" required><input name="video_url" type="url" placeholder="YouTube yoki .mp4/.webm havola" required>
 <label class="c"><input type="checkbox" required>Bu videodan foydalanish huquqim bor</label><label class="c"><input type="checkbox" name="published">Published</label><button>Qismni saqlash</button></form>`:''}
 <h3>Ro‘yxat</h3>${l.map(x=>`<div class="row">${esc(x.title)} (${x.published?'Published':'Draft'})<a class="btn" href="#/admin/${x.id}">Tahrirlash</a><button data-rm="${x.id}">O‘chirish</button></div>`).join('')}`;
 out.onclick=async()=>{await db.auth.signOut();location.hash='#/'};
 f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('button');b.disabled=true;try{
  const d=new FormData(f),file=d.get('file');let url=d.get('poster_url').trim();
  if(url&&!https(url))throw Error('Poster manzili https bo‘lishi kerak');
  if(file.size){if(file.size>1048576)throw Error('Rasm 1 MB dan katta');const n=crypto.randomUUID();ok(await db.storage.from('posters').upload(n,file));url=db.storage.from('posters').getPublicUrl(n).data.publicUrl}
  const row={title:d.get('title').trim(),description:d.get('description'),genres:d.getAll('g'),poster_url:url,published:d.has('published')};
  const s=ok(await(a.id?db.from('anime').update(row).eq('id',a.id):db.from('anime').insert(row)).select().single());
  await drop(a.poster_url,url);alert('Saqlandi');a.id?route():location.hash='#/admin/'+s.id}catch(e){fail(e);b.disabled=false}};
 if(a.id)ef.onsubmit=async ev=>{ev.preventDefault();const d=new FormData(ef),url=d.get('video_url').trim();
  if(!video(url))return alert('Faqat YouTube yoki https .mp4/.webm havola.');
  const row={anime_id:a.id,number:+d.get('number'),video_url:url,published:d.has('published')};
  const {error}=await(d.get('id')?db.from('episodes').update(row).eq('id',d.get('id')):db.from('episodes').insert(row));error?fail(error):route()};
 app.onclick=async ev=>{const {edit,del,rm}=ev.target.dataset;
  if(edit){const e=a.episodes.find(x=>x.id===edit);for(const k of ['id','number','video_url'])ef.elements[k].value=e[k];ef.elements.published.checked=e.published;ef.scrollIntoView()}
  if((del||rm)&&confirm('Rostdan o‘chirilsinmi?')){const {error}=await db.from(del?'episodes':'anime').delete().eq('id',del||rm);if(error)return fail(error);
   if(rm)await drop(l.find(x=>x.id===rm).poster_url);rm===a.id&&rm?location.hash='#/admin':route()}}};
async function drop(old,now){const n=old?.split('/public/posters/')[1];if(n&&old!==now)await db.storage.from('posters').remove([n])}
