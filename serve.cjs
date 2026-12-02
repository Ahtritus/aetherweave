// Local static asset server. All simulation and session state live in the browser.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const types={".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".html":"text/html",".ogg":"audio/ogg",".png":"image/png",".webp":"image/webp"};
const port=Number(process.env.PORT || 8128);
const release=process.argv.includes('--release'),root=release?path.join(__dirname,'_site'):__dirname;
http.createServer((req,res)=>{
 let name;
 try{name=decodeURIComponent(new URL(req.url,"http://localhost").pathname)}catch{res.writeHead(400).end();return}
 const developer=!release&&name==='/dev';
 const file=path.resolve(root,"."+(name==="/"||developer?"/index.html":name));
 if(!file.startsWith(root+path.sep)||!Object.hasOwn(types,path.extname(file))){res.writeHead(404).end();return}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return}res.writeHead(200,{"Content-Type":types[path.extname(file)],"Cache-Control":"no-cache"});res.end(developer?data.toString('utf8').replace('<body>','<body data-development>'):data)});
}).listen(port,"127.0.0.1",()=>console.log("Alderwick: http://127.0.0.1:"+port));
