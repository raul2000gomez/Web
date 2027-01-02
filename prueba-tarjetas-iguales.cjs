const {chromium,devices}=require("playwright");const D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["1600",{viewport:{width:1600,height:900}}],["1366",{viewport:{width:1366,height:768}}],["1024",{viewport:{width:1024,height:768}}],["ipad",{...devices["iPad Mini"]}],["iphone13",{...devices["iPhone 13"]}],["movil-h",{...devices["iPhone 13 landscape"]}]]){
 const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const q=await c.newPage();const er=[];q.on("pageerror",e=>er.push(e.message));
 for(const pg of ["destinos","lugares","photocall"]){await q.goto("http://localhost:8099/vista-previa/#"+pg);await q.waitForTimeout(1300);
  const m=await q.evaluate(()=>{const ms=[...document.querySelectorAll(".pantalla:not([hidden]) .marco, .pantalla:not([hidden]) .foto")].map(x=>x.getBoundingClientRect());const hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);const N=document.querySelector("#nota-sm").getBoundingClientRect();
   return {n:ms.length,tam:[...new Set(ms.map(r=>Math.round(r.width)+"x"+Math.round(r.height)))],forma:[...new Set(ms.map(r=>(r.width/r.height).toFixed(2)))],dentro:ms.every(r=>r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight),solapan:ms.some((a,i)=>ms.some((b,j)=>i<j&&hit(a,b))),nota:ms.some(r=>hit(r,N))}});
  console.log(n,pg,JSON.stringify(m));if(n==="1600"||n==="iphone13")await q.screenshot({path:D+`forma-${n}-${pg}.png`});}
 console.log(n,er.join("|")||"sin errores");await c.close();}
await b.close();})();
