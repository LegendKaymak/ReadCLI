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
const db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{books:[],width:72,theme:0}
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
const themes=[['Lagün',36,33],['Kehribar',33,32],['Leylak',35,36],['Sade',0,0]]
const paint=(s,i=1)=>db.theme===3||process.env.NO_COLOR?s:'\x1b[1;'+themes[db.theme][i]+'m'+s+'\x1b[0m'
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
const portrait=fs.readFileSync(path.join(__dirname,'tiel.txt'),'utf8').trimEnd().split(/\r?\n/)
function draw(){
  const w=width(),h=height(),pad=' '.repeat(Math.max(0,Math.floor((out.columns-w)/2)))
  let lines=[]
  const line=(s='',c=0)=>lines.push(pad+(c?paint(clip(s,w),c):clip(s,w)))
  const showBird=!book && h>=11 && w>=36
  if(showBird){
    const labels=['','','ReadCLI','By LegendKaymak','','','', '']
    const indent=' '.repeat(Math.max(0,Math.floor((w-36)/2)))
    portrait.forEach((part,i)=>{
      const bird=part.padEnd(21).split(/(\(@\))/).map(s=>paint(s,s==='(@)'?1:2)).join('')
      lines.push(pad+indent+bird+paint(labels[i],i===2?1:2))
    })
  }else line('✦  ReadCLI   /   By LegendKaymak',1)
  line('─'.repeat(w),1)
  if(book){
    line((page+1)+' / '+pages()+'   ·   '+book.title,2)
    line()
    for(let i=0;i<h;i++){
      const r=rows[page*h+i]
      line(r?.text||'',r&&hit>=r.pos&&hit<r.pos+r.text.length?2:0)
    }
    const done=Math.round((page+1)/pages()*Math.max(1,w-23))
    line('━'.repeat(done)+'┄'.repeat(Math.max(0,w-23-done))+'  '+Math.round(100*(page+1)/pages())+'%  ·  '+Math.ceil(book.words*(1-(page+1)/pages())/220)+' dk',1)
    line('← → Sayfa   / Ara   N Sonraki   G Git   B Ayraç   M Liste')
    line('K Kitaplık   T Tema   +/- Genişlik   ? Yardım   Q Çık')
  }else{
    const count=h-(showBird?portrait.length-1:0)
    const a=list(),start=Math.floor(selected/count)*count
    line((stars?'Favoriler':'Kitaplık')+'  ·  '+a.length+' eser   '+(filter?'Ara: '+filter:themes[db.theme][0]),2)
    line()
    for(let i=start;i<start+count;i++){
      const b=a[i]
      line(b?(i===selected?'❯ ':'  ')+(b.star?'★ ':'  ')+String(b.progress).padStart(3)+'%   '+b.title:'',i===selected?1:0)
    }
    line('─'.repeat(w),1)
    line('↑ ↓ Seç   Enter Oku   A Aktar   / Ara   F Favori   S Filtre')
    line('T Tema   +/- Genişlik   ? Yardım   Q Çık')
  }
  line(notice||' ',2)
  out.write('\x1b[2J\x1b[H'+lines.join('\r\n'))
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
  if(k==='?'){
    out.write('\x1b[2J\x1b[H'+fs.readFileSync(path.join(__dirname,'help.txt'),'utf8'))
    await ask('Dönmek için Enter');return
  }
  if(k==='t'){db.theme=(db.theme+1)%themes.length;save();return}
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
    out.write('\x1b[2J\x1b[H'+book.marks.map((m,i)=>(i+1)+' · '+m.label).join('\r\n'))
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


