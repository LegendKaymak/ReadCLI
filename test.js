const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'readcli-'))
process.env.READCLI_HOME=dir
const parse=require('./books')
function check(ext,data){
  const file=path.join(dir,'test.'+ext)
  fs.writeFileSync(file,data)
  assert.equal(parse(file).body,'İzmir & Iğdır')
}
function zip(files){
  const local=[],central=[]
  let offset=0
  for(const [name,value] of Object.entries(files)){
    const data=require('node:zlib').deflateRawSync(value)
    const h=Buffer.alloc(30),c=Buffer.alloc(46)
    h.writeUInt32LE(0x04034b50);c.writeUInt32LE(0x02014b50)
    h.writeUInt16LE(8,8);c.writeUInt16LE(8,10)
    h.writeUInt16LE(name.length,26);c.writeUInt16LE(name.length,28)
    c.writeUInt32LE(data.length,20);c.writeUInt32LE(offset,42)
    local.push(h,Buffer.from(name),data);central.push(c,Buffer.from(name))
    offset+=30+name.length+data.length
  }
  const end=Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(central.length/2,10);end.writeUInt32LE(offset,16)
  return Buffer.concat([...local,...central,end])
}
const p='<p>İzmir &amp; Iğdır</p>'
for(const ext of ['txt','md'])check(ext,'İzmir & Iğdır')
for(const ext of ['html','htm','fb2'])check(ext,p)
check('docx',zip({'word/document.xml':'<w:p><w:t>İzmir &amp; Iğdır</w:t></w:p>'}))
check('epub',zip({'META-INF/container.xml':'<rootfile full-path="OPS/book.opf"/>','OPS/book.opf':'<item href="one.xhtml" id="a"/><itemref idref="a"/>','OPS/one.xhtml':p}))
async function test(){
  const input=process.stdin,out=process.stdout,write=out.write
  Object.assign(input,{isTTY:true,setRawMode:()=>{}})
  Object.assign(out,{isTTY:true,columns:80,rows:22})
  let screen=''
  out.write=s=>{screen+=s;return true}
  require('./readcli')
  assert(screen.includes('ReadCLI') && screen.includes('By LegendKaymak'))
  assert(screen.includes('\x1b[0;97;40m') && !screen.includes('Tema'))
  const key=async name=>{screen='';input.emit('keypress','',{name});await new Promise(r=>setImmediate(r))}
  function resize(columns,rows){
    screen=''
    Object.assign(out,{columns,rows})
    out.emit('resize')
    const lines=screen.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g,'').split('\r\n')
    assert(lines.length<rows && lines.every(s=>s.length<columns))
  }
  resize(64,18);assert(screen.includes('▀██▄') && screen.includes('KİTAPLIK'))
  resize(80,24);assert(screen.includes('▀▀██▄▄') && screen.includes('P Portre'))
  resize(101,36);assert(screen.includes('▀▀██▄▄▄') && screen.includes('▀▀▀▀▀▀▀'))
  resize(80,36)
  await key('p')
  assert(screen.includes('▀▀██▄▄▄') && !screen.includes('KİTAPLIK'))
  await key('p');assert(screen.includes('KİTAPLIK'))
  resize(80,22)
  await key('f');await key('return');assert.match(screen,/SON SEFER/);assert(!screen.includes('▀▀██▄▄'))
  await key('z');assert(!screen.includes('Z Odak') && screen.includes('SON SEFER'))
  await key('z');assert(screen.includes('Z Odak'))
  await key('right')
  const db=()=>JSON.parse(fs.readFileSync(path.join(dir,'library.json'))).books[0]
  assert(db().star && db().pos>0)
  const pos=db().pos
  await key('k');await key('return');assert.equal(db().pos,pos)
  await key('home');assert.equal(db().pos,0)
  await key('end');assert.equal(db().progress,100)
  out.write=write
  console.log('OK • 3 portrait sizes, 7 formats, favorites, navigation, resume')
}
test().finally(()=>{process.stdin.pause();fs.rmSync(dir,{recursive:true,force:true})})

