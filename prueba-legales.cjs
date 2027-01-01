// Textos legales desde el panel y teléfono nuevo
const {chromium,devices}=require("playwright");const B="http://localhost:8099",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
let bien=0,mal=0;const v=(n,ok,x="")=>{ok?bien++:mal++;console.log((ok?"ok   ":"MAL  ")+n+(ok?"":"  "+x));};
(async()=>{const b=await chromium.launch();const er=[];
 for(const [tipo,opc] of [["movil",{...devices["iPhone 13"]}],["pc",{viewport:{width:1280,height:800}}]]){
 const cx=await b.newContext(opc);await cx.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});
 const p=await cx.newPage();p.on("pageerror",e=>er.push(e.message));p.on("dialog",d=>d.accept());
 await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden]), #inicio:not([hidden])");
 if(await p.isVisible("#entrar")){await p.fill("#clave","prueba-1");await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");}
 await p.waitForTimeout(300);
 const items=await p.evaluate(()=>{const h=[...document.querySelectorAll("#grupos h2")].find(x=>x.textContent==="Textos legales");return h?[...h.nextElementSibling.querySelectorAll("b")].map(x=>x.textContent):[];});
 v(tipo+": panel, «Textos legales» con los 4",items.join("|")==="Informazioni aziendali|Note legali|Privacy|Cookie",items.join("|"));
 await p.click('#grupos button:has(b:text-is("Note legali"))');await p.waitForSelector("#legal:not([hidden])");
 const it0=await p.inputValue("#lg-it"),es0=await p.inputValue("#lg-es");
 v(tipo+": se ven los textos originales (italiano y español)",it0.startsWith("# Note legali")&&es0.startsWith("# Aviso legal")&&/## 1\. Contenuti/.test(it0),it0.slice(0,40)+"/"+es0.slice(0,40));
 const lay=await p.evaluate(()=>{const a=document.querySelector("#lg-it").getBoundingClientRect(),e=document.querySelector("#lg-es").getBoundingClientRect();return {itIzq:a.left<e.left||a.top<e.top,sinBarra:document.querySelector("#lg-it").scrollHeight<=document.querySelector("#lg-it").clientHeight+3};});
 v(tipo+": italiano primero y el cuadro crece con el texto",lay.itIzq&&lay.sinBarra,JSON.stringify(lay));
 await p.screenshot({path:D+`t6-${tipo}-editor.png`});
 const it1=it0.replace("## 1. Contenuti","## 1. Contenuti PROVA-"+tipo)+"\n<img src=x onerror=window.MALO=1> **grassetto** [vai alla privacy](privacy)\n",es1=es0.replace("## 1. Contenidos","## 1. Contenidos PRUEBA-"+tipo);
 await p.fill("#lg-it",it1);await p.fill("#lg-es",es1);await p.click("#guardar-l");await p.waitForFunction(()=>/Guardado/.test(document.querySelector("#estado-l").textContent));
 v(tipo+": guardar",true);
 await p.fill("#lg-it","   ");await p.click("#guardar-l");await p.waitForFunction(()=>/Escribe el texto en italiano/.test(document.querySelector("#estado-l").textContent));v(tipo+": vacío, avisa y no guarda",true);
 await p.click("#volver3");await p.waitForSelector("#inicio:not([hidden])");
 v(tipo+": en la lista, «Cambiado por ti»",await p.locator('#grupos button:has(b:text-is("Note legali")) span.mias').count()===1);
 // Web
 const w=await cx.newPage();w.on("pageerror",e=>er.push(e.message));await w.goto(B+"/vista-previa/");await w.waitForTimeout(1500);
 await w.click(".legali [data-legale=note]");await w.waitForTimeout(300);
 const r=await w.evaluate(()=>{const it=document.querySelector("#lg-note div[data-lingua=it]");return {h:[...it.querySelectorAll("h3")].some(h=>h.textContent==="1. Contenuti PROVA-"+(innerWidth<600?"movil":"pc")),img:!!document.querySelector("#dlg-legale img"),malo:!!window.MALO,txt:it.textContent.includes("<img src=x"),b:!!it.querySelector("b"),enlace:!!it.querySelector(".lg-link[data-legale=privacy]")};});
 v(tipo+": web: el texto del panel, en italiano",r.h,JSON.stringify(r));
 v(tipo+": web: el código se ve como texto (no se ejecuta)",!r.img&&!r.malo&&r.txt,JSON.stringify(r));
 v(tipo+": web: negrita y enlace interno",r.b&&r.enlace,JSON.stringify(r));
 await w.click("#lg-note div[data-lingua=it] .lg-link[data-legale=privacy] >> nth=-1");await w.waitForTimeout(300);
 v(tipo+": web: el enlace lleva a la privacy",await w.evaluate(()=>!document.querySelector("#lg-privacy").hidden));
 await w.click("#dlg-legale .lg-schede [data-scheda=note]");await w.click("#dlg-legale .lg-lingue [data-lingua=es]");await w.waitForTimeout(200);
 v(tipo+": web: el español del panel",await w.evaluate(()=>[...document.querySelectorAll("#lg-note div[data-lingua=es] h3")].some(h=>/PRUEBA-/.test(h.textContent))));
 await w.screenshot({path:D+`t6-${tipo}-web.png`});
 await w.click("#dlg-legale .pie [data-legale=chiudi]");
 // Cookies
 await p.click('#grupos button:has(b:text-is("Cookie"))');await p.waitForSelector("#legal:not([hidden])");
 const ck=await p.inputValue("#lg-it");await p.fill("#lg-it",ck.replace("## 1. Cosa sono i cookie?","## 1. Cosa sono i cookie? (PROVA)"));await p.click("#guardar-l");await p.waitForFunction(()=>/Guardado/.test(document.querySelector("#estado-l").textContent));
 await w.reload();await w.waitForTimeout(1500);await w.click(".enlace-cookies");await w.waitForTimeout(300);
 const c=await w.evaluate(()=>({h:[...document.querySelectorAll("#ck-it h3")].some(h=>h.textContent.includes("(PROVA)")),id:!!document.querySelector("#ck-it h2#ck-titolo"),links:document.querySelectorAll("#ck-it a[target=_blank]").length}));
 v(tipo+": cookies: el texto del panel, con su título y enlaces",c.h&&c.id&&c.links>=4,JSON.stringify(c));
 await w.click("[data-cookies=cerrar] >> nth=0");
 // Volver al original
 for(const n of ["Cookie","Note legali"]){await p.click("#volver3");await p.waitForSelector("#inicio:not([hidden])");await p.click(`#grupos button:has(b:text-is("${n}"))`);await p.waitForSelector("#legal:not([hidden])");await p.click("#originales-l");await p.click("#originales-l");await p.waitForFunction(()=>/original/.test(document.querySelector("#estado-l").textContent));}
 v(tipo+": volver al original",(await p.inputValue("#lg-it")).startsWith("# Note legali")&&!(await p.inputValue("#lg-it")).includes("PROVA"));
 await w.reload();await w.waitForTimeout(1500);
 v(tipo+": web: otra vez el original",await w.evaluate(()=>[...document.querySelectorAll("#lg-note div[data-lingua=it] h3")].some(h=>h.textContent==="1. Contenuti")&&!document.body.innerHTML.includes("PROVA")&&!!document.querySelector("#lg-note .lg-link[data-scheda=privacy]")));
 // Teléfono
 await w.goto(B+"/vista-previa/#info");await w.waitForTimeout(1200);
 const t=await w.evaluate(()=>({tel:document.querySelector("#ct-tel").getAttribute("href"),wa:document.querySelector("#ct-wa").getAttribute("href"),tg:document.querySelector("#ct-tg").getAttribute("href"),viejo:[...document.querySelectorAll("a")].some(a=>a.href.includes("642793034"))||document.body.innerText.includes("642")}));
 v(tipo+": teléfono, WhatsApp y Telegram: +34 741 088 975",t.tel==="tel:+34741088975"&&t.wa==="https://wa.me/34741088975"&&t.tg==="https://t.me/+34741088975"&&!t.viejo,JSON.stringify(t));
 await cx.close();}
 // Teléfono antiguo guardado en el navegador (modo edición): pasa al nuevo
 const c2=await b.newContext();await c2.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1");localStorage.setItem("carlo-proto-contenido-v2",JSON.stringify({version:10,contacto:{correo:"ciao@smconsigliere.com",telefono:"+34 642 793 034",whatsapp:"+34 642 793 034",telegram:"+34 642 793 034"}}))}catch(e){}});
 const w2=await c2.newPage();await w2.goto(B+"/vista-previa/#info");await w2.waitForTimeout(1200);
 v("teléfono antiguo guardado → el nuevo",await w2.evaluate(()=>document.querySelector("#ct-wa").getAttribute("href"))==="https://wa.me/34741088975");
 v("sin errores de JavaScript",!er.length,er.join(" | "));
 console.log(`${bien} bien, ${mal} mal`);await b.close();})();
