// Aviso de SICILIAMEDIA (páginas 1, 2 y 3) y su apartado del panel
const {chromium,devices}=require("playwright");const B="http://localhost:8099",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
let bien=0,mal=0;const v=(n,ok,x="")=>{ok?bien++:mal++;console.log((ok?"ok   ":"MAL  ")+n+(ok?"":"  "+x));};
const visible=w=>w.evaluate(()=>{const N=document.querySelector("#nota-sm"),c=getComputedStyle(N);return c.visibility==="visible"&&+c.opacity>.5;});
const idioma=w=>w.evaluate(()=>[...document.querySelectorAll("#nota-sm [data-nota-l]")].filter(d=>!d.classList.contains("fuera")).map(d=>d.dataset.notaL).join(","));
(async()=>{const b=await chromium.launch();const er=[];
 for(const [tipo,opc] of [["pc",{viewport:{width:1440,height:900}}],["movil",{...devices["iPhone 13"]}]]){
  const cx=await b.newContext(opc);await cx.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});
  const w=await cx.newPage();w.on("pageerror",e=>er.push(e.message));
  await w.goto(B+"/vista-previa/");await w.waitForTimeout(1200);
  v(tipo+": portada: no sale",!(await visible(w)));
  for(const pg of ["destinos","lugares","photocall"]){await w.goto(B+"/vista-previa/#"+pg);await w.waitForTimeout(1000);v(tipo+": "+pg+": sale",await visible(w));}
  for(const pg of ["info","info-sicilia"]){await w.goto(B+"/vista-previa/#"+pg);await w.waitForTimeout(1000);v(tipo+": "+pg+": no sale",!(await visible(w)));}
  await w.goto(B+"/vista-previa/#destinos");await w.waitForTimeout(1000);
  const t=await w.evaluate(()=>document.querySelector('#nota-sm [data-nota-l="it"]').textContent);
  v(tipo+": texto de Carlo en italiano",/^SICILIAMEDIA\s*Le immagini e i contenuti di questo sito web sono forniti esclusivamente a titolo informativo professionale e in nessun caso a scopo commerciale o pubblicitario\. Grazie$/.test(t.trim()),t);
  v(tipo+": empieza en italiano",await idioma(w)==="it");
  const h0=await w.evaluate(()=>document.querySelector("#nota-sm").getBoundingClientRect().height);await w.mouse.move(2,2);await w.waitForTimeout(9000);
  v(tipo+": sin movimiento: a los 9 s sigue en italiano",await idioma(w)==="it");
  await w.click('#nota-sm [data-nota="es"]');await w.waitForTimeout(200);
  const h1=await w.evaluate(()=>document.querySelector("#nota-sm").getBoundingClientRect().height);
  v(tipo+": ES muestra el español, sin cambiar el tamaño del recuadro",await idioma(w)==="es"&&Math.abs(h1-h0)<1,h0+"/"+h1);
  await w.click('#nota-sm [data-nota="it"]');await w.waitForTimeout(200);
  v(tipo+": IT vuelve al italiano",await idioma(w)==="it");
  if(tipo==="pc"){
   const g=await w.evaluate(()=>{const n=document.querySelector("#nota-sm").getBoundingClientRect(),m=document.querySelector(".menu a").getBoundingClientRect(),ms=[...document.querySelectorAll("#rejilla .marco")].map(x=>x.getBoundingClientRect());return {ancho:Math.round(n.width)===Math.round(m.width),izq:Math.round(n.left)===Math.round(m.left),abajo:Math.abs(n.bottom-Math.max(...ms.map(r=>r.bottom)))<2}});
   v("pc: mismo ancho y lado que los botones; abajo, a la altura de las tarjetas",g.ancho&&g.izq&&g.abajo,JSON.stringify(g));
  }
  // Panel: cambiarlo
  const p=await cx.newPage();p.on("pageerror",e=>er.push(e.message));
  await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden]), #inicio:not([hidden])");
  if(await p.isVisible("#entrar")){await p.fill("#clave","prueba-1");await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");}
  await p.waitForTimeout(300);
  const hs=await p.evaluate(()=>[...document.querySelectorAll("#grupos h2")].map(h=>h.textContent).join("|"));
  v(tipo+": panel: apartado «Aviso de las páginas 1, 2 y 3» antes de SMCONTATTI",/Aviso de las páginas 1, 2 y 3\|SMCONTATTI\|Textos legales/.test(hs),hs);
  await p.click('#grupos button:has(b:text-is("Aviso SICILIAMEDIA"))');await p.waitForSelector("#legal:not([hidden])");
  v(tipo+": panel: título, explicación y sin la guía de los legales",(await p.textContent("#t-legal"))==="Avviso SICILIAMEDIA · Aviso SICILIAMEDIA"&&await p.isVisible("#intro-aviso")&&!(await p.isVisible("#legal .guia")));
  v(tipo+": panel: textos originales",(await p.inputValue("#lg-it")).startsWith("SICILIAMEDIA\nLe immagini")&&(await p.inputValue("#lg-es")).startsWith("SICILIAMEDIA\nImágenes"));
  await p.screenshot({path:D+`t7-${tipo}-panel.png`});
  await p.fill("#lg-it","SICILIAMEDIA PROVA\nRiga uno\n<b>due</b>");await p.fill("#lg-es","SICILIAMEDIA PRUEBA\nLínea uno");
  await p.click("#guardar-l");await p.waitForFunction(()=>/Guardado/.test(document.querySelector("#estado-l").textContent));v(tipo+": panel: guardar",true);
  await w.reload();await w.waitForTimeout(1500);
  const r=await w.evaluate(()=>({it:document.querySelector('#nota-sm [data-nota-l="it"]').innerHTML,es:document.querySelector('#nota-sm [data-nota-l="es"]').textContent}));
  v(tipo+": web: el texto del panel (título, salto de línea, código como texto)",r.it==='<p class="nota-tit">SICILIAMEDIA PROVA</p><p>Riga uno<br>&lt;b&gt;due&lt;/b&gt;</p>'&&r.es==="SICILIAMEDIA PRUEBALínea uno",JSON.stringify(r));
  await p.click('#volver3');await p.waitForSelector("#inicio:not([hidden])");
  v(tipo+": panel: «Cambiado por ti»",await p.locator('#grupos button:has(b:text-is("Aviso SICILIAMEDIA")) span.mias').count()===1);
  await p.click('#grupos button:has(b:text-is("Aviso SICILIAMEDIA"))');await p.waitForSelector("#legal:not([hidden])");
  await p.click("#originales-l");await p.click("#originales-l");await p.waitForFunction(()=>/original/.test(document.querySelector("#estado-l").textContent));
  await w.reload();await w.waitForTimeout(1500);
  v(tipo+": volver al original",/Le immagini e i contenuti/.test(await w.evaluate(()=>document.querySelector('#nota-sm [data-nota-l="it"]').textContent)));
  await cx.close();
 }
 v("sin errores de JS",!er.length,er.join(" | "));
 console.log(bien+" bien, "+mal+" mal");await b.close();})();
