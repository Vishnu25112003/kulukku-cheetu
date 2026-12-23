import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const [,, port, ...maps] = process.argv  // maps: /prefix=dir
const routes = maps.map(m => m.split('='))
const types = { '.js':'text/javascript', '.html':'text/html', '.jpg':'image/jpeg', '.png':'image/png', '.fbx':'application/octet-stream', '.glb':'model/gltf-binary' }
http.createServer((req, res) => {
  if (req.method === 'POST') { // save upload: /save/<name>
    const name = path.basename(decodeURIComponent(req.url))
    const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => { fs.writeFileSync(path.join(routes.find(r=>r[0]==='/out')[1], name), Buffer.concat(chunks)); res.end('ok') }); return
  }
  const url = decodeURIComponent(req.url.split('?')[0])
  const r = routes.filter(([p]) => url.startsWith(p)).sort((a,b)=>b[0].length-a[0].length)[0]
  if (!r) { res.statusCode = 404; return res.end() }
  const f = path.join(r[1], url.slice(r[0].length))
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end() }
  res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res)
}).listen(+port)
