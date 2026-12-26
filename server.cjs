const http=require('http'),fs=require('fs'),path=require('path')
const types={glb:'model/gltf-binary',mp3:'audio/mpeg',html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',webp:'image/webp',woff2:'font/woff2'}
http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^(wasm\/)?[\w-]+\.\w+$/.test(name)){res.writeHead(404);return res.end()}
 fs.readFile(path.join(__dirname,'public',name),(err,data)=>{
 if(err){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream')
 res.end(data)
 })
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
