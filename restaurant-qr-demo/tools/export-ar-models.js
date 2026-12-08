// Regenerates site/models/ar/<id>.glb (one per dish, in metres) for the real-camera AR view.
// Usage: serve restaurant-qr-demo/site on http://localhost:8080, then: node export-ar-models.js ../site/models/ar [id ...]
// With ids, only those dishes are exported.
const {chromium}=require('playwright');const fs=require('fs');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 p.on('console',m=>{if(m.type()==='error')console.log('console:',m.text())});p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.route('http://localhost:8080/',async r=>{const res=await r.fetch();let h=await res.text();h=h.replace('<script>\n{','<script>\n{window.__X=()=>({MENU,openAR,closeAR});').replace('ready=true;tr=performance.now()','ready=true;tr=performance.now();if(window.__hook)window.__hook(dish)').replace(' prepRealAR(id);\n',' if(window.__hook&&!G)window.__hook(dish);prepRealAR(id);\n');r.fulfill({response:res,body:h})});
 await p.goto('http://localhost:8080/');await p.waitForFunction(()=>window.THREE&&THREE.GLTFLoader);await p.addScriptTag({url:'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js'});await p.waitForFunction(()=>THREE.GLTFExporter);
 const all=await p.evaluate(()=>__X().MENU.map(m=>m.id));const want=process.argv.slice(3).map(Number);const ids=want.length?all.filter(i=>want.includes(i)):all;
 for(const id of ids){
  const b64=await p.evaluate(id=>new Promise((ok,no)=>{const {openAR,closeAR}=__X();window.__hook=d=>{const T=THREE,root=new T.Group(),c=d.clone(true);c.scale.setScalar(1);c.position.set(0,0,0);c.rotation.set(0,0,0);root.add(c);root.scale.setScalar(.1);root.updateMatrixWorld(true);root.traverse(n=>{if(n.isMesh)[].concat(n.material).forEach(m=>{if(!m.transparent&&!m.alphaTest)['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'].forEach(k=>{if(m[k]){m[k]=m[k].clone();m[k].format=THREE.RGBFormat}})})});
   new T.GLTFExporter().parse(root,res=>{const u=new Uint8Array(res);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));closeAR();ok(btoa(s))},{binary:true,maxTextureSize:1024})};
   setTimeout(()=>no('timeout'),20000);openAR(id)}),id);
  fs.writeFileSync(`${out}/${id}.glb`,Buffer.from(b64,'base64'));console.log(id,Buffer.from(b64,'base64').length)}
 await b.close()})();
