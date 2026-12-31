const {chromium,devices}=require("playwright");const D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["1600",{viewport:{width:1600,height:900}}],["1366",{viewport:{width:1366,height:768}}],["1280x1024",{viewport:{width:1280,height:1024}}],["iphone13",{...devices["iPhone 13"]}],["iphonese",{...devices["iPhone SE"]}],["ipad",{...devices["iPad Mini"]}],["movil-horiz",{...devices["iPhone 13 landscape"]}]]){
 const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const q=await c.newPage();const err=[];q.on("pageerror",e=>err.push(e.message));
 await q.goto("http://localhost:8099/");await q.waitForTimeout(1500);
 const m=await q.evaluate(()=>{const R=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)}};const t=R(document.querySelector(".marca-txt")),s=R(document.querySelector("#marca-sub")),a=R(document.querySelector(".accesos")),tri=R(document.querySelector(".trinacria"));
  const tinta=el=>{const r=document.createRange();r.selectNodeContents(el.firstChild||el);const rs=[...r.getClientRects()];return Math.round(rs[rs.length-1].right-rs[0].left)};const solapa=(x,y)=>!(x.r<=y.l||y.r<=x.l||x.b<=y.t||y.b<=x.t);return {txt:t,sub:s,acc:a,subTocaAccesos:solapa(s,a),triTocaAccesos:solapa(tri,a),dentro:s.r<=innerWidth&&s.b<=innerHeight,anchoNombre:tinta(document.querySelector(".marca-txt")),anchoSub:tinta(document.querySelector("#marca-sub")),subFs:getComputedStyle(document.querySelector("#marca-sub")).fontSize};});
 console.log(n,JSON.stringify(m),err.join("|")||"sin errores");
 await q.screenshot({path:D+`p2-${n}.png`});await c.close();}
await b.close();})();
