'use strict';
const $ = q => document.querySelector(q);
const icon = key => icons[key];
const modal = $('dialog');
const online = /^https?:$/.test(location.protocol);
const link = new URL('#baxis/'+samplePerson.id,location.href).href;
const local=!online||['127.0.0.1','localhost','[::1]'].includes(location.hostname);
let qrImage, photo, seal, pdf, badge;
function makeQR(value){
  const qr = qrcode(0,'M');
  qr.addData(value);
  qr.make();
  return qr.createSvgTag({cellSize:5,margin:16,scalable:true});
}
function setPresentation(){
  const s=own&&route!=='baxis'?currentShare():null;
  qrImage=own?(s?makeQR(shareUrl(s)):''):makeQR(local?person.id:link);
  const image=own?activeProfile.photo:signedIn && route!=='baxis'?pendingPhoto:'';
  photo=portrait(image);
  seal=own?'':sampleSeal;
  pdf=own?button('print','printer','CV-ni çap et'):samplePdf;
  badge=own?'<span class="badge pending">'+icon('info')+'Təsdiqlənməyib</span>':sampleBadge;
}
const brand = '<a class="brand" href="#icmal" aria-label="Rəqəmsal Bacarıq Pasportu"><img src="assets/logo.svg?v=2" width="44" height="44" alt=""><span>Rəqəmsal<br>Bacarıq Pasportu</span></a>';
const demo = '<button class="demo" data-action="help">Demo versiya</button>';
const samplePhoto = '<img class="portrait" src="assets/murad.webp" alt="Murad Əliyev">';
function portrait(image){
  if(isPortrait(image)) return `<img class="portrait" src="${image}" alt="Profil şəkli">`;
  if(!own) return samplePhoto;
  const initials=activeProfile.person.name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join('').toLocaleUpperCase('az');
  return `<span class="portrait initials">${escapeText(initials)}</span>`;
}
const sampleSeal = '<span class="seal" title="Demo profil">'+icon('seal-check')+'</span>';
const samplePdf = '<a class="btn" download="Murad-Aliyev-CV.pdf" href="assets/Murad-Aliyev-CV.pdf">'+icon('download-simple')+'CV-ni yüklə</a>';
const sima = '<button class="sima btn" data-action="sima">'+icon('fingerprint-simple')+'SİMA İmza ilə giriş</button>';
const sampleBadge = '<span class="badge">'+icon('check-circle')+'Təsdiqlənib</span>';
const keys = Object.keys(sections);
const noticeKey = 'rbp-demo-seen';
let seen = false;
try { seen = localStorage.getItem(noticeKey)==='yes' } catch {}
let route, param, toastTimer;

