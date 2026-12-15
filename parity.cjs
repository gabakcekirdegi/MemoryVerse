const fs=require('fs'),src=fs.readFileSync('game.js','utf8')
let db={},wrong=new Set(),meaning=false,aided=false,day=86400000,localStorage={},w={en:'lamp'},count=0
const run=new Function("state","let {record,wrong,day,localStorage,db}=state;return (aided,meaning,w,ok,t)=>{"+src.slice(src.indexOf('function span('),src.indexOf('function randomize('))+";review(w,ok,t)}")({record:()=>record(),wrong,day,localStorage,db})
let record=()=>db.lamp||{hits:0,miss:0,n:0,due:0,last:0,bias:0,loc:0,meaning:0,helps:0,clean:0}
for(const row of fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/)){
 const [t,ok,a,r,v,fields]=row.split(' ');wrong.clear();if(r==='true')wrong.add('lamp')
 meaning=v==='true';aided=a==='true';run(aided,meaning,w,ok==='true',+t)
 const d=db.lamp,actual=[d.hits,d.miss,d.n,d.due,d.last,d.bias,d.clean,d.loc,d.meaning,d.helps]
 if(!fields||fields.split(',').length!==10||fields.split(',').some((x,i)=>!(Math.abs(Number(x)-actual[i])<=(i===5?1e-9:0))))throw Error(row+' vs '+actual)
 count++
}
if(count!==50000)throw Error(count)
console.log('PASS Java / web parity',count)
