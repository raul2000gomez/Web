const {chromium,devices}=require("playwright");const B=process.env.B||"http://localhost:8099",D=process.env.D||"/tmp/";let mal=0;const v=(n,c)=>{if(!c)mal++;console.log(c?"ok  ":"MAL ",n)};
(async()=>{const b=await chromium.launch();
for(const [n,o] of [["pc",{viewport:{width:1440,height:690}}],["movil",{...devices["iPhone 13"]}]]){
 const cx=await b.newContext(o),p=await cx.newPage(),er=[];p.on("pageerror",e=>er.push(e.message));
 const foto=async(h,f)=>{await p.goto(B+"/"+h);await p.waitForTimeout(1500);await p.screenshot({path:D+n+"-"+f+".png"})};
 const visto=()=>p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const e=w.currentNode.parentElement;if(!/^(SCRIPT|STYLE)$/.test(e.tagName)&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.closest(".sr,dialog,.texto"))o.push(w.currentNode.data.trim())}return o.filter(Boolean).join("|")});
 for(const [h,f] of [["#inicio","0"],["#destinos","1"],["#lugares","2"],["#photocall","3"],["#info","4"],["#info-xperience","5"],["#info-photocall","6"],["#info-canarias","7"]]){await foto(h,f);const t=await visto();v(`${n} ${h} sin SMCONSIGLIERE; ${(await p.title())}`,!/SMCONSIGLIERE/i.test(t.replace(/parliamo@\S+?\.com/g,""))&&!/SMCONSIGLIERE/.test(await p.title()));v("   SMCONTATTI",/SMCONTATTI/.test(t)&&!/SMCONTATTO/.test(await p.content()));if(h=="#info")v("   sin título",t.split("SMCONTATTI").length==2)}
 const sl=s=>p.$$eval(s+" a",a=>a.map(x=>x.getAttribute("href").slice(6)).join());v("p1 "+await sl("#rejilla"),(await sl("#rejilla")).endsWith("espana,canarias"));v("p2 "+await sl("#rejilla-lugares"),(await sl("#rejilla-lugares"))=="tenerife,alicante,palermo,castellon,valencia,baleares");
 await p.goto(B+"/#photocall");await p.waitForTimeout(500);await p.click('.carpeta[data-b="xperience"]');await p.waitForTimeout(600);v("abre carpeta",/info-xperience/.test(p.url())&&!await p.locator("#visor").evaluate(x=>x.open));v("activo "+await p.locator('.menu a[aria-current]').textContent(),await p.locator('.menu a[aria-current]').textContent()=="SMXPERIENCE");
 v("plantilla+3",await p.locator("#galeria .pub").count()==4);await p.click(".volver");await p.waitForTimeout(500);v("vuelve",p.url().endsWith("#photocall"));
 await p.click('.foto[data-b="xperience"][data-f="0"]');await p.waitForTimeout(400);v("visor 1/3",(await p.textContent("#visor-cont"))=="1 / 3");
 await p.keyboard.press("Escape");await p.goto(B+"/#info-photocall");await p.waitForTimeout(500);await p.keyboard.press("Escape");await p.waitForTimeout(400);v("Esc vuelve a SMXPERIENCE "+p.url(),p.url().endsWith("#photocall"));
 // contenido guardado con la versión 8
 await p.evaluate(()=>{const c=JSON.parse(JSON.stringify(contenido));const ca=c.destinos.pop(),i=c.lista.findIndex(x=>x.slug=="valencia"),va=c.lista[i];c.destinos.push({...va,titulo:{es:"Valencia!",it:"V"},nombre:undefined});c.lista[i]={...ca,nombre:ca.titulo};c.version=8;localStorage.setItem("carlo-proto-contenido-v2",JSON.stringify(c))});await p.reload();await p.waitForTimeout(500);
 console.log(await p.evaluate(()=>contenido.version+contenido.destinos.map(x=>x.slug).join()+"/"+contenido.lista.map(x=>x.slug+x.nombre.es).join()+localStorage.length+Object.keys(localStorage)));
 v("migra v8",(await p.evaluate(()=>contenido.version+contenido.destinos.map(x=>x.slug).join()+"/"+contenido.lista.map(x=>x.slug+x.nombre.es).join())).match(/^10.*espana,canarias\/.*castellonCastellón,valenciaValencia!,baleares/));
 v(n+" sin errores "+er,!er.length);await cx.close()}
console.log("mal:",mal);await b.close()})()