function iconBtn(action, image, label,extra=''){
  return `<button class="iconbtn ${extra}" data-action="${action}" title="${label}" aria-label="${label}">${icon(image)}</button>`;
}
function button(action,image,label,extra=''){
  return `<button class="btn ${extra}" data-action="${action}">${icon(image)}${label}</button>`;
}
function nav(id,image,title){
  return `<a href="#${id}" ${id===route?'aria-current="page"':''}>${icon(image)}${title}</a>`;
}
function sidebar(){
  return `<button class="shade" aria-label="Menyunu bağla" data-action="menu"></button>
  <aside>${brand}
    <nav aria-label="Əsas menyu">
      <small>Əsas menyu</small>
      ${nav('icmal','squares-four','Ümumi baxış')}
      ${keys.map(k=>nav(k,sections[k].icon,sections[k].label)).join('')}
      <hr><small>İşəgötürən üçün</small>
      ${nav('yoxla','shield-check','Pasportu yoxla')}
    </nav>
    <div class="side-bottom">
      ${button('profile','user-circle','Məlumatlarım')}
      <button data-action="help">${icon('question')}Yardım</button>
      <a href="#giris">${icon('sign-out')}Çıxış</a>
    </div>
  </aside>`;
}
function header(){
  return `<header>
    ${iconBtn('menu','sidebar','Menyunu aç və ya bağla','panel-icon')}
    ${iconBtn('menu','list','Menyunu aç','mobile')}
    ${brand}
    <div class="crumb">Şəxsi kabinet</div>
    ${demo}
    ${iconBtn('notifications','bell','Bildirişlər',seen||own?'bell':'bell unread')}
    <button class="account" data-action="account">${photo}<span>${person.name}</span>${icon('caret-down')}</button>
  </header>`;
}
function passport(){
  return `<section class="passport" aria-label="Bacarıq pasportu">
    ${route==='icmal'?`<button class="change-photo" data-action="photo" aria-label="Profil şəklini dəyiş" title="Profil şəklini dəyiş">
      ${photo}<span>${icon('camera')}</span></button>`:photo}
    <div class="identity">
      <h2>${person.name}${seal}</h2>
      <p>${person.role}</p>
      <div class="location">${icon('map-pin')}${person.city}</div>
      <div class="id">Pasport ID <strong>${person.id}</strong>${iconBtn('copy','copy','Pasport ID-ni kopyala')}</div>
    </div>
    ${route==='baxis'&&own?'':qrImage?
      `<button class="qr" data-action="qr" aria-label="QR-kodu böyüt">${qrImage}<span>${icon('arrows-out-simple')}Böyüt</span></button>`:
      `<button class="qr qr-create" data-action="qr" aria-label="QR-kod yarat">${icon('qr-code')}<span>QR-kod yarat</span></button>`}
  </section>`;
}
function tile(k){
  const section = sections[k];
  return `<a href="#${k}" class="tile card">
    <span class="square ${section.color}">${icon(section.icon)}</span>
    <span><b>${section.items.length}</b>${section.unit}</span>${icon('arrow-up-right')}
  </a>`;
}
function logo(item,section){
  let mark = icon(section.icon);
  if(item.logo==='microsoft') mark='<i class="ms"></i>';
  else if(item.logo==='google') mark='<i class="google">'+icon('google-logo')+'</i>';
  else if(item.logo) mark=icon(item.logo==='code'?'code':item.logo+'-logo');
  return `<span class="square ${item.logo?'org '+item.logo:section.color}">${mark}</span>`;
}
function row(k,i){
  const section=sections[k], item=section.items[i];
  const detail = 'data-record="'+k+'/'+i+'"';
  if(k==='bacariqlar') return `<button class="skill" ${detail}>
    <span>${item.title}</span><strong>${item.score}%</strong>
    <span class="track"><span style="width:${item.score}%"></span></span>
  </button>`;
  return `<button class="row" ${detail}>
    ${logo(item,section)}
    <span class="row-text"><strong>${item.title}</strong>
    <span>${item.org} <span class="dot">·</span> ${item.date}</span></span>
    ${badge}${icon('caret-right')}</button>`;
}
function panel(k,title,count=0){
  const s=sections[k];
  return `<section class="card panel">
    <div class="panel-head"><h2>${title}</h2>${count?`<a href="#${k}">Hamısı ${icon('arrow-right')}</a>`:''}</div>
    <div class="${k==='bacariqlar'?'skills':''}">${s.items.slice(0,count||undefined).map((_,i)=>row(k,i)).join('')||emptyList(k)}</div>
  </section>`;
}
function emptyList(k){
  return route==='baxis'?'<p class="no-items">Qeyd yoxdur.</p>':`<button class="empty-add" data-add="${k}">${icon('plus')}${sections[k].unit} əlavə et</button>`;
}
function overview(){
  return `<div class="heading"><h1>Bacarıq pasportum</h1>
    <div class="actions">${pdf}${button('share','share-network','Paylaş','primary')}</div></div>
    <div class="edit-strip">
      <div><b>${own?'Şəxsi məlumatlarım':'Nümunə profil'}</b>
      <p>${own?shareSummary():'Məlumatlarınızı daxil edib öz pasportunuzu yaradın.'}</p></div>
      <div class="actions">${button('profile','pencil-simple',own?'Redaktə et':'Məlumatlarımı daxil et',own?'':'primary')}
      ${own?button('add','plus','Əlavə et','primary'):''}</div>
    </div>
    ${passport()}
    <div class="tiles">${keys.map(tile).join('')}</div>
    <div class="panels">${panel('sertifikatlar','Son sertifikatlar',4)}${panel('bacariqlar','Əsas bacarıqlar',5)}</div>
    ${panel('layiheler','Son layihələr',3)}${own?panel('telimler','Təlimlər',3):''}`;
}
function catalogue(k){
  const s = sections[k];
  return `<div class="heading"><h1>${s.label}</h1>
    <div class="actions finder"><label class="search">${icon('magnifying-glass')}<input type="search" placeholder="Axtar..." aria-label="Axtar"></label><button data-add="${k}" class="btn primary">${icon('plus')}${s.unit} əlavə et</button></div></div>
    <section class="card panel">${k==='bacariqlar'?'<p>Bacarığın səviyyəsini və əlaqəli qeydləri görmək üçün üzərinə basın.</p>':''}
    <div id="results" class="${k==='bacariqlar'?'skills':''}"></div></section>`;
}
function results(q=''){
  const fold = v=>v.toLocaleLowerCase('az').replaceAll('ı','i');
  const content = sections[route].items.map((item,i)=>fold([item.title,item.org,item.date,item.id].join(' ')).includes(fold(q.trim()))?row(route,i):'').join('');
  $('#results').innerHTML=!sections[route].items.length?emptyList(route):content||'<p class="empty">Nəticə tapılmadı. Başqa sözlə axtarın.</p>';
}
function verify(){
  return `<div class="heading"><h1>Pasportu yoxla</h1></div>
    <section class="card check">
    <span class="square blue">${icon('shield-check')}</span>
    <h2>Namizədin pasportu</h2>
    <p>Namizədin təqdim etdiyi pasport nömrəsini daxil edin. Yoxlama yalnız demo məlumatları üzrə aparılır.</p>
    <form id="lookup"><label for="code">Pasport ID</label>
      <div class="actions"><input id="code" name="code" maxlength="60" autocomplete="off" placeholder="RBP-XXXX-XXXX" aria-describedby="error">
      <button class="btn primary">${icon('magnifying-glass')}Yoxla</button></div>
      <div role="alert" id="error"></div>
    </form>
    <button class="text" data-action="example">Nümunə ID-dən istifadə et ${icon('arrow-right')}</button>
    </section>`;
}
function employer(shared=false){
  if(param!==person.id) return `<section class="card check"><h1>Pasport tapılmadı</h1><p>Keçiddəki nömrə demo məlumatlarına uyğun gəlmir.</p><a href="#yoxla" class="btn">Yenidən yoxla</a></section>`;
  return `<div class="heading"><h1>Namizədin pasportu</h1>${pdf}</div>
    ${own?'<div class="banner personal">'+(shared?'Paylaşılan pasport.':'Şəxsi pasportun önizləməsi.')+' Qeydləri istifadəçi daxil edib və onlar təsdiqlənməyib.</div>':'<div class="banner">'+icon('shield-check')+'<span><b>Pasport demo bazasında tapıldı.</b> Məlumatlar nümunədir və rəsmi təsdiq sayılmır.</span></div>'}
    ${passport()}
    ${own&&(person.email||person.bio)?'<div class="card about"><b>'+person.email+'</b><p>'+person.bio+'</p></div>':''}
    ${keys.map(k=>panel(k,sections[k].short)).join('')}`;
}
function login(){
  return `<section class="card login">
    <img src="assets/logo.svg?v=2" width="64" height="64" alt="">
    <h1>Şəxsi kabinetə giriş</h1>
    <p>Pasportunuzu yaradın, bacarıqlarınızı və nailiyyətlərinizi bir yerdə toplayın.</p>
    ${sima}
    <button class="btn primary" data-action="enter">Demo ilə giriş ${icon('arrow-right')}</button>
    <a class="text" href="#yoxla">${icon('shield-check')}Pasportu yoxla</a>
    </section>`;
}
function render(){
  const version=++viewVersion;
  [route,param] = (location.hash.slice(1)||'giris').split('/');
  if(route==='p'){
    closeMenu();
    modal.close();
    return openSharedView(location.hash.slice(1),version);
  }
  const guest=['giris','baxis','yoxla'].includes(route);
  if(!guest&&(!signedIn||!['icmal',...keys].includes(route))){
    history.replaceState(null,'','#giris');
    return render();
  }
  if(route==='giris')setSession(false);
  selectProfile(!guest || (route==='baxis'&&draft?.person.id===param));
  setPresentation();
  closeMenu();
  modal.close();
  const content = route==='icmal'?overview():route==='yoxla'?verify():route==='baxis'?employer():route==='giris'?login():catalogue(route);
  $('#app').innerHTML = guest ?
    `<div class="guest ${route==='giris'?'entry':''}"><header>${signedIn?brand:brand.replace('#icmal','#giris')}${demo}
    ${route==='giris'?'':`<a href="${signedIn?'#icmal':'#giris'}" class="text">${signedIn?'Şəxsi kabinet':'Giriş'} ${icon('arrow-right')}</a>`}</header><main>${content}</main></div>` :
    sidebar()+'<div class="workspace">'+header()+'<main>'+content+'</main></div>';
  if($('#results')){
    results();
    $('.search input').oninput=e=>results(e.target.value);
  }
  if($('#lookup')){
    $('#code').oninput=()=>$('#error').textContent='';
    $('#lookup').onsubmit=e=>{
      e.preventDefault();
      const code=$('#code').value.trim().toUpperCase();
      if(code===samplePerson.id || (signedIn && draft?.person.id===code)) location.hash='baxis/'+code;
      else {
        $('#error').textContent=code?'Bu nömrə ilə pasport tapılmadı. Nömrəni yoxlayın.':'Pasport nömrəsini daxil edin.';
        $('#code').focus();
      }
    };
  }
  document.title=$('h1').textContent+' · Rəqəmsal Bacarıq Pasportu';
  scrollTo(0,0);
}

