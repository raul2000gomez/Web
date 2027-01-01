const {chromium,devices}=require("playwright");const B="http://localhost:8099",D="/tmp/claude-0/s/911752570579/scratchpad/prueba/";
let bien=0,mal=0;const v=(n,ok,x="")=>{ok?bien++:mal++;console.log((ok?"ok   ":"MAL  ")+n+(ok?"":"  "+x));};
(async()=>{const b=await chromium.launch();const er=[];
 for(const [tipo,opc] of [["movil",{...devices["iPhone 13"]}],["pc",{viewport:{width:1280,height:800}}]]){
 const cx=await b.newContext(opc);const p=await cx.newPage();p.on("pageerror",e=>er.push(e.message));
 await p.goto(B+"/panel/");await p.waitForSelector("#entrar:not([hidden]), #inicio:not([hidden])");
 if(await p.isVisible("#entrar")){await p.fill("#clave","prueba-1");await p.click("#entrar .btn");await p.waitForSelector("#inicio:not([hidden])");}
 await p.waitForTimeout(300);
 const ult=await p.evaluate(()=>{const h=[...document.querySelectorAll("#grupos h2")].map(x=>x.textContent);return h.slice(-2).join(" | ");});v(tipo+": SMCONTATTI, textos legales y, al final, los fondos",ult==="Textos legales | Fondos de la web",ult);
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.screenshot({path:D+`tx-${tipo}-lista.png`});
 await p.click("#grupos button:has(b:text-is(\"Textos\"))");await p.waitForSelector("#textos:not([hidden])");
 const es0=await p.inputValue("#tx-es"),it0=await p.inputValue("#tx-it");
 v(tipo+": español cargado",es0.startsWith("SICILIAMEDIA\nMarca Siciliana")&&es0.split("\n\n").length===10,es0.slice(0,60));
 v(tipo+": italiano cargado",it0.startsWith("SICILIAMEDIA\nMarchio")&&it0.split("\n\n").length===10);
 v(tipo+": sin «originales» al principio",await p.isHidden("#originales"));
 await p.screenshot({path:D+`tx-${tipo}-edit.png`,fullPage:true});
 if(tipo==="movil"){
  await p.fill("#tx-es","");await p.click("#guardar");await p.waitForFunction(()=>/Escribe/.test(document.querySelector("#estado-t").textContent));v("vacío avisa",true);
  await p.fill("#tx-es",es0.replace("Marca Siciliana","PRUEBA EDITADA")+"\n\n\n  Bloque nuevo  \nsegunda línea\n");await p.click("#guardar");
  await p.waitForFunction(()=>/guardados/.test(document.querySelector("#estado-t").textContent));
  v("guardado normaliza",(await p.inputValue("#tx-es")).endsWith("\n\nBloque nuevo\nsegunda línea"));
  v("aparece «originales»",await p.isVisible("#originales"));
  const w=await cx.newPage();w.on("pageerror",e=>er.push(e.message));await w.goto(B+"/vista-previa/#info");await w.waitForTimeout(1500);
  const t=await w.evaluate(()=>[document.querySelector("#texto-es").innerText,document.querySelectorAll("#texto-es p").length,document.querySelectorAll("#texto-it p").length]);
  v("web muestra el texto editado",/PRUEBA EDITADA/.test(t[0])&&/Bloque nuevo\nsegunda línea/.test(t[0])&&t[1]===11&&t[2]===10,JSON.stringify(t).slice(0,200));
  const api=await w.evaluate(async()=>(await (await fetch("/api/fotos")).json()).textos);v("/api/fotos lleva textos",api&&api.es.length===11);
  await w.screenshot({path:D+"tx-web-editado.png"});
  // ya abierta en #info: se actualiza sola al recargar los datos
  await p.click("#originales");v("pide confirmación",/Seguro/.test(await p.textContent("#originales")));await p.click("#originales");
  await p.waitForFunction(()=>/originales/.test(document.querySelector("#estado-t").textContent));
  v("vuelven los originales",(await p.inputValue("#tx-es"))===es0&&await p.isHidden("#originales"));
  await w.reload();await w.waitForTimeout(1500);const t2=await w.evaluate(()=>document.querySelector("#texto-es").innerText);v("web vuelve a los originales",!/PRUEBA/.test(t2)&&/Marca Siciliana/.test(t2));
  const api2=await w.evaluate(async()=>(await (await fetch("/api/fotos")).json()).textos);v("/api/fotos sin textos",api2===undefined);
 }
 await cx.close();}
 v("sin errores JS",!er.length,er.join("|"));console.log(bien+" bien, "+mal+" mal");await b.close();})();
