'use strict'
const fs=require('node:fs'), path=require('node:path'), zlib=require('node:zlib')
const limit=32*1024*1024
function decode(b){
  if(b[0]===255 && b[1]===254)return b.toString('utf16le').slice(1)
  try{return new TextDecoder('utf8',{fatal:true}).decode(b)}
  catch{return new TextDecoder('windows-1254').decode(b)}
}
function archive(b){
  const end=b.lastIndexOf(Buffer.from('504b0506','hex'))
  if(end<0)throw Error('Arşiv okunamadı')
  const files=new Map(), u=i=>b.readUInt16LE(i), n=i=>b.readUInt32LE(i)
  let remaining=limit, i=n(end+16)
  for(let count=u(end+10);count--;){
    if(n(i)!==0x02014b50)throw Error('Geçersiz ZIP')
    files.set(b.toString('utf8',i+46,i+46+u(i+28)),i)
    i+=46+u(i+28)+u(i+30)+u(i+32)
  }
  return name=>{
    const j=files.get(name)
    if(j===undefined)throw Error('Eksik kitap dosyası '+name)
    if(u(j+8)&1 || ![0,8].includes(u(j+10)))throw Error('Şifreli veya desteklenmeyen arşiv')
    const local=n(j+42), pos=local+30+u(local+26)+u(local+28)
    const data=b.subarray(pos,pos+n(j+20))
    const raw=u(j+10)?zlib.inflateRawSync(data,{maxOutputLength:remaining+1}):data
    remaining-=raw.length
    if(remaining<0)throw Error('Açılmış kitap 32 MiB sınırını aşıyor')
    return decode(raw)
  }
}
function entities(s){
  return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(m,k)=>k[0]==='#'?
    String.fromCodePoint(parseInt(k.slice(1).replace(/^x/i,'0x'))):
    ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',mdash:'—',hellip:'…'})[k]??m)
}
function plain(s){
  return entities(s.replace(/<(script|style|head)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/\s+/g,' ').replace(/<\/?(?:p|div|br|li|h[1-6]|w:p|w:br|section|title)\b[^>]*>/gi,'\n')
    .replace(/<[^>]*>/g,''))
}
function attr(tag,name){
  return entities(tag?.match(new RegExp('\\s'+name+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1]||'')
}
function parse(file){
  const ext=path.extname(file).toLowerCase()
  if(!['.txt','.md','.html','.htm','.fb2','.docx','.epub'].includes(ext))throw Error('Desteklenmeyen uzantı')
  if(fs.statSync(file).size>limit)throw Error('Dosya 32 MiB sınırını aşıyor')
  const b=fs.readFileSync(file)
  let body,title=path.basename(file,path.extname(file))
  if(ext==='.epub'){
    const get=archive(b)
    const opf=attr(get('META-INF/container.xml').match(/<rootfile\s[^>]+>/)?.[0],'full-path')
    const xml=get(opf), items=new Map()
    title=plain(xml.match(/<dc:title\b[^>]*>([\s\S]*?)<\/dc:title>/i)?.[1]||'').trim()||title
    for(const [tag] of xml.matchAll(/<item\s[^>]+>/g))items.set(attr(tag,'id'),attr(tag,'href'))
    body=Array.from(xml.matchAll(/<itemref\s[^>]+>/g),([tag])=>{
      const href=items.get(attr(tag,'idref'))
      return plain(get(path.posix.join(path.posix.dirname(opf),decodeURIComponent(href.split('#')[0]))))
    }).join('\n\n')
  }else if(ext==='.docx')body=plain(archive(b)('word/document.xml'))
  else body=['.txt','.md'].includes(ext)?decode(b):plain(decode(b))
  body=body.replace(/\r\n?/g,'\n').replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g,' ')
    .replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()
  if(!body)throw Error('Okunabilir metin bulunamadı')
  return {title:title.replace(/[\x00-\x1f\x7f-\x9f]/g,' '),body}
}
module.exports=parse
