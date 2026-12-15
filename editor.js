'use strict';
// Local drafts and read-only snapshots have separate lifetimes.
const profileKey = 'rbp-profile-v1';
const pendingPhotoKey = 'rbp-pending-photo';
let pendingPhoto='';
const sessionKey = 'rbp-session';
const sampleItems = Object.fromEntries(Object.entries(sections).map(([k,s])=>[k,s.items]));
let draft = null, signedIn = false, own = false;
let person = samplePerson;
let activeProfile=null;
try {
  signedIn = sessionStorage.getItem(sessionKey)==='demo';
  pendingPhoto=localStorage.getItem(pendingPhotoKey)||'';
  const saved = JSON.parse(localStorage.getItem(profileKey));
  if(saved?.person?.name && /^RBP-[A-F0-9]{8}$/.test(saved.person.id) &&
     Object.keys(sections).every(k=>Array.isArray(saved[k]))) draft=saved;
} catch {}
function setSession(state){
  signedIn=state;
  try {
    if(state) sessionStorage.setItem(sessionKey,'demo');
    else sessionStorage.removeItem(sessionKey);
  } catch {}
}
function escapeText(value){
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function safeFields(obj){
  return Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,escapeText(v)]));
}
function selectProfile(privateView,shared=null){
  activeProfile=shared||(signedIn&&privateView?draft:null);
  own=Boolean(activeProfile);
  person=own?safeFields(activeProfile.person):samplePerson;
  for(const [k,s] of Object.entries(sections)){
    s.items=own?activeProfile[k].map(item=>({
      ...safeFields(item),logo:null,score:Math.max(0,Math.min(100,Number(item.score)||0)),
      tags:(Array.isArray(item.tags)?item.tags:[]).filter(t=>Number.isInteger(t)&&t>=0&&t<activeProfile.bacariqlar.length)
    })):sampleItems[k];
  }
}
function persist(next){
  try{
    markShareChanged();
    if(next) localStorage.setItem(profileKey,JSON.stringify(next));
    else localStorage.removeItem(profileKey);
  }catch{
    toast('Yadda saxlamaq mümkün olmadı. Brauzer yaddaşını yoxlayın.');
    return false;
  }
  draft=next;
  render();
  return true;
}
function field(key,label,value='',options='',type='text'){
  return `<label>${label}<input name="${key}" type="${type}" value="${escapeText(value)}" ${options}></label>`;
}
function editForm(title,fields,submit,saveLabel='Yadda saxla'){
  show(title,`<form id="editor" autocomplete="off">
    ${fields}
    <p class="privacy">${icon('info')}Dəyişikliklər brauzerdə saxlanılır. Keçiddə görünməsi üçün paylaşımı yeniləyin.</p>
    <div class="actions"><button type="button" data-action="close" class="btn">Ləğv et</button>
    <button class="btn primary" type="submit">${saveLabel}</button></div></form>`);
  const form=$('#editor');
  form.oninput=e=>e.target.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const fields=new FormData(form);
    const values={};
    for(const input of form.querySelectorAll('input[name]:not([type=checkbox]), textarea')){
      const value=input.value.trim();
      if(input.required&&!value){
        input.setCustomValidity('Bu xananı doldurun.');
        input.reportValidity();
        return;
      }
      values[input.name]=value;
    }
    submit(values,fields);
  };
}
function isPortrait(data){
  return typeof data==='string' && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(data);
}
async function readPortrait(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))
    throw new Error('JPG, PNG və ya WebP formatında şəkil seçin.');
  if(file.size>10*1024*1024) throw new Error('Şəklin ölçüsü 10 MB-dan çox olmamalıdır.');
  const img=new Image();
  const url=URL.createObjectURL(file);
  try{
    img.src=url;
    await img.decode();
    const w=img.naturalWidth,h=img.naturalHeight,side=Math.min(w,h);
    if(!side) throw new Error();
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=Math.min(512,side);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.88);
  }catch{
    throw new Error('Şəkli açmaq mümkün olmadı. Başqa fayl seçin.');
  }finally{URL.revokeObjectURL(url)}
}
function photoFields(){
  return `<div class="photo-field">
    <div class="photo-preview"></div>
    <div><strong>Profil şəkli</strong>
      <input hidden id="portraitFile" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Profil şəkli">
      <div class="photo-buttons"><button type="button" id="choosePhoto" class="text"></button>
      <button type="button" id="removePhoto" class="text danger">Sil</button></div>
      <small>JPG, PNG, WebP · 10 MB-dək</small>
    </div>
    <div class="photo-error" role="alert"></div>
  </div>`;
}
function bindPhotoFields(standalone){
  const form=$('#editor'),file=$('#portraitFile'),preview=$('.photo-preview');
  const choose=$('#choosePhoto'),remove=$('#removePhoto'),error=$('.photo-error');
  const save=form.querySelector('[type=submit]');
  let value=(draft?draft.photo:pendingPhoto)||'';
  function update(){
    const hasPhoto=isPortrait(value);
    preview.innerHTML=hasPhoto||own||standalone?portrait(value):icon('user-circle');
    choose.textContent=hasPhoto||standalone&&!own?'Şəkli dəyiş':'Şəkil seç';
    remove.hidden=!hasPhoto;
  }
  choose.onclick=()=>file.click();
  remove.onclick=()=>{value='';error.textContent='';update()};
  file.onchange=async()=>{
    const selected=file.files[0];
    if(!selected)return;
    file.value='';
    error.textContent='';
    save.disabled=choose.disabled=remove.disabled=true;
    choose.textContent='Hazırlanır…';
    try{value=await readPortrait(selected)}
    catch(err){error.textContent=err.message}
    finally{
      save.disabled=choose.disabled=remove.disabled=false;
      update();
    }
  };
  update();
  return ()=>value;
}
function photoForm(){
  editForm('Profil şəklini dəyiş',photoFields()+(own?'':'<p>Seçdiyiniz şəkil öz pasportunuza keçəcək. Nümunə CV və açıq keçid dəyişməyəcək.</p>'),()=>{
    const image=selected();
    if(draft){
      if(!persist({...draft,photo:image}))return;
    }else{
      try{
        if(image)localStorage.setItem(pendingPhotoKey,image);
        else localStorage.removeItem(pendingPhotoKey);
      }catch{toast('Şəkli saxlamaq mümkün olmadı. Brauzer yaddaşını yoxlayın.');return}
      pendingPhoto=image;
      render();
    }
    toast(image?'Şəkil saxlanıldı':'Şəkil silindi');
  });
  const selected=bindPhotoFields(true);
}
function profileForm(thenAdd){
  const p=draft?.person||{};
  editForm(draft?'Məlumatlarımı redaktə et':'Öz pasportumu yarat',`
    <p>${draft?'Şəxsi məlumatlarınızı yeniləyin.':'Yeni pasport boş olacaq. Nümunə məlumatları ona köçürülməyəcək.'}</p>
    ${photoFields()}
    ${field('name','Ad və soyad',p.name,'required maxlength="60" placeholder="Adınızı və soyadınızı yazın"')}
    ${field('role','Peşə və ya ixtisas',p.role,'required maxlength="70" placeholder="Məsələn, tələbə"')}
    ${field('city','Şəhər',p.city,'required maxlength="50" placeholder="Məsələn, Bakı"')}
    ${field('email','E-poçt (istəyə bağlı)',p.email,'maxlength="120" placeholder="ad@example.com"','email')}
    <label>Haqqımda (istəyə bağlı)<textarea maxlength="600" name="bio" rows="3" placeholder="Təcrübəniz və karyera hədəfləriniz">${escapeText(p.bio)}</textarea></label>`,
    values=>{
      const next=draft?structuredClone(draft):Object.fromEntries(keys.map(k=>[k,[]]));
      const id=p.id||'RBP-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8,'0');
      next.person={...values,id};
      next.photo=selected();
      if(!persist(next))return;
      pendingPhoto='';
      try{localStorage.removeItem(pendingPhotoKey)}catch{}
      if(thenAdd) recordForm(thenAdd);
      else toast('Məlumatlarınız saxlanıldı');
    },thenAdd?'Yadda saxla və davam et':'Yadda saxla');
  const selected=bindPhotoFields(false);
}
function chooseRecord(){
  show('Məlumat əlavə et',`<div class="choices">${keys.map(k=>
    `<button data-add="${k}"><span class="square ${sections[k].color}">${icon(sections[k].icon)}</span>${sections[k].unit}${icon('caret-right')}</button>`
  ).join('')}</div>`);
}
function recordForm(k,index){
  if(!draft) return profileForm(k);
  const editing=Number.isInteger(index);
  const item=editing?draft[k][index]:{};
  const unit=sections[k].unit;
  let fields=field('title',unit+' adı',item.title,'required maxlength="110"');
  if(k==='bacariqlar'){
    fields+=field('score','Səviyyə (%)',item.score,'required min="0" max="100" step="1" placeholder="0-100"','number');
  }else{
    fields+=field('org',k==='sertifikatlar'?'Sertifikatı verən qurum':'Təşkilat',item.org,'required maxlength="100"');
    fields+=field('date','Tarix',item.date?.split('.').reverse().join('-'),'required min="1900-01-01" max="2100-12-31"','date');
    if(k==='layiheler')fields+=field('role','Layihədə rolunuz',item.role,'required maxlength="70"');
    if(k==='telimler')fields+=field('hours','Müddət (saat)',item.hours,'required min="1" max="10000"','number');
    if(k==='sertifikatlar')fields+=field('number','Sertifikat nömrəsi (istəyə bağlı)',item.number,'maxlength="70"');
    fields+=`<label>Qısa təsvir (istəyə bağlı)<textarea name="description" rows="2" maxlength="500">${escapeText(item.description)}</textarea></label>`;
    if(draft.bacariqlar.length) fields+=`<fieldset><legend>Əlaqəli bacarıqlar</legend>${draft.bacariqlar.map((s,i)=>
      `<label><input type="checkbox" name="tags" value="${i}" ${item.tags?.includes(i)?'checked':''}>${escapeText(s.title)}</label>`).join('')}</fieldset>`;
  }
  editForm(editing?unit+' məlumatları':unit+' əlavə et',fields,(values,form)=>{
    const next=structuredClone(draft);
    if(k==='bacariqlar'){
      values.score=Number(values.score);
      if(next[k].some((r,i)=>i!==index && r.title.toLocaleLowerCase('az')===values.title.toLocaleLowerCase('az'))){
        const input=$('#editor input[name=title]');
        input.setCustomValidity('Bu bacarıq artıq mövcuddur.');
        return input.reportValidity();
      }
    }else{
      values.id=item.id||'D-'+Date.now().toString(36).toUpperCase();
      values.tags=form.getAll('tags').map(Number);
      values.date=values.date.split('-').reverse().join('.');
    }
    if(editing) next[k][index]=values;
    else if(k==='bacariqlar') next[k].push(values);
    else next[k].unshift(values);
    if(persist(next)) toast('Qeyd saxlanıldı');
  });
}
function recordControls(value){
  if(!own||route==='baxis')return '';
  return `<div class="actions modify"><button class="btn" data-edit="${value}">${icon('pencil-simple')}Redaktə et</button>
    <button class="btn danger" data-delete="${value}">${icon('trash')}Sil</button></div>`;
}
function confirmDelete(value){
  if(value==='profile'&&(publishing||currentShare())){
    show('Aktiv paylaşım','<p>Pasportu silməzdən əvvəl paylaşımı dayandırın.</p>'+button('share','share-network','Paylaşımı idarə et','primary'));
    return;
  }
  const [key,num]=value.split('/');
  const i=Number(num);
  const profile=key==='profile';
  show(profile?'Pasport silinsin?':'Qeyd silinsin?',`
   <p>${profile?'Şəxsi məlumatlarınız və əlavə etdiyiniz bütün qeydlər bu brauzerdən silinəcək.':sections[key].items[i].title+' silinəcək.'} Bu əməliyyatı geri qaytarmaq mümkün deyil.</p>
   <div class="actions"><button class="btn" data-action="close">Ləğv et</button><button class="btn danger" id="confirmDelete">Sil</button></div>`);
  $('#confirmDelete').onclick=()=>{
    if(profile){
      if(persist(null)) toast('Şəxsi pasport silindi');
      return;
    }
    const next=structuredClone(draft);
    next[key].splice(i,1);
    // Existing records reference skills by their list position.
    if(key==='bacariqlar') for(const k of keys.filter(k=>k!==key)){
      for(const r of next[k]) r.tags=r.tags.filter(n=>n!==i).map(n=>n>i?n-1:n);
    }
    if(persist(next)) toast('Qeyd silindi');
  };
}

function personalCV(){
  const sheet=document.createElement('div');
  sheet.id='print-cv';
  sheet.innerHTML=`${isPortrait(activeProfile.photo)?photo:''}<h1>${person.name}</h1><h3>${person.role}</h3>
    <p>${[person.city,person.email].filter(Boolean).join(' · ')}</p><p>${person.bio}</p>
    ${keys.map(k=>{
      const s=sections[k];
      if(!s.items.length)return '';
      return '<h2>'+s.short+'</h2>'+s.items.map(r=>
        `<article><strong>${r.title}</strong> ${k==='bacariqlar'?r.score+'%':[r.org,r.role,r.date,r.number,r.hours?r.hours+' saat':''].filter(Boolean).join(' · ')}
        ${r.description?'<p>'+r.description+'</p>':''}</article>`).join('');
    }).join('')}
    <footer>Rəqəmsal Bacarıq Pasportu · Məlumatları istifadəçi daxil edib. Qeydlər rəsmi təsdiqdən keçməyib.</footer>`;
  modal.close();
  $('#print-cv')?.remove();
  document.body.append(sheet);
  window.addEventListener('afterprint',()=>sheet.remove(),{once:true});
  window.print();
}

