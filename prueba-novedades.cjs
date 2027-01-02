// Pruebas de: textos SMCONTATTI (más grandes, con aire, deslizan a la par), cookies, imagen fija de SMXPERIENCE,
// tarjetas iguales (2:3, Carlo), una foto grande con flechas dentro, fondos desde el panel y letras locales
const {chromium,devices}=require("playwright");const B="http://localhost:8099",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
let bien=0,mal=0;const v=(n,ok,x="")=>{ok?bien++:mal++;console.log((ok?"ok   ":"MAL  ")+n+(ok?"":"  "+x));};
(async()=>{const b=await chromium.launch();const er=[],fuera=[];
 const vigila=pg=>{pg.on("pageerror",e=>er.push(e.message));pg.on("request",r=>{const u=r.url();if(/googleapis|gstatic/.test(u))fuera.push(u);});};
 // ---- Cookies (sin aviso aceptado)
 const c0=await b.newContext({viewport:{width:1440,height:900}});const q=await c0.newPage();vigila(q);
 await q.goto(B+"/vista-previa/");await q.waitForTimeout(900);
 v("cookies: aviso la primera vez",await q.isVisible("#cookies"));await q.screenshot({path:D+"t4-cookies.png"});
 await q.click("#cookies .mas");await q.waitForTimeout(300);v("cookies: «Más información» abre la política",await q.evaluate(()=>document.querySelector("#dlg-cookies").open));
 await q.screenshot({path:D+"t4-politica.png"});
 v("cookies: se abre en italiano",await q.evaluate(()=>!document.querySelector("#ck-it").hidden&&document.querySelector("#ck-es").hidden&&document.querySelector("#dlg-cookies").lang==="it"));
 v("cookies: texto de Carlo completo",await q.evaluate(()=>document.querySelectorAll("#ck-it h3").length>=8&&document.querySelectorAll("#ck-es h3").length>=8));
 await q.click("#dlg-cookies .lg-schede [data-lingua=es]");await q.waitForTimeout(200);
 v("cookies: pestaña Español",await q.evaluate(()=>document.querySelector("#ck-it").hidden&&!document.querySelector("#ck-es").hidden));
 await q.screenshot({path:D+"t4-politica-es.png"});
 await q.click("#dlg-cookies .lg-x");await q.click("#cookies .mas");await q.waitForTimeout(300);
 v("cookies: al volver a abrir, italiano",await q.evaluate(()=>!document.querySelector("#ck-it").hidden));
 await q.click("#ck-it .lg-link[data-legale=privacy]");await q.waitForTimeout(300);
 v("cookies → privacy",await q.evaluate(()=>!document.querySelector("#dlg-cookies").open&&document.querySelector("#dlg-legale").open&&!document.querySelector("#lg-privacy").hidden));
 await q.click("#dlg-legale .lg-x");await q.click("#cookies .mas");await q.waitForTimeout(300);
 await q.click("#ck-it .lg-link[data-legale=azienda]");await q.waitForTimeout(300);
 v("cookies → aziendali",await q.evaluate(()=>!document.querySelector("#dlg-cookies").open&&!document.querySelector("#lg-azienda").hidden));
 await q.click("#dlg-legale .lg-x");await q.click("#cookies .mas");await q.waitForTimeout(300);
 await q.click("[data-cookies=cerrar]");await q.click("#cookies .si");v("cookies: «Aceptar» lo quita",await q.isHidden("#cookies"));
 await q.reload();await q.waitForTimeout(700);v("cookies: no vuelve a salir",await q.isHidden("#cookies"));
 await q.click(".enlace-cookies");await q.waitForTimeout(300);v("cookies: el enlace de la portada abre la política",await q.evaluate(()=>document.querySelector("#dlg-cookies").open));
 await q.keyboard.press("Escape");
 // Portada: SMCONSIGLIERE POLITICA bajo el nombre, mismo ancho, sin tocar los botones
 {const m=await q.evaluate(()=>{const t=e=>{const r=document.createRange();r.selectNodeContents(e.firstChild);const rs=[...r.getClientRects()];return {l:rs[0].left,r:rs[rs.length-1].right,b:rs[0].bottom,t:rs[0].top}};const a=t(document.querySelector(".marca-txt")),b=t(document.querySelector("#marca-sub")),acc=document.querySelector(".accesos").getBoundingClientRect();return {txt:document.querySelector("#marca-sub").textContent,dl:Math.abs(a.l-b.l),dw:Math.abs((a.r-a.l)-(b.r-b.l))/(a.r-a.l),debajo:b.t>a.t,libre:b.l>acc.right||b.t>acc.bottom};});
  v("portada: subtítulo SMCONSIGLIERE POLITICA, alineado y del mismo ancho",m.txt==="SMCONSIGLIERE POLITICA"&&m.dl<4&&m.dw<.03&&m.debajo&&m.libre,JSON.stringify(m));}
 // Informazioni legali (en italiano)
 v("pie: 4 enlaces legales",await q.locator(".legali button").count()===4);
 for(const [k,txt] of [["azienda","Marchio siciliano"],["note","Legge spagnola 34/2002"],["privacy","Responsabile della protezione dei dati"]]){
  await q.click(`.legali [data-legale=${k}]`);await q.waitForTimeout(250);
  const ok=await q.evaluate(([k,txt])=>{const d=document.querySelector("#dlg-legale"),sec=[...d.querySelectorAll("section")].filter(x=>!x.hidden);return d.open&&sec.length===1&&sec[0].dataset.scheda===k&&sec[0].textContent.includes(txt)&&d.querySelector(`.lg-schede [data-scheda=${k}]`).getAttribute("aria-selected")==="true";},[k,txt]);
  v(`legale «${k}» se abre en su pestaña`,ok);await q.click("#dlg-legale .pie [data-legale=chiudi]");await q.waitForTimeout(150);
 }
 await q.click(".legali [data-legale=note]");await q.click("#lg-note .lg-link[data-scheda=privacy]");await q.waitForTimeout(200);
 v("note legali → privacy",await q.evaluate(()=>!document.querySelector("#lg-privacy").hidden));
 await q.click("#lg-privacy .lg-link[data-cookies]");await q.waitForTimeout(300);
 v("privacy → cookie",await q.evaluate(()=>document.querySelector("#dlg-cookies").open&&!document.querySelector("#dlg-legale").open));
 await q.click("[data-cookies=cerrar]");
 // Avisos legales en los 2 idiomas, italiano por defecto
 await q.click(".legali [data-legale=note]");await q.waitForTimeout(250);
 const vis=()=>q.evaluate(()=>{const d=document.querySelector("#dlg-legale");const s=d.querySelector("section:not([hidden])");return {lang:d.lang,it:!s.querySelector("div[data-lingua=it]").hidden,es:!s.querySelector("div[data-lingua=es]").hidden,tab:d.querySelector(".lg-schede [aria-selected=true]").innerText.trim(),cerrar:d.querySelector(".pie [data-legale=chiudi]").innerText.trim(),sec:s.id};});
 let wl=await vis();v("legale: se abre en italiano",wl.lang==="it"&&wl.it&&!wl.es&&wl.tab==="NOTE LEGALI"&&wl.cerrar==="Chiudi",JSON.stringify(wl));
 await q.click("#dlg-legale .lg-lingue [data-lingua=es]");await q.waitForTimeout(200);
 wl=await vis();v("legale: botón Español",wl.lang==="es"&&!wl.it&&wl.es&&wl.tab==="AVISO LEGAL"&&wl.cerrar==="Cerrar",JSON.stringify(wl));
 await q.screenshot({path:D+"t4-legale-es.png"});
 await q.click("#dlg-legale .lg-schede [data-scheda=privacy]");await q.waitForTimeout(200);
 wl=await vis();v("legale: al cambiar de pestaña sigue en español",wl.sec==="lg-privacy"&&wl.es&&wl.tab==="PRIVACIDAD",JSON.stringify(wl));
 v("legale: textos en español completos",await q.evaluate(()=>["azienda","note","privacy"].every(k=>document.querySelector(`#lg-${k} div[data-lingua=es]`).textContent.length>500)&&document.querySelectorAll("#lg-note div[data-lingua=es] h3").length===document.querySelectorAll("#lg-note div[data-lingua=it] h3").length));
 await q.click("#lg-privacy div[data-lingua=es] .lg-link[data-cookies]");await q.waitForTimeout(300);
 v("privacidad → cookies en español",await q.evaluate(()=>document.querySelector("#dlg-cookies").open&&!document.querySelector("#ck-es").hidden));
 await q.click("#ck-es .lg-link[data-legale=privacy]");await q.waitForTimeout(300);
 wl=await vis();v("cookies en español → privacidad en español",wl.sec==="lg-privacy"&&wl.es,JSON.stringify(wl));
 await q.click("#dlg-legale .pie [data-legale=chiudi]");await q.click(".legali [data-legale=azienda]");await q.waitForTimeout(250);
 wl=await vis();v("legale: al volver a abrir, italiano",wl.lang==="it"&&wl.it&&wl.sec==="lg-azienda",JSON.stringify(wl));
 await q.click("#dlg-legale .pie [data-legale=chiudi]");
 const r0=await c0.newPage();vigila(r0);await r0.goto(B+"/");await r0.waitForTimeout(700);v("portada pública: enlace de cookies",await r0.isVisible(".enlace-cookies"));
 const fu=await q.evaluate(async()=>{await document.fonts.ready;return ["Manrope","Montserrat","Bodoni Moda"].map(f=>document.fonts.check(`16px "${f}"`));});
 v("letras cargadas desde la propia web",fu.every(Boolean)&&!fuera.length,JSON.stringify(fu)+fuera.join(","));
 await c0.close();
 // ---- Panel: portada 4:5 en Sicilia + 3 dentro; fondo de portada
 const cx=await b.newContext({...devices["iPhone 13"]});await cx.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});
 const p=await cx.newPage();vigila(p);p.on("dialog",d=>d.accept());
 await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden])");await p.fill("#clave","prueba-1");await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");
 await p.click(".lista button:has-text('Sicilia')");await p.waitForSelector("#apartado:not([hidden])");await p.waitForFunction(()=>document.querySelector('#archivos').multiple);await p.setInputFiles("#archivos",[D+"x.jpg",D+"v.jpg",D+"h.jpg",D+"x.jpg"]);
 await p.waitForFunction(()=>/subidas/.test(document.querySelector("#estado").textContent),null,{timeout:60000});
 await p.goto(B+"/panel/#fondo-portada");await p.reload();await p.waitForSelector("#apartado:not([hidden])");
 v("panel fondo: «Subir un fondo», de una en una",(await p.textContent("#subir"))==="Subir un fondo"&&!(await p.$eval("#archivos",x=>x.multiple)));
 await p.setInputFiles("#archivos",[D+"mv.jpg"]);await p.waitForFunction(()=>/Fondo cambiado/.test(document.querySelector("#estado").textContent),null,{timeout:60000});
 const idF=await p.evaluate(()=>document.querySelector("#fotos img").src.match(/fotos\/([0-9a-f]{32})/)[1]);
 const dims=await p.evaluate(async id=>{const im=new Image();im.src=`/fotos/${id}.jpg`;await im.decode();return [im.naturalWidth,im.naturalHeight];},idF);
 v("fondo recortado con la forma del original (1671 × 941)",Math.abs(dims[0]/dims[1]-1671/941)<.01&&dims[0]<=2400,JSON.stringify(dims));
 await p.screenshot({path:D+"t4-panel-fondo.png",fullPage:true});
 await p.goto(B+"/panel/");await p.reload();await p.waitForSelector("#inicio:not([hidden])");await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.screenshot({path:D+"t4-panel-lista.png"});
 v("panel: el fondo dice «El tuyo»",await p.locator(".lista button:has-text('Fondo de la portada') span.mias").count()==1);
 // ---- Web en ordenador
 const c2=await b.newContext({viewport:{width:1600,height:764}});await c2.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});
 const w=await c2.newPage();vigila(w);
 await w.goto(B+"/vista-previa/");await w.waitForTimeout(1200);
 v("web: fondo de la portada, el subido",(await w.$eval(".capa-portada",x=>x.style.backgroundImage)).includes(idF));await w.screenshot({path:D+"t4-portada-fondo.png"});
 await w.evaluate(()=>location.hash="destinos");await w.waitForTimeout(1200);
 const fr=await w.evaluate(()=>[...document.querySelectorAll("#rejilla .marco")].map(m=>{const r=m.getBoundingClientRect();return +(r.width/r.height).toFixed(3);}));
 v("todas las tarjetas iguales, 2:3 como la del «cuore» (aunque la portada sea 4:5)",fr.every(x=>Math.abs(x-.6667)<.01),JSON.stringify(fr));
 const ent=await w.evaluate(()=>{const im=document.querySelector("img[data-tarjeta='sicilia']"),m=im.closest(".marco").getBoundingClientRect(),r=im.getBoundingClientRect();return getComputedStyle(im).objectFit==="cover"&&Math.abs(r.width-m.width)<3.5&&Math.abs(r.height-m.height)<3.5;});v("la portada llena la tarjeta (sin huecos)",ent);
 await w.screenshot({path:D+"t4-sicilia.png"});
 {const m=await w.evaluate(()=>{const rs=[...document.querySelectorAll("#rejilla .marco")].map(x=>x.getBoundingClientRect());const menu=[...document.querySelectorAll(".menu a")].map(a=>a.getBoundingClientRect());const cm=(Math.min(...menu.map(r=>r.top))+Math.max(...menu.map(r=>r.bottom)))/2;
   return {altos:[...new Set(rs.map(r=>Math.round(r.height)))],dentro:rs.every(r=>r.right<=innerWidth-10&&r.bottom<=innerHeight&&r.top>=0),solapan:rs.some((a,i)=>rs.some((b,j)=>i<j&&!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))),menuCentro:Math.round(cm),mitad:innerHeight/2};});
  v("SICILIAMEDIA: todas las tarjetas con el mismo alto",m.altos.length===1&&m.dentro&&!m.solapan,JSON.stringify(m));
  v("SICILIAMEDIA: botones en el medio de la altura",Math.abs(m.menuCentro-m.mitad)<3,JSON.stringify(m));}
 await w.evaluate(()=>location.hash="photocall");await w.waitForTimeout(1200);
 {const c=await w.evaluate(()=>{const menu=[...document.querySelectorAll(".menu a")].map(a=>a.getBoundingClientRect());return (Math.min(...menu.map(r=>r.top))+Math.max(...menu.map(r=>r.bottom)))/2-innerHeight/2;});v("SMXPERIENCE: botones en el medio",Math.abs(c)<3,String(c));}
 await w.evaluate(()=>location.hash="info");await w.waitForTimeout(1200);
 {const c=await w.evaluate(()=>{const menu=[...document.querySelectorAll(".menu a")].map(a=>a.getBoundingClientRect());return Math.round(Math.min(...menu.map(r=>r.top)));});v("SMCONTATTI: botones donde estaban",c<260,String(c));}
 await w.evaluate(()=>location.hash="destinos");await w.waitForTimeout(1200);
 await w.click("a[href='#info-sicilia']");await w.waitForTimeout(1400);
 // Carlo: al entrar, directamente el visor (foto grande, flechas a los lados, × y «1 / N»); sin título, «volver» ni puntos
 const vz=()=>w.evaluate(()=>{const d=document.querySelector("#visor"),im=document.querySelector("#visor-img"),r=im.getBoundingClientRect();const vis=e=>{const x=document.querySelector(e);if(!x)return false;const r=x.getBoundingClientRect();return r.width>0&&getComputedStyle(x).visibility!=="hidden"&&!x.closest("[hidden]")};
   return {open:d.open,cont:document.querySelector("#visor-cont").textContent,ref:im.src.match(/[0-9a-f]{32}/)?.[0],rat:r.width/r.height,nat:im.naturalWidth/im.naturalHeight,alto:r.height,ant:vis("#visor-ant"),sig:vis("#visor-sig"),titulo:vis("#t-info"),volver:vis(".volver"),puntos:vis("#galeria-pag"),hash:location.hash};});
 let g1=await vz();const api=await w.evaluate(async()=>(await (await fetch("/api/fotos")).json()).sicilia);
 v("dentro: se abre directamente el visor en la 1.ª",g1.open&&g1.cont==="1 / "+api.length&&g1.ref===api[0],JSON.stringify(g1));
 v("dentro: sin título, sin «← SICILIAMEDIA» y sin puntos",!g1.titulo&&!g1.volver&&!g1.puntos,JSON.stringify(g1));
 v("dentro: flechas a los lados y foto entera y grande",g1.ant&&g1.sig&&Math.abs(g1.rat-g1.nat)<.03&&g1.alto>300,JSON.stringify(g1));
 await w.screenshot({path:D+"t4-dentro-1.png"});
 await w.click("#visor-sig");await w.waitForTimeout(700);let g2=await vz();
 v("flecha: pasa a la 2.ª en el orden del panel",g2.cont==="2 / "+api.length&&g2.ref===api[1],JSON.stringify(g2));
 await w.keyboard.press("ArrowRight");await w.waitForTimeout(500);g2=await vz();v("tecla →: 3.ª",g2.cont==="3 / "+api.length&&g2.ref===api[2],JSON.stringify(g2));
 await w.click("#visor-cerrar");await w.waitForTimeout(900);
 v("× vuelve a SICILIAMEDIA",await w.evaluate(()=>location.hash==="#destinos"&&!document.querySelector("#visor").open));
 await w.click("a[href='#info-sicilia']");await w.waitForTimeout(1200);await w.keyboard.press("Escape");await w.waitForTimeout(900);
 v("Esc también vuelve",await w.evaluate(()=>location.hash==="#destinos"&&!document.querySelector("#visor").open));
 await w.goBack();await w.waitForTimeout(1200);v("«atrás» del navegador: otra vez el visor",(await vz()).open);
 await w.goBack();await w.waitForTimeout(1200);v("«atrás» otra vez: sale de la ficha y el visor se cierra",await w.evaluate(()=>location.hash==="#destinos"&&!document.querySelector("#visor").open));
 // SMXPERIENCE: imagen fija
 await w.evaluate(()=>location.hash="photocall");await w.waitForTimeout(900);await w.click('.carpeta[data-b="xperience"]');await w.waitForTimeout(500);
 v("SMXPERIENCE: la imagen de la derecha no hace nada",await w.evaluate(()=>location.hash==="#photocall"&&!document.querySelector("#visor").open));
 v("web: fondo interior, el original",(await w.$eval(".capa-interior",x=>x.style.backgroundImage))==="");
 // SMCONTATTI: letra ≥ 16 y aire; si no cabe, desliza a la par
 for(const [ww,hh] of [[1600,764],[1920,1080],[1280,720],[2560,1440]]){
  await w.setViewportSize({width:ww,height:hh});await w.evaluate(()=>location.hash="info");await w.waitForTimeout(900);
  const t=await w.evaluate(()=>{const c=document.querySelector(".columnas"),es=document.querySelector("#texto-es"),it=document.querySelector("#texto-it"),p=es.querySelector("p");return {fs:parseFloat(getComputedStyle(p).fontSize),lh:parseFloat(getComputedStyle(p).lineHeight)/parseFloat(getComputedStyle(p).fontSize),des:c.classList.contains("desliza"),sobra:es.scrollHeight>es.clientHeight+1||it.scrollHeight>it.clientHeight+1,ambos:es.scrollHeight>es.clientHeight+1&&it.scrollHeight>it.clientHeight+1};});
  v(`${ww}×${hh}: letra ${t.fs}px, interlineado ${t.lh.toFixed(2)}${t.des?", desliza":""}`,t.fs>=14.5&&t.fs<=22&&t.lh>=1.45&&(t.des===t.sobra));
  if(t.des&&t.ambos){await w.$eval("#texto-es",e=>{e.scrollTop=(e.scrollHeight-e.clientHeight)/2;});await w.waitForTimeout(200);
   const s=await w.evaluate(()=>{const a=document.querySelector("#texto-es"),b=document.querySelector("#texto-it");return [a.scrollTop/(a.scrollHeight-a.clientHeight),b.scrollTop/(b.scrollHeight-b.clientHeight)];});
   v(`${ww}×${hh}: cada texto se desliza por su cuenta`,s[0]>.3&&s[1]===0,JSON.stringify(s));
   await w.$eval("#texto-es",e=>{e.scrollTop=0;});await w.waitForTimeout(150);}
  await w.screenshot({path:D+`t4-info-${ww}.png`});
 }
 // móvil
 const m=await cx.newPage();vigila(m);await m.goto(B+"/vista-previa/#info");await m.waitForTimeout(1200);
 const tm=await m.evaluate(()=>({fs:parseFloat(getComputedStyle(document.querySelector("#texto-es p")).fontSize),des:document.querySelector(".columnas").classList.contains("desliza")}));v(`móvil: letra ${tm.fs}px, desliza`,tm.fs>=13&&tm.fs<14&&tm.des);await m.screenshot({path:D+"t4-info-movil.png"});
 await m.goto(B+"/vista-previa/#info-sicilia");await m.reload();await m.waitForTimeout(1400);await m.screenshot({path:D+"t4-dentro-movil.png"});
 v("móvil dentro: el visor directamente",await m.evaluate(()=>document.querySelector("#visor").open&&/^1 \/ /.test(document.querySelector("#visor-cont").textContent)));
 await m.goto(B+"/vista-previa/#destinos");await m.waitForTimeout(1200);await m.screenshot({path:D+"t4-sicilia-movil.png"});
 // ---- Limpieza: quitar el fondo y las fotos
 await p.goto(B+"/panel/#fondo-portada");await p.reload();await p.waitForSelector("#fotos img");const qb=p.locator("#fotos .quitar");await qb.click();await qb.click();await p.waitForFunction(()=>!document.querySelector("#fotos img"));
 await w.goto(B+"/vista-previa/");await w.reload();await w.waitForTimeout(1000);v("al borrar el fondo vuelve el original",(await w.$eval(".capa-portada",x=>x.style.backgroundImage))==="");
 await p.goto(B+"/panel/#sicilia");await p.reload();await p.waitForSelector("#fotos img");
 while(await p.locator("#fotos img").count()){const n=await p.locator("#fotos img").count();const x=p.locator("#fotos .quitar").first();await x.click();await x.click();await p.waitForFunction(n=>document.querySelectorAll("#fotos img").length==n-1,n);}
 v("sin errores JS",!er.length,er.join(" | "));console.log(bien+" bien, "+mal+" mal");await b.close();})();
