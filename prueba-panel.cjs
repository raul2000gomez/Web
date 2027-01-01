const {chromium,devices}=require("playwright");const {execSync}=require("child_process");const B=process.env.B||"http://localhost:8099",CL=process.env.CL||"prueba-1",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
let ok=0,mal=0;const v=(n,c,x)=>{c?ok++:mal++;console.log(c?"ok  ":"MAL ",n,c?"":(x||""))};
(async()=>{
 const b=await chromium.launch();const cx=await b.newContext({...devices["iPhone 13"]});await cx.addInitScript(()=>{try{localStorage.setItem("sm-cookies","1")}catch(e){}});const p=await cx.newPage();const er=[];p.on("pageerror",e=>er.push(e.message));p.on("dialog",d=>d.accept());
 // fotos de prueba: vertical, apaisada, no-imagen
 await p.setContent("<canvas id=c>");for(const [n,w,h,c] of [["v",1500,2400,"#c33"],["h",3000,1500,"#2a7"],["x",1200,1500,"#e90"]]){const u=await p.evaluate(([w,h,c,n])=>{const k=document.querySelector("canvas");k.width=w;k.height=h;const x=k.getContext("2d");x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle="#fff";x.font="400px sans-serif";x.fillText(n,w/2-100,h/2+100);x.lineWidth=60;x.strokeStyle="#000";x.strokeRect(0,0,w,h);return k.toDataURL("image/jpeg")},[w,h,c,n]);require("fs").writeFileSync(D+n+".jpg",Buffer.from(u.split(",")[1],"base64"))}
 require("fs").writeFileSync(D+"mala.jpg","hola");
 const A=cx.request;
 v("sin sesión: panel 401",(await A.get(B+"/api/panel")).status()==401);
 v("sin sesión: subir 401",(await A.post(B+"/api/panel",{headers:{"X-Panel":"1"},data:{accion:"borrar",seccion:"sicilia",foto:"a"}})).status()==401);
 v("galleta falsa 401",(await A.get(B+"/api/panel",{headers:{cookie:"sm_panel=9999999999999."+"a".repeat(64)}})).status()==401);
 await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden])");await p.screenshot({path:D+"1.png"});
 await p.fill("#clave","mala");await p.click("#entrar .btn");await p.waitForFunction(()=>document.querySelector("#error").textContent);v("clave mala avisa",/no es correcta/.test(await p.textContent("#error")));
 await p.fill("#clave",CL);await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");await p.waitForTimeout(400);
 v("19 apartados (17 de fotos y 2 fondos)",await p.locator(".lista button:not(:has(i.aa))").count()==19);await p.screenshot({path:D+"2.png"});
 await p.click(".lista button:has-text('Sicilia')");await p.waitForSelector("#apartado:not([hidden])");
 await p.setInputFiles("#archivos",[D+"v.jpg",D+"h.jpg",D+"mala.jpg",D+"x.jpg"]);await p.waitForFunction(()=>/subidas/.test(document.querySelector("#estado").textContent),null,{timeout:60000});
 const e=await p.textContent("#estado");console.log("   ",e);v("3 subidas y avisa de la mala",/^3 fotos/.test(e)&&/mala\.jpg/.test(e));v("3 en rejilla",await p.locator("#fotos img").count()==3);
 await p.waitForTimeout(700);await p.screenshot({path:D+"3.png",fullPage:true});
 const ids=()=>p.$$eval("#fotos img",a=>a.map(x=>x.src.match(/([0-9a-f]{32})/)[1]));const i0=await ids();
 await p.click("[aria-label='Mover la foto 1 hacia delante']");await p.waitForFunction(()=>/Orden/.test(document.querySelector("#estado").textContent));const i1=await ids();v("mover",i1[0]==i0[1]&&i1[1]==i0[0]);
 const w=await cx.newPage();w.on("pageerror",e=>er.push(e.message));await w.goto(B+"/vista-previa/#info-sicilia");await w.waitForFunction(()=>document.querySelectorAll("#galeria img[data-ref*='fotos/']").length==3);
 v("web: dentro las 3, empezando por la portada",await w.locator("#galeria .pub").count()==3);const refs=await w.$$eval("#galeria img",a=>a.map(x=>x.dataset.ref));v("web: orden del panel",refs[0].includes(i1[0])&&refs[1].includes(i1[1])&&refs[2].includes(i1[2])&&!refs.some(r=>r.includes("modulo-")));v("web: la 1.ª es la portada de la tarjeta",(await w.$eval("img[data-tarjeta='sicilia']",x=>x.dataset.ref)).includes(i1[0]));
 await w.waitForTimeout(600);await w.screenshot({path:D+"4.png"});await w.waitForTimeout(700);v("visor abierto al entrar",await w.evaluate(()=>document.querySelector("#visor").open));{const ra=await w.$eval("#visor-img",x=>{const r=x.getBoundingClientRect();return [r.width/r.height,x.src,x.naturalWidth,x.naturalHeight,x.className,x.style.aspectRatio]});v("visor: apaisada entera",Math.abs(ra[0]-2)<.05,JSON.stringify(ra));};await w.screenshot({path:D+"5.png"});
 await w.click("#visor-sig");await w.waitForTimeout(500);v("visor: vertical entera",Math.abs(await w.$eval("#visor-img",x=>{const r=x.getBoundingClientRect();return r.width/r.height})-.625)<.03);await w.click("#visor-sig");await w.waitForTimeout(500);v("visor: 4:5 entera",Math.abs(await w.$eval("#visor-img",x=>{const r=x.getBoundingClientRect();return r.width/r.height})-.8)<.03);
 v("sin botón ni enlace al panel",!/href="[^"]*panel/.test(await w.content())&&!(await w.locator("text=/subir|panel/i").filter({visible:true}).count()));
 // Xperience
 await p.click("#volver");await p.click(".lista button:has-text('SMX Photocall')");await p.waitForTimeout(200);await p.setInputFiles("#archivos",[D+"v.jpg",D+"h.jpg",D+"x.jpg",D+"v.jpg"]);await p.waitForFunction(()=>/subidas/.test(document.querySelector("#estado").textContent),null,{timeout:60000});v("photocall: 4",await p.locator("#fotos img").count()==4);await p.waitForTimeout(500);await p.screenshot({path:D+"7.png",fullPage:true});
 await w.goto(B+"/vista-previa/#photocall");await w.reload();await w.waitForFunction(()=>document.querySelectorAll("#pc-wrap img[data-ref*='fotos/']").length==3);v("web: 3 propias en SMXPERIENCE",true);await w.waitForTimeout(700);await w.screenshot({path:D+"6.png"});
 await w.click('.carpeta[data-b="photocall"]');await w.waitForTimeout(600);v("imagen de la derecha fija: no abre nada",await w.evaluate(()=>location.hash==="#photocall"&&!document.querySelector("#visor").open));
 // borrar todo
 for(const s of ["sicilia","photocall"]){await p.goto(B+"/panel/#"+s);await p.reload();await p.waitForSelector("#fotos img");let n;while((n=await p.locator("#fotos img").count())>0){const q=p.locator("#fotos .quitar").first();await q.click();v("pide confirmar",await p.locator("#fotos img").count()==n);await q.click();await p.waitForFunction(n=>document.querySelectorAll("#fotos img").length==n-1,n)}}
 v("estado vacío",(await (await A.get(B+"/api/fotos")).text())=="{}");if(!process.env.B)v("archivo borrado",(await A.get(B+`/fotos/${i0[0]}.jpg`)).status()==404);else v("archivo borrado",(await A.get(B+`/fotos/${i0[0]}.jpg?${Date.now()}`)).status()==404);
 await w.goto(B+"/vista-previa/#info-sicilia");await w.reload();await w.waitForTimeout(1200);v("vuelven las de ejemplo",await w.locator("#galeria img[data-ref*='unsplash']").count()==8);
 const g=await cx.newPage();await g.goto(B+"/#ordenador");await g.waitForTimeout(1200);v("#ordenador sigue",await g.locator("#v-ord iframe").count()==1);
 await p.goto(B+"/panel/");await p.waitForSelector("#inicio:not([hidden])");await p.click("#salir");await p.waitForSelector("#entrar:not([hidden])");v("salir cierra",(await cx.request.get(B+"/api/panel")).status()==401);
 v("sin errores JS: "+er.join("|"),!er.length);console.log(ok+" bien, "+mal+" mal");await b.close();
})().catch(e=>{console.log("ROTO",e.message.slice(0,600));process.exit(1)});
