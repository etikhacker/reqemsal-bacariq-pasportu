const fs = require('node:fs');
const names = `squares-four certificate folder-simple stack graduation-cap shield-check
question gear-six sign-out bell caret-down caret-right caret-left arrow-right arrow-up-right
share-network download-simple copy map-pin seal-check:fill identification-card x
list sidebar magnifying-glass check check-circle:fill link-simple fingerprint-simple
qr-code warning-circle briefcase user-circle trophy calendar-dots clock
buildings info arrows-out-simple globe lock-key book-open medal file-pdf
code google-logo meta-logo github-logo:fill
chart-bar user-check caret-up arrow-left plus pencil-simple trash printer camera`.split(/\s+/);
const icons = {};
for(const item of names){
  const [name, weight='regular'] = item.split(':');
  const svg = fs.readFileSync('node_modules/@phosphor-icons/core/assets/'+weight+'/'+name+(weight==='regular'?'':'-'+weight)+'.svg','utf8');
  icons[name] = svg.replace('<svg ', '<svg aria-hidden="true" class="icon" ');
}
fs.writeFileSync('assets/icons.js','// Phosphor Icons, MIT license (Phosphor-LICENSE.txt)\nconst icons = '+JSON.stringify(icons,null,2)+';\n');


// The vector master is maintained separately from the UI icon library.
const sharp = require('sharp');
async function createFavicons() {
  const render = size => sharp('assets/logo.svg', {density:512}).resize(size,size);
  await render(180).extend({top:20,bottom:20,left:20,right:20,background:'#ffffff'}).flatten({background:'#ffffff'}).resize(140,140).png().toFile('assets/apple-touch-icon.png');
  const sizes=[16,32,48];
  const images=await Promise.all(sizes.map(size=>render(size).png().toBuffer()));
  fs.writeFileSync('assets/favicon-32.png',images[1]);
  const header=Buffer.alloc(6+16*sizes.length);
  header.writeUInt16LE(1,2);
  header.writeUInt16LE(images.length,4);
  let offset=header.length;
  images.forEach((png,i)=>{
    const pos=6+16*i;
    header[pos]=header[pos+1]=sizes[i];
    header.writeUInt16LE(1,pos+4);
    header.writeUInt16LE(32,pos+6);
    header.writeUInt32LE(png.length,pos+8);
    header.writeUInt32LE(offset,pos+12);
    offset+=png.length;
  });
  fs.writeFileSync('favicon.ico',Buffer.concat([header,...images]));
}
createFavicons().catch(err=>{ console.error(err); process.exitCode=1 });
