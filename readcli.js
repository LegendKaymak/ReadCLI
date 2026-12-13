'use strict'
// ReadCLI • By LegendKaymak
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const parse=require('./books'),rl=require('node:readline')
const {stdin:input,stdout:out}=process
const home=process.env.READCLI_HOME||path.join(os.homedir(),'.readcli')
const legacy=path.join(os.homedir(),'.pagehaven')
if(!process.env.READCLI_HOME && !fs.existsSync(home) && fs.existsSync(path.join(legacy,'library.json'))){
  fs.cpSync(legacy,home,{recursive:true})
}
fs.mkdirSync(home,{recursive:true})
const file=path.join(home,'library.json')
const db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{books:[],width:72}
function save(){
  fs.writeFileSync(file+'.tmp',JSON.stringify(db),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
}
let book,body,rows,page=0,selected=0,filter='',stars=false,notice='',query='',hit=-1
const lower=s=>s.toLocaleLowerCase('tr-TR')
function add(title,text){
  const id=require('node:crypto').createHash('sha256').update(text).digest('hex')
  if(db.books.some(b=>b.id===id))return 'Zaten kütüphanede'
  fs.writeFileSync(path.join(home,id+'.txt'),text,{mode:0o600})
  db.books.unshift({id,title,pos:0,marks:[],progress:0,words:text.split(/\s+/).length})
  save()
  return 'Eklendi · '+title
}
function importFile(name){
  try{
    const {title,body}=parse(name.trim().replace(/^["']|["']$/g,''))
    return add(title,body)
  }catch(e){return 'Aktarılamadı · '+e.message}
}
const args=process.argv.slice(2)
if(args.includes('--help')){console.log('ReadCLI • By LegendKaymak\nnode readcli.js [kitap.epub ...] [--list]');process.exit()}
if(!db.books.length && !args.length)add('Son Sefer • Kısa öykü',fs.readFileSync(path.join(__dirname,'sample.txt'),'utf8'))
for(const name of args)if(name!=='--list')console.log(importFile(name))
if(args.includes('--list')||!input.isTTY||!out.isTTY){
  db.books.forEach(b=>console.log(b.progress+'%  '+b.title))
  process.exit()
}
const mono='\x1b[0;97;40m'
const paint=(s,i)=> (i===3?'\x1b[7m':'\x1b[1m')+s+mono
const width=()=>Math.max(12,Math.min(db.width,out.columns-4))
const height=()=>Math.max(2,out.rows-9)
const list=()=>db.books.filter(b=>(!stars||b.star)&&lower(b.title).includes(lower(filter)))
const clip=(s,w)=>Array.from(s).length>w?Array.from(s).slice(0,w-1).join('')+'…':s
function layout(){
  rows=[]
  const w=width()
  for(let p=0;p<body.length;){
    let end=p+w, nl=body.slice(p,end+1).indexOf('\n')
    if(nl>=0)end=p+nl
    else if(end<body.length && body[end]!==' '){
      const space=body.slice(p,end).lastIndexOf(' ')
      if(space>0)end=p+space
      else if(/[\udc00-\udfff]/.test(body[end]))end--
    }
    rows.push({pos:p,text:body.slice(p,end).trimEnd()})
    p=end
    while(body[p]===' ')p++
    if(body[p]==='\n')p++
  }
  locate(book.pos)
}
function locate(pos){
  let i=rows.findIndex(r=>r.pos>pos)
  page=Math.floor(((i<0?rows.length:i)-1)/height())
  page=Math.max(0,page)
}
const pages=()=>Math.ceil(rows.length/height())
function go(n){
  page=Math.max(0,Math.min(pages()-1,n))
  book.pos=rows[page*height()].pos
  book.progress=Math.round(100*(page+1)/pages())
  save()
}
function openBook(b){
  if(!b)return
  body=fs.readFileSync(path.join(home,b.id+'.txt'),'utf8')
  book=b
  query='';hit=-1
  db.books.splice(db.books.indexOf(b),1)
  db.books.unshift(b)
  selected=0
  layout();book.progress=Math.round(100*(page+1)/pages());save()
}
// Three hand-sized cuts keep the crest, eye and beak sharp on smaller terminals.
const portraits=[
  `       ▀▀██▄▄▄
           ▀▀████▄▄▄
               ▀▀█████▄▄
  ▀▀▀██▄▄▄▄        ▀██████▄
       ▀▀█████▄▄     ▀██████▄
           ▀██████▄    ▀██████▄
              ▀██████▄   ▀███▓██▄
 ▀▀▀██▄▄▄▄      ▀███▓██▄  ▐███▓███▄
      ▀▀█████▄▄   ▀███▓██▄ ████▓████▄
          ▀██████▄▄▄████▓█████████████▄▄
             ▀███▓▓███████████████████████▄▄
              ▄██████████████████████████████▄
            ▄██▓▓▓█████████████████████████████▄
           ▄██▓▓████████████████████▓▀▀▀▀▀▓██████▄
          ▄██▓▓███████████████████▓▀  ▄██▄ ▀▓█████▄
          ██▓▓███████████████████▓▌   ▀██▀  ▐▓█████
         ▐█▓▒▓███████████████████▓▌ ░▄      ▐▓█████▌
         ██▒▓▓██████▓▓▓▓▓▓████████▓▄ ▀     ▄▓███▀▀▀▀▀▄▄▄
         ██▒▓▓███▓▀░░░░░░░░▀▓███████▓▄▄▄▄▄▓███▀ ▄██▓▓▓████▄
         ██▒▓▓██▀░░▒▒▒▒▒▒▒▒░░▀███████████████▀ ▓█▀▀ ▒▒▒▓▓██▄
        ▐██▒▓▓█▌░▒▒▓▓▓▓▓▓▓▒▒░░▐█████████████▌ ▐█▓▄▄▒▒░░░▒▓██▌
        ▐█▓▒▓▓█▌░▒▒▒▓▓▓▓▓▒▒▒░░▐█████████████▌ ▐▓▒▒░░░░░░░▒▓██
        ██▓▒▒▓██▄░░░▒▒▒▒▒▒░░░▄███████████████▄ ▀▀▀▀▀▄▄▄░░▒▓██
       ▐██▓▒▒▓▓██▓▄░░░░░░░░▄▓█████████████████ ▄▓▓▒▒▄  ▀▄░▓█▌
       ██▓▒░▒▒▓▓████▓▓▓▓▓▓████████████████████ ▐█▓▒▀    ▐▓█▀
      ▄██▒░░░▒▒▓▓▓███████████████████████████▀  ▀▀      ▀▀
     ▄██▒░░▒░░░▒▒▓▓▓▓▀▀███████████████████▓▀
    ▄██▒░▒▓▓▒░░░░▀▓▓▓▓▄▄▄▀▀▀███████████▓▓▀
   ▄██▒▒▓█▀▀▀▓▓▒░░░░▀▀▓▓▓▓▓▄▄▄▄▀▀▀▀▓▓▓▒▀
  ▄██▓▓█▀ ▄▄  ▀▀▓▓▒░░░░░▀▀▀▓▓▓▓▓▓▓▒▒▒▀
 ▄████▀▄▓▓▀▀▓▓▄  ▀▀▓▓▒▒░░░░░░░░▒▒▒▒▀
▐███▀▄▓▀ ▄▄▄ ▀▓▓▄▄  ▀▀▓▓▒▒░░░░▒▒▒▀
 ██▄▓▀ ▄▓▓▀▀▓▓▄▄▀▀▓▓▄▄  ▀▀▓▓▒▒▒▀
  ▀▀▄▄▓▓▀      ▀▀▀▄▄▀▀▓▓▄▄ ▀▀▀
                    ▀▀▀▀▀▀▀`,
  `    ▀▀██▄▄
        ▀███▄▄
 ▀▀██▄▄   ▀████▄
    ▀███▄▄  ▀████▄
▀▀▄▄▄  ▀███▄ ▐██▓██▄
   ▀███▄▄████████████▄▄
      ▀█▓████████████████▄
      ▄█▓██████████▀▀▀▀████▄
     ▐█▓██████████  ▀█  ████▌
     █▓█████▓▓▓▓██▄    ▄██▀▀▀▄▄
     █▓██▀░▒▒▒▒░▀████████ ▄▀▀▓██▄
    ▐█▓█▌░▒▓▓▓▒░▐███████▌ ▓▄▄░░▓█▌
    ██▒▓█▄░▒▒▒░▄█████████ ▀▀▀▀▄░██
    █▓░▒▓████████████████ ▐▓▀  ▐█▀
   ▄█▒░░▒▓▓████████████▀   ▀   ▀
  ▄█▓▒▒░░▀▓▓▀▀██████▓▀
 ▄█▓▀▀▓▓▒░░▀▀▓▄▄▄▓▓▀
▐█▀▄▓▄ ▀▀▓▒░░░░▒▒▀
 █▓▀ ▀▓▓▄▄▀▀▓▒▒▀
  ▀     ▀▀▀▀▀▀`,
  `  ▀██▄▄
▀▄▄  ▀██▄
  ▀██▄ ▀██▄
▀▄▄▄▀███████▄
   ▀█████▀▀███▄
  ▐█▓███▌ ▀ ▐██▄
  ██▀░░▀█▄▄▄█ ▄▓█▄
  █▌▒▓▓░▐███▌ ▀▀▄█
 ▐█▓▄░░▄█████ ▀ ▐▀
 █▓░▓██████▀
▄█▀▓▒▀▀▓▓▀
▀▄▀ ▀▀▀▀`
].map(s=>{
  const rows=s.split('\n')
  return {rows,width:Math.max(...rows.map(r=>r.length))}
})
function portraitFor(cols,rows){
  return portraits.find(p=>p.width<=cols && p.rows.length<=rows)
}
let gallery=false
let focus=false
const logo=(()=>{
  try{
    const file=path.join(home,'logo.txt')
    if(fs.statSync(file).size>4096)return []
    return fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/).slice(0,6)
      .map(s=>s.replace(/[^ -~░▒▓█▀▄▌▐]/g,' '))
  }catch{return []}
})()
function draw(){
  const avail=out.columns-4
  const portrait=book ? null : portraitFor(gallery?avail:avail-36,out.rows-1)
  const solo=gallery && !!portrait
  if(!solo)gallery=false
  const gap=portrait&&!solo ? portrait.width+3 : 0
  const w=book?width():solo?portrait.width:Math.max(12,Math.min(78,avail-gap))
  const h=height(),pad=' '.repeat(Math.max(0,Math.floor((out.columns-w-gap)/2)))
  const lines=[]
  const line=(s='',c=0)=>lines.push(c?paint(clip(s,w),c):clip(s,w))
  const pair=(left,right)=>{
    const n=w-Array.from(right).length
    if(n<5)return clip(left,w)
    const a=clip(left,n-2)
    return a+' '.repeat(n-Array.from(a).length)+right
  }
  const rule='─'.repeat(w)
  if(solo){
    const margin=Math.floor((out.rows-1-portrait.rows.length)/2)
    for(let i=0;i<margin;i++)line()
    for(const row of portrait.rows)line(row)
    if(lines.length<out.rows-1)line('P  Geri')
  }else if(book){
    const ratio=(page+1)/pages(),p=(page+1)+' / '+pages()
    line()
    line(focus?'':pair(book.title,p),1)
    line(focus?'':rule)
    line()
    for(let i=0;i<h;i++){
      const r=rows[page*h+i]
      line(r?.text||'',r&&hit>=r.pos&&hit<r.pos+r.text.length?3:0)
    }
    line()
    const remaining=Math.ceil(book.words*(1-ratio)/220)
    const stats=Math.round(ratio*100)+'%  ·  '+(remaining?remaining+' dk kaldı':'Son sayfa')
    const size=Math.max(1,w-stats.length-3),done=Math.round(ratio*size)
    line(focus?'':pair('━'.repeat(done)+'─'.repeat(size-done),stats))
    line(focus?'':w>=60?'← → Sayfa    / Ara    B Ayraç    Z Odak    K Kitaplık    ? Yardım':'← → Sayfa   Z Odak   K Geri   ?')
  }else{
    const a=list(),b=a[selected]
    const logoWidth=Math.max(0,...logo.map(s=>s.length))
    if(logoWidth && logoWidth<=w && h>=logo.length+3){
      const margin=' '.repeat(Math.floor((w-logoWidth)/2))
      for(const s of logo)line(margin+s)
      line(pair('ReadCLI','By LegendKaymak'))
    }else if(portrait){
      line()
      line(pair('ReadCLI','By LegendKaymak'),1)
    }else if(h>=7 && w>=42){
      line('   ____  ____')
      line(pair('  /    \\/    \\    ReadCLI','By LegendKaymak'),1)
      line('  \\____/\\____/')
    }else line(pair('ReadCLI','By LegendKaymak'))
    line()
    line(pair((stars?'FAVORİLER':'KİTAPLIK')+(filter?'  /  '+filter:''),a.length+' eser'),1)
    line(rule)
    const count=Math.max(1,out.rows-lines.length-7)
    const start=Math.floor(selected/count)*count
    for(let i=start;i<start+count;i++){
      const item=a[i]
      if(!item){line(!a.length&&i===0?'  Eser bulunamadı.  A Aktar  ·  Esc Aramayı temizle':'');continue}
      const label=(item.star?' ★  ':'    ')+item.title
      const percent=item.progress+'%'
      const meter=w<48?'':'  '+ '■'.repeat(Math.round(item.progress/10)).padEnd(10,'·')
      line(pair(label,percent+meter+'  '),i===selected?3:0)
    }
    line(rule)
    line(b?pair(b.words.toLocaleString('tr-TR')+' kelime   ·   '+b.marks.length+' ayraç',(selected+1)+' / '+a.length):'')
    line()
    line(w>=56?'↑ ↓ Seç    Enter Oku    A Aktar    / Ara    F Favori':'↑↓ Seç   Enter Oku   A Aktar   / Ara')
    line(w>=44?'S Favoriler    P Portre    ? Yardım    Q Çık':'S Filtre  P Portre  ? Yardım  Q Çık')
  }
  if(!solo)line(notice||' ',2)
  const top=gap?Math.floor((lines.length-portrait.rows.length)/2):0
  const frame=lines.map((s,i)=>{
    const left=gap?(portrait.rows[i-top]||'').padEnd(gap):''
    return pad+left+s
  })
  out.write(mono+'\x1b[2J\x1b[H'+frame.join('\r\n'))
  notice=''
}
let busy=false
async function ask(label){
  input.setRawMode(false)
  out.write('\x1b[?25h\r\n')
  const ui=rl.createInterface({input,output:out})
  const value=await new Promise(resolve=>ui.question(label+' › ',resolve))
  ui.close();input.setRawMode(true);input.resume();out.write('\x1b[?25l')
  return value.trim().replace(/[\x00-\x1f\x7f-\x9f]/g,'')
}
function search(){
  if(!query)return
  const s=lower(body),q=lower(query)
  hit=s.indexOf(q,hit+1)
  if(hit<0)hit=s.indexOf(q)
  if(hit<0)notice='Eşleşme bulunamadı'
  else{locate(hit);go(page);notice='Bulundu · '+query}
}
function quit(){out.write('\x1b[0m\x1b[?25h\x1b[?1049l');process.exit()}
async function handle(k){
  if(k==='q')quit()
  if(gallery){gallery=false;return}
  if(!book && k==='p'){
    gallery=!!portraitFor(out.columns-4,out.rows-1)
    if(!gallery)notice='Portre için pencereyi büyüt'
    return
  }
  if(k==='?'){
    out.write(mono+'\x1b[2J\x1b[H'+fs.readFileSync(path.join(__dirname,'help.txt'),'utf8'))
    await ask('Dönmek için Enter');return
  }
  if(k==='+'||k==='-'){
    db.width=Math.min(120,Math.max(36,db.width+(k==='+'?4:-4)))
    if(book)layout()
    notice='Sütun genişliği · '+db.width;save();return
  }
  if(!book){
    const a=list(),b=a[selected]
    if(k==='down'||k==='j')selected=Math.max(0,Math.min(a.length-1,selected+1))
    if(k==='up'||k==='k')selected=Math.max(0,selected-1)
    if(k==='return'||k==='right')openBook(b)
    if(k==='f'&&b){b.star=!b.star;selected=0;save()}
    if(k==='s'){stars=!stars;selected=0}
    if(k==='/'||k==='escape'){filter=k==='/'?await ask('Başlık ara'):'';selected=0}
    if(k==='a'){
      const name=await ask('Kitap yolu')
      if(name){notice=importFile(name);selected=0;filter='';stars=false}
    }
    return
  }
  if(k==='z'){focus=!focus;return}
  if(['k','escape','backspace'].includes(k)){book=null;rows=body=null;return}
  if(['return','right','space','down','pagedown'].includes(k))go(page+1)
  if(['left','up','pageup'].includes(k))go(page-1)
  if(k==='home')go(0)
  if(k==='end')go(pages()-1)
  if(k==='g'){
    const n=Number(await ask('Sayfa (1–'+pages()+')'))
    if(Number.isInteger(n)&&n>0&&n<=pages())go(n-1)
    else notice='Geçersiz sayfa'
  }
  if(k==='/'){query=await ask('Metinde ara');hit=rows[page*height()].pos-1;search()}
  if(k==='n')search()
  if(k==='b'){
    const label=await ask('Ayraç notu (isteğe bağlı)')
    book.marks.push({pos:rows[page*height()].pos,label:label||'Sayfa '+(page+1)})
    save();notice='Ayraç kaydedildi'
  }
  if(k==='m'){
    if(!book.marks.length){notice='Henüz ayraç yok';return}
    out.write(mono+'\x1b[2J\x1b[H'+book.marks.map((m,i)=>(i+1)+' · '+m.label).join('\r\n'))
    const n=Number(await ask('Ayraç numarası, silmek için eksi numara'))
    if(Number.isInteger(n)&&book.marks[Math.abs(n)-1]){
      if(n<0){book.marks.splice(-n-1,1);save()}
      else{locate(book.marks[n-1].pos);go(page)}
    }
  }
}
rl.emitKeypressEvents(input)
input.setRawMode(true);input.resume()
out.write('\x1b[?1049h\x1b[?25l')
input.on('keypress',async(ch,key)=>{
  if(key?.ctrl&&key.name==='c')quit()
  if(busy)return
  busy=true
  try{await handle(key?.name||ch)}catch(e){notice=e.message}
  busy=false;draw()
})
out.on('resize',()=>{if(!busy){if(book)layout();draw()}})
process.on('SIGINT',quit)
draw()


