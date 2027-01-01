const {chromium,devices}=require("playwright");const D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["1600",{viewport:{width:1600,height:900}}],["1366",{viewport:{width:1366,height:768}}],["1280x600",{viewport:{width:1280,height:600}}],["1920",{viewport:{width:1920,height:1080}}],["ipad",{...devices["iPad Mini"]}],["iphone13",{...devices["iPhone 13"]}],["iphoneSE",{...devices["iPhone SE"]}],["movil-h",{...devices["iPhone 13 landscape"]}]]){
 const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const q=await c.newPage();const err=[];q.on("pageerror",e=>err.push(e.message));
 for(const pg of ["destinos","lugares","photocall","info"]){
 await q.goto("http://localhost:8099/vista-previa/#"+pg);await q.waitForTimeout(1300);
 const m=await q.evaluate(()=>{const N=document.querySelector("#nota-sm"),r=N.getBoundingClientRect(),vis=getComputedStyle(N).visibility==="visible"&&getComputedStyle(N).opacity>.5;
  const sec=document.querySelector(".pantalla:not([hidden]):not(.p-inicio)");const cs=[...sec.querySelectorAll(".marco,.foto")].map(x=>x.getBoundingClientRect()).filter(r=>r.height);
  const hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);
  const otros=[...cs,...[...document.querySelectorAll(".menu a,.paginador .flecha,.paginador ol")].map(x=>x.getBoundingClientRect()).filter(r=>r.height&&getComputedStyle(document.querySelector(".paginador")).visibility==="visible"||true)].filter(r=>r.height);
  const pg=document.querySelector(".paginador"),pgv=getComputedStyle(pg).visibility==="visible";
  const choca=[...cs,...[...document.querySelectorAll(".menu a")].map(x=>x.getBoundingClientRect()),...(pgv?[...pg.querySelectorAll(".flecha,ol")].map(x=>x.getBoundingClientRect()):[])].filter(r=>r.height).some(x=>hit(x,r));
  const abajo=cs.length?Math.round(Math.max(...cs.map(r=>r.bottom))):null;
  return {vis,caja:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],fondoCaja:Math.round(r.bottom),fondoTarjetas:abajo,choca,dentro:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=0,alto:cs.length?Math.round(cs[0].height):0}});
 console.log(n,pg,JSON.stringify(m));
 if(pg!=="info")await q.screenshot({path:D+`nota-${n}-${pg}.png`});}
 console.log(n,err.join("|")||"sin errores");await c.close();}
await b.close();})();
