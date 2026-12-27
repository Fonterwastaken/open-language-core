import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{hash} from './worker.mjs';
import {modernMcp} from './modern-mcp.mjs';
const token=process.env.OL_CONTRIBUTOR_TOKEN||randomBytes(32).toString('hex');
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
sql.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run('local-demo',await hash(token),Date.now());
sql.prepare('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)').run('demo-1','es','unit_review','demo-v1',JSON.stringify({form:'hola',gloss:'hello',objective:'Review this original demo fixture. This is not a real project submission.'}));
const db={prepare(q){return {bind(...args){const s=sql.prepare(q);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
const port=Number(process.env.PORT||8788);
createServer(async(req,res)=>{try{
 const chunks=[];let total=0;for await(const c of req){total+=c.length;if(total>24576){res.writeHead(413);res.end();return}chunks.push(c)}
 const body=chunks.length?Buffer.concat(chunks):undefined;
 const r=await worker.fetch(new Request('http://127.0.0.1:'+port+req.url,{method:req.method,headers:req.headers,body}),{CONTRIBUTOR_DB:db,CONTRIBUTOR_MODERN_MCP:modernMcp});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
}catch{res.writeHead(500);res.end()}}).listen(port,'127.0.0.1',()=>console.log('Local synthetic contributor MCP: http://127.0.0.1:'+port+'/mcp\nLocal ephemeral token: '+token+'\nDo not share this token. No data leaves this process.'));
