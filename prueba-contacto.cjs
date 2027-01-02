const {chromium,devices}=require("playwright");const D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["1600",{viewport:{width:1600,height:900},deviceScaleFactor:2}],["1366",{viewport:{width:1366,height:768}}],["iphone13",{...devices["iPhone 13"]}],["iphoneSE",{...devices["iPhone SE"]}],["movil-h",{...devices["iPhone 13 landscape"]}]]){
 const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const q=await c.newPage();const er=[];q.on("pageerror",e=>er.push(e.message));
 await q.goto("http://localhost:8099/vista-previa/#info");await q.waitForTimeout(1500);
 const m=await q.evaluate(()=>[...document.querySelectorAll(".contacto a")].filter(a=>a.offsetParent).map(a=>{const r=a.getBoundingClientRect(),sp=a.querySelector("span");return `${a.id}: «${sp.textContent}» ${a.getAttribute("href")} ${Math.round(r.width)}x${Math.round(r.height)} cortado:${sp.scrollWidth>sp.clientWidth+1} dentro:${r.left>=0&&r.right<=innerWidth}`}));
 console.log(n,JSON.stringify(m,null,0),er.join("|")||"sin errores");
 await q.screenshot({path:D+`contacto-${n}.png`});await c.close();}
await b.close();})();
