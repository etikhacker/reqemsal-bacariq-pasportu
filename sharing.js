'use strict';
const shareStorage='rbp-share-v1';
const encoder=new TextEncoder();
const shareId=/^[\w-]{24}$/;
const secretKey=/^[\w-]{43}$/;
let publishing=false;
let viewVersion=0;

function encodeBytes(bytes){
  let s='';
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function decodeBytes(value){
  return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),ch=>ch.charCodeAt(0));
}
function newSecret(){
  return encodeBytes(crypto.getRandomValues(new Uint8Array(32)));
}
function importKey(key){
  return crypto.subtle.importKey('raw',decodeBytes(key),'AES-GCM',false,['encrypt','decrypt']);
}
async function encryptSnapshot(bytes,secret){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},await importKey(secret),bytes);
  const result=new Uint8Array(12+ciphertext.byteLength);
  result.set(iv);result.set(new Uint8Array(ciphertext),12);
  return encodeBytes(result);
}
async function decryptSnapshot(payload,key){
  const data=decodeBytes(payload);
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},await importKey(key),data.slice(12));
  const doc=JSON.parse(new TextDecoder().decode(bytes));
  if(typeof doc?.person?.name!=='string'||!doc.person.name.trim()||!/^RBP-[A-F0-9]{8}$/.test(doc.person.id)||
    !keys.every(k=>Array.isArray(doc[k])&&doc[k].length<=500&&doc[k].every(row=>typeof row?.title==='string'))||
    (doc.photo&&!isPortrait(doc.photo)))throw new Error('invalid');
  return doc;
}
function currentShare(){
  try{
    const s=JSON.parse(localStorage.getItem(shareStorage));
    return s && draft && s.passport===draft.person.id && shareId.test(s.id) &&
      secretKey.test(s.key) && secretKey.test(s.owner) && s.expiresAt>Date.now()?s:null;
  }catch{return null}
}
function shareUrl(s){
  return new URL('#p/'+s.id+'/'+s.key,location.href).href;
}
function shareSummary(){
  const s=currentShare();
  if(!s)return 'Pasport bu brauzerdə saxlanılıb. Başqa cihazda açmaq üçün “Paylaş” seçin.';
  if(s.dirty)return 'QR-kod əvvəlki nüsxəni açır. “Paylaş” bölməsindən paylaşımı yeniləyin.';
  return 'Paylaşım aktivdir. QR-kod və ya keçidlə başqa cihazdan baxmaq olar.';
}
function markShareChanged(){
  const s=currentShare();
  if(s) localStorage.setItem(shareStorage,JSON.stringify({...s,dirty:true}));
}
function personalShare(){
  const s=currentShare();
  const canPublish=online&&!local&&crypto.subtle;
  const expiry=s?new Date(s.expiresAt).toLocaleString('az-AZ',{dateStyle:'medium',timeStyle:'short'}):'';
  const notice='Keçidi və ya QR-kodu alan hər kəs şəklinizi, əlaqə məlumatlarınızı və bütün qeydlərinizi giriş etmədən görə bilər.';
  show('Pasportu paylaş',`
    ${s?`<div class="bigqr">${makeQR(shareUrl(s))}</div>
      <strong class="center">Son tarix · ${expiry}</strong>
      ${s.dirty?'<p class="banner personal">Məlumatlarınız dəyişib. QR-kod hələ əvvəlki nüsxəni açır.</p>':''}`:''}
    <p>${canPublish?notice:'QR-kodla paylaşmaq üçün pasportunuzu saytın onlayn versiyasında yaradın. Bu cihazda CV-ni PDF kimi saxlaya bilərsiniz.'}</p>
    ${canPublish&&!s?'<p class="note">“QR-kod yarat” düyməsini seçdikdə pasportun şifrələnmiş nüsxəsi 7 gün müddətinə serverdə saxlanacaq. Paylaşımı istənilən vaxt dayandıra bilərsiniz.</p>':''}
    <div class="share-actions">
      ${s?button('copyShared','link-simple','Keçidi kopyala','primary'):''}
      ${canPublish?button('publish','qr-code',s?'Paylaşımı yenilə':'QR-kod yarat',s?'':'primary'):button('print','printer','CV-ni çap et')}
    </div>
    <div id="shareStatus" role="status"></div>
    <a class="text center" href="${s?shareUrl(s):'#baxis/'+person.id}">${s?'Paylaşılan pasporta bax':'Önizləmə'} ${icon('arrow-up-right')}</a>
    ${s?'<button class="stop-share" data-action="stopShare">Paylaşımı dayandır</button>':''}`);
  if(publishing)shareBusy('Gözləyin…');
}
function shareBusy(message){
  const status=$('#shareStatus');
  if(!status)return;
  status.textContent=message;
  modal.querySelectorAll('.share-actions button,.stop-share').forEach(el=>el.disabled=publishing);
}
async function writeShare(owner,payload){
  const result=await fetch('/api/passport',{
    method:payload?'PUT':'DELETE',headers:{'Content-Type':'application/json','X-Share-Owner':owner},
    body:JSON.stringify(payload?{payload}:{}),cache:'no-store'
  });
  if(!result.ok)throw new Error(String(result.status));
  return payload?result.json():null;
}
async function updateShare(stop=false){
  if(publishing||!own||route==='baxis'||!draft)return;
  const old=currentShare();
  if(stop&&(!old||!confirm('Bu keçid və QR-kod artıq açılmayacaq. Paylaşım dayandırılsın?')))return;
  publishing=true;
  shareBusy(stop?'Paylaşım dayandırılır…':'Pasport şifrələnir və paylaşılır…');
  const snapshot=draft;
  try{
    if(stop){
      await writeShare(old.owner);
      localStorage.removeItem(shareStorage);
    }else{
      const key=old?.key||newSecret(),owner=old?.owner||newSecret();
      // Serialize only the public passport fields, never the management credential.
      const data={person:snapshot.person,photo:snapshot.photo||''};
      for(const k of keys)data[k]=snapshot[k];
      const payload=await encryptSnapshot(encoder.encode(JSON.stringify(data)),key);
      if(payload.length>1048576||keys.some(k=>data[k].length>500))throw new Error('413');
      const {id,expiresAt}=await writeShare(owner,payload);
      if(!shareId.test(id)||!Number.isFinite(expiresAt))throw new Error('invalid');
      try{
        localStorage.setItem(shareStorage,JSON.stringify({id,expiresAt,key,owner,passport:snapshot.person.id,dirty:snapshot!==draft}));
      }catch{
        if(!old)await writeShare(owner);
        throw new Error('storage');
      }
    }
    publishing=false;
    if(modal.open&&$('#shareStatus')){
      render();
      if(!stop)personalShare();
      else toast('Paylaşım dayandırıldı');
    }else if(!modal.open && route==='icmal')render();
  }catch(err){
    publishing=false;
    const message={'413':'Pasportun həcmi böyükdür. Qeydləri azaldın.','429':'Bir dəqiqə sonra yenidən cəhd edin.',storage:'Brauzerdə yaddaş kifayət etmir.'}[err.message];
    shareBusy(message||'Əməliyyat alınmadı. İnternet bağlantısını yoxlayıb yenidən cəhd edin.');
  }
}
async function openSharedView(hash,version){
  const [,id,key]=hash.split('/');
  const page=content=>`<div class="guest"><header>${signedIn?brand:brand.replace('#icmal','#giris')}${demo}
    <a href="${signedIn?'#icmal':'#giris'}" class="text">${signedIn?'Şəxsi kabinet':'Giriş'} ${icon('arrow-right')}</a></header><main>${content}</main></div>`;
  document.title='Paylaşılan pasport · Rəqəmsal Bacarıq Pasportu';
  $('#app').innerHTML=page('<section class="check card" role="status">Pasport açılır…</section>');
  scrollTo(0,0);
  try{
    if(!shareId.test(id)||!secretKey.test(key)||hash!=='p/'+id+'/'+key)throw new Error('invalid');
    const res=await fetch('/api/passport?id='+id,{cache:'no-store'});
    if(!res.ok)throw new Error(res.status===404?'invalid':'network');
    const data=await res.json();
    const snapshot=await decryptSnapshot(data.payload,key);
    if(version!==viewVersion)return;
    // Render read-only data in memory. Never replace this browser's editable profile.
    route='baxis';
    param=snapshot.person.id;
    selectProfile(false,snapshot);
    setPresentation();
    $('#app').innerHTML=page(employer(true));
  }catch(err){
    if(version!==viewVersion)return;
    const offline=err.message==='network'||err.name==='TypeError';
    $('#app').innerHTML=page(`<section class="card check"><h1>Pasport açılmadı</h1>
      <p>${offline?'Bağlantını yoxlayıb yenidən cəhd edin.':'Keçid yanlışdır, müddəti bitib və ya paylaşım dayandırılıb. Pasport sahibindən yeni keçid istəyin.'}</p>
      <button class="btn" data-action="retryShare">Yenidən yoxla</button></section>`);
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash.startsWith('#p/'))render()});

