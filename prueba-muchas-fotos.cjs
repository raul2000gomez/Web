// Subir por encima de 30 fotos en un apartado (servidor local)
const {chromium}=require("playwright");const B="http://localhost:8099";
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900}});const p=await c.newPage();const er=[];p.on("pageerror",e=>er.push(e.message));
await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden]), #inicio:not([hidden])");
if(await p.isVisible("#entrar")){await p.fill("#clave","prueba-1");await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");}
const r=await p.evaluate(async()=>{
 const cv=document.createElement("canvas");cv.width=60;cv.height=80;const x=cv.getContext("2d");
 const blob=n=>new Promise(ok=>{x.fillStyle=`hsl(${n*7},60%,50%)`;x.fillRect(0,0,60,80);cv.toBlob(ok,"image/jpeg",.8)});
 let ult;for(let i=0;i<35;i++){const d=new FormData();d.append("seccion","europa");d.append("grande",await blob(i),"g.jpg");d.append("pequena",await blob(i),"p.jpg");
  ult=await fetch("/api/panel",{method:"POST",body:d,headers:{"X-Panel":"1"}});if(!ult.ok)return {i,st:ult.status,t:await ult.text()};}
 const j=await (await fetch("/api/panel",{headers:{"X-Panel":"1"}})).json();const s=j.secciones.find(s=>s.slug==="europa");return {n:s.fotos.length,max:s.max};});
console.log(JSON.stringify(r));
await p.goto(B+"/panel/#europa");await p.reload();await p.waitForSelector("#fotos li img");await p.waitForTimeout(500);
console.log("panel:",await p.locator("#fotos li img").count(),"miniaturas; subir activo:",!(await p.isDisabled("#subir")));
const w=await c.newPage();await w.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});await w.goto(B+"/vista-previa/#info-europa");await w.waitForTimeout(1500);
console.log("web visor:",await w.textContent("#visor-cont"));
const borr=await p.evaluate(async()=>{const j=await (await fetch("/api/panel",{headers:{"X-Panel":"1"}})).json();for(const id of j.secciones.find(s=>s.slug==="europa").fotos)await fetch("/api/panel",{method:"POST",headers:{"X-Panel":"1","Content-Type":"application/json"},body:JSON.stringify({accion:"borrar",seccion:"europa",foto:id})});const k=await (await fetch("/api/panel",{headers:{"X-Panel":"1"}})).json();return k.secciones.find(s=>s.slug==="europa").fotos.length;});
console.log("limpieza, quedan:",borr);
console.log(er.join("|")||"sin errores");await b.close();})();
