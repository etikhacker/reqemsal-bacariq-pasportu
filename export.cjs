// Recreate the demo CV and portable HTML after changes to the records or styles.
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const read = file => fs.readFileSync(file,'utf8');

async function build() {
  if(!process.argv.includes('--html-only')){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try {
    const page=await browser.newPage();
    await page.goto(pathToFileURL('index.html').href);
    await page.evaluate(async()=>{
      document.title='Murad Əliyev | CV | Demo';
      const group=(title,items,fn)=>'<h2>'+title+'</h2>'+items.map(fn).join('');
      document.body.innerHTML=`
        <div class="passport">${photo}<div><h1>${person.name}</h1>
        <b>${person.role}</b><div>${person.city} · ${person.id}</div></div><div class="code">${qrImage}</div></div>
        <div class="columns">
        <div>
        ${group('Layihələr',projects,r=>`<article><h3>${r.title}</h3><b>${r.role} · ${r.date}</b><p>${r.org}</p><div>${r.description}</div></article>`)}
        ${group('Bacarıqlar',skills,s=>`<div class="rating">${s.title}<b>${s.score}%</b></div>`)}
        </div>
        <div>
        ${group('Sertifikatlar',certificates,r=>`<section><h3>${r.title}</h3><p>${r.org} · ${r.date}</p></section>`)}
        ${group('Təlimlər',courses,r=>`<section><h3>${r.title}</h3><p>${r.org} · ${r.hours} saat · ${r.date}</p></section>`)}
        </div></div>
        <footer><b>Rəqəmsal Bacarıq Pasportu</b>Bu CV nümayiş üçün hazırlanıb. Bütün məlumatlar uydurmadır.</footer>`;
      await document.fonts.ready;
    });
    await page.addStyleTag({content:`
      @page{size:A4;margin:0}
      *{print-color-adjust:exact}
      body{font-family:"Segoe UI",sans-serif;background:white;font-size:12px;padding:32px 40px}
      .passport{min-height:0;padding:20px;gap:18px}
      .passport>.portrait{width:88px}
      .passport b{font-size:15px;display:block;margin:4px 0}
      h1{font-size:26px}
      h2{font-size:17px;color:#1057cf;margin:18px 0 10px;border-bottom:1px solid #dae2f0;padding-bottom:6px}
      h3{font-size:13px;margin-bottom:3px}
      .code{width:81px;padding:5px;background:white;margin-left:auto;border-radius:10px}
      .code svg{display:block}
      .columns{display:grid;grid-template-columns:1fr 1fr;gap:42px}
      article{margin-bottom:10px}
      section{margin-bottom:15px}
      .rating,footer{display:flex;justify-content:space-between}
      .rating{border-bottom:1px solid #edf0f5;padding:1px 0}
      p{line-height:1.45}
      article p{margin:2px 0}
      footer{margin-top:23px;padding:12px 0;font-size:11.5px;border-top:2px solid #bdcff0}
    `});
    await page.evaluate(()=>document.fonts.ready);
    await page.pdf({path:'assets/Murad-Aliyev-CV.pdf',format:'A4',printBackground:true});
  }finally{await browser.close()}
  }
  const mimes={svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2',pdf:'application/pdf'};
  let html=read('index.html').replace(/^  <script defer.*<\/script>/gm,'')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
    .replace('</body>',()=>['assets/icons.js','assets/qrcode.js','data.js','editor.js','sharing.js','app.js'].map(file=>'<script>'+read(file)+'</script>').join('\n')+'</body>')
    .replace(/(assets\/[\w-]+\.(svg|png|webp|woff2|pdf))(?:\?v=\d+)?/g,(_,path,ext)=>'data:'+mimes[ext]+';base64,'+fs.readFileSync(path).toString('base64'));
  const notices=['Inter','Phosphor'].map(name=>read('assets/'+name+'-LICENSE.txt')).join('\n');
  fs.writeFileSync('Bacariq-Pasportu-Demo.html',html+'\n<!--\n'+notices+'\n-->');
}
build().catch(err=>{console.error(err);process.exitCode=1});
