const {chromium,devices}=require("playwright");const D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["1600",{viewport:{width:1600,height:900}}],["1366",{viewport:{width:1366,height:768}}],["1920",{viewport:{width:1920,height:1080}}],["iphone13",{...devices["iPhone 13"]}],["ipad",{...devices["iPad Mini"]}],["movil-h",{...devices["iPhone 13 landscape"]}]]){
 const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const q=await c.newPage();const err=[];q.on("pageerror",e=>err.push(e.message));
 await q.goto("http://localhost:8099/vista-previa/#destinos");await q.waitForTimeout(1500);
 const m=await q.evaluate(()=>{const ms=[...document.querySelectorAll("#rejilla .marco")].map(x=>x.getBoundingClientRect());const ex=document.querySelector("#rejilla li.extra .marco").getBoundingClientRect();const f1=ms.slice(0,4),f2=ms.slice(4,8);
  return {n:ms.length,altos:[...new Set(ms.map(r=>Math.round(r.height)))],dentro:ms.every(r=>r.right<=innerWidth&&r.left>=0&&r.bottom<=innerHeight&&r.top>=0),solapan:ms.some((a,i)=>ms.some((b,j)=>i<j&&!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))),extraDerecha:ex.left>Math.max(...ms.slice(0,8).map(r=>r.right))-1,extraCentro:Math.round((ex.top+ex.bottom)/2),filasCentro:Math.round((f1[0].top+f2[0].bottom)/2)}});
 console.log(n,JSON.stringify(m),err.join("|")||"ok");await q.screenshot({path:D+`copy-${n}.png`});
 if(n==="1600"){await q.click("#rejilla li.extra a");await q.waitForTimeout(1200);console.log("visor:",await q.evaluate(()=>document.querySelector("#visor").open+" "+document.querySelector("#visor-cont").textContent+" "+location.hash));await q.screenshot({path:D+`copy-visor.png`});}
 await c.close();}
await b.close();})();