function show(title,html){
  document.body.append($('#toast'));
  modal.innerHTML=`<div class="modal-title"><h2 id="modal-title">${title}</h2>${iconBtn('close','x','Bağla')}</div>${html}`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function showRecord(value){
  const [k,i]=value.split('/');
  const section=sections[k], item=section.items[i];
  if(k==='bacariqlar'){
    const evidence = keys.filter(key=>key!==k).flatMap(key=>sections[key].items.map((r,index)=>
      r.tags.includes(Number(i))?row(key,index):'')).join('');
    show(item.title,`<p>${own?'Özünüqiymətləndirmə':'Nümunə qiymətləndirmə'} · <b>${item.score}%</b></p><h3>Əlaqəli qeydlər</h3>${evidence||'<p>Əlaqəli qeyd yoxdur.</p>'}${recordControls(value)}`);
    return;
  }
  show(section.unit+' məlumatları',`
    <div class="detail">${logo(item,section)}<div><h3>${item.title}</h3>${item.org}</div></div>
    ${item.description?'<p>'+item.description+'</p>':''}
    <dl>
    <dt>Ad və soyad</dt><dd>${person.name}</dd>
    <dt>Qeyd nömrəsi</dt><dd>${item.number||item.id}</dd>
    <dt>Tarix</dt><dd>${item.date}</dd>
    ${item.role?'<dt>Rol</dt><dd>'+item.role+'</dd>':''}
    ${item.hours?'<dt>Müddət</dt><dd>'+item.hours+' saat</dd>':''}
    <dt>Status</dt><dd>${badge}</dd>
    </dl>
    ${item.tags.length?'<h3>Bacarıqlar</h3>':''}
    <div class="tags">${item.tags.map(n=>`<button data-record="bacariqlar/${n}">${sections.bacariqlar.items[n].title}</button>`).join('')}</div>
    <p class="note">${own?'Bu qeydi istifadəçi özü daxil edib.':'Bu, nümunə qeyddir. Rəsmi sənəd kimi istifadə edilə bilməz.'}</p>${recordControls(value)}`);
}
function closeMenu(){
  document.body.classList.remove('menu-open');
  if($('.workspace')) $('.workspace').inert=false;
}
function toast(message){
  const target = modal.open ? modal : document.body;
  target.append($('#toast'));
  $('#toast').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{ if($('#toast')) $('#toast').textContent=''; },2400);
}
async function copy(value){
  try{
    await navigator.clipboard.writeText(value);
  } catch{
    const field=document.createElement('textarea');
    field.value=value;
    (modal.open?modal:document.body).append(field);
    field.select();
    const ok=document.execCommand('copy');
    field.remove();
    if(!ok){
      show('Mətni kopyalayın','<input aria-label="Kopyalanacaq mətn" readonly>');
      $('dialog input').value=value;
      $('dialog input').select();
      return;
    }
  }
  toast(value===person.id?'Pasport ID-si kopyalandı':'Keçid kopyalandı');
}
function share(){
  if(own) return personalShare();

  show('Pasportu paylaş',`
    ${pendingPhoto&&route==='icmal'?'<p class="note">Bu, Muradın nümunə pasportudur. Öz şəklinizi və məlumatlarınızı paylaşmaq üçün əvvəlcə şəxsi pasportunuzu yaradın.</p>'+button('profile','user-circle','Öz pasportumu yarat','primary'):''}
    <div class="bigqr">${qrImage}</div><strong class="center">${person.id}</strong>
    <p>${local?'Bu demo yerli cihazda açılıb. İşəgötürən eyni demoda “Pasportu yoxla” bölməsinə bu ID-ni daxil edə bilər.':'İşəgötürən QR-kodu skan etməklə və ya keçidi açmaqla nümunə pasporta baxa bilər.'}</p>
    <div class="share-actions">
      ${button('copy','copy','ID-ni kopyala')}
      ${online?button('link','link-simple',local?'Yerli keçidi kopyala':'Keçidi kopyala','primary'):''}
    </div>
    <a class="text center" href="#baxis/${person.id}">İşəgötürən kimi bax ${icon('arrow-up-right')}</a>`);
}
const actions={
  publish:()=>updateShare(),
  stopShare:()=>updateShare(true),
  copyShared:()=>{const s=currentShare();if(s)copy(shareUrl(s));else personalShare()},
  retryShare:render,
  enter(){
    setSession(true);
    modal.close();
    location.hash='icmal';
  },
  profile(){closeMenu();profileForm()},
  photo:photoForm,
  add:chooseRecord,
  print:personalCV,
  menu(){
    if(matchMedia('(max-width: 960px)').matches){
      if(document.body.classList.contains('menu-open')) return closeMenu();
      document.body.classList.add('menu-open');
      $('.workspace').inert=true;
      $('aside a').focus();
    } else document.body.classList.toggle('collapsed');
  },
  help(){
    show('Demo haqqında',`<p>“Demo ilə giriş” düyməsini seçin. “Məlumatlarım” bölməsində şəxsi pasportunuzu yaradın. “Paylaş” bölməsində QR-kod yaradın. Məlumatları dəyişdikdən sonra “Paylaşımı yenilə” seçin.</p>
    <h3>Pasport necə yoxlanılır?</h3>
    <p>“Pasportu yoxla” bölməsində <b>${samplePerson.id}</b> nömrəsini daxil edin. Demo bazasında uyğun qeyd varsa, namizədin pasportu açılacaq.</p>
    <p class="note">SİMA İmza, dövlət reyestrləri və blokçeynə real bağlantı yoxdur. Təsdiq nişanları və ballar nümayiş üçündür.</p>
    <a class="btn primary" href="#yoxla">Pasportu yoxla</a>`);
  },
  sima(){
    show('SİMA İmza ilə giriş','<p>Bu düymə yalnız nümayiş üçündür. Demo SİMA İmza xidmətinə qoşulmayıb və şəxsi məlumat tələb etmir.</p><button class="btn primary" data-action="enter">Demo ilə giriş</button>');
  },
  notifications(){
    seen=true;
    try {localStorage.setItem(noticeKey,'yes')} catch {}
    $('.bell').classList.remove('unread');
    if(own) return show('Bildirişlər','<p>Yeni bildiriş yoxdur.</p>');
    show('Bildirişlər','<p>Pasportunuza yeni qeydlər əlavə edilib.</p>'+row('sertifikatlar',0)+row('layiheler',0)+row('telimler',0));
  },
  account(){
    show('Şəxsi kabinet',`<div class="detail">${photo}<div><h3>${person.name}</h3>${person.role}</div></div>
      <div class="account-actions">${button('profile','user-circle','Məlumatlarım')}${button('share','share-network','Pasportu paylaş')}
      ${own?'<button data-delete="profile" class="btn danger">Şəxsi pasportu sil</button>':''}<a class="btn" href="#giris">${icon('sign-out')}Çıxış</a></div>`);
  },
  example(){
    $('#code').value=person.id;
    $('#error').textContent='';
    $('#code').focus();
  },
  close:()=>modal.close(),
  copy:()=>copy(person.id),
  link:()=>copy(link),
  qr:share,
  share
};
document.addEventListener('click',e=>{
  const el=e.target.closest('a,button');
  if(!el) return;
  if(el.matches('a')){
    closeMenu();
    modal.close();
    if(el.hash && el.hash===location.hash) scrollTo(0,0);
  } else if(el.dataset.add) recordForm(el.dataset.add);
  else if(el.dataset.edit){
    const [k,i]=el.dataset.edit.split('/');
    recordForm(k,Number(i));
  } else if(el.dataset.delete)confirmDelete(el.dataset.delete);
  else if(el.dataset.record) showRecord(el.dataset.record);
  else if(el.dataset.action) actions[el.dataset.action]();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)closeMenu()});
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) modal.close();
});
window.addEventListener('hashchange',render);
matchMedia('(max-width: 960px)').addEventListener('change',closeMenu);
render();



