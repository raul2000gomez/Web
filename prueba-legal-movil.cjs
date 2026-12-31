const {chromium,devices}=require("playwright");const B="http://localhost:8099",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const dev of ["iPhone 13","iPhone SE"]){const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});
const q=await c.newPage();const err=[];q.on("pageerror",e=>err.push(e.message));
await q.goto(B+"/");await q.waitForTimeout(800);await q.click(".legali [data-legale=privacy]");await q.waitForTimeout(300);
for(const l of ["it","es"]){await q.click(`#dlg-legale .lg-lingue [data-lingua=${l}]`);await q.waitForTimeout(200);
const m=await q.evaluate(()=>{const d=document.querySelector("#dlg-legale");const t=[...d.querySelectorAll(".lg-schede button")].map(x=>x.getBoundingClientRect().top);const p=d.querySelector(".pie").getBoundingClientRect();return {filasTabs:new Set(t.map(Math.round)).size,pieDentro:[...d.querySelectorAll(".pie button")].every(x=>x.getBoundingClientRect().right<=d.getBoundingClientRect().right-8),pieAlto:Math.round(p.height),dlgBottom:Math.round(d.getBoundingClientRect().bottom),vh:innerHeight};});
console.log(dev,l,JSON.stringify(m),err.join("|")||"sin errores");
await q.screenshot({path:D+`t5-${dev.replace(/ /g,"")}-${l}.png`});}await c.close();}
await b.close();})();
