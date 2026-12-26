// Karakter block CUBETOWN/Roblox (Three.js) — contoh referensi.
// Prinsip: arketipe ekstrem tidak berulang, outfit katalog, wajah
// terbaca dari jauh. Port semantiknya, sesuaikan tema game kamu.
import * as THREE from 'three';

const BODY_TYPES = [
  {id:'kurus',   w:.62, belly:0,   head:.58, arm:.20},
  {id:'gemuk',   w:1.05,belly:.30, head:.66, arm:.30},
  {id:'buncit',  w:.85, belly:.42, head:.62, arm:.26},
  {id:'berotot', w:1.0, belly:0,   head:.60, arm:.38},
  {id:'mungil',  w:.60, belly:.05, head:.72, arm:.20},
  {id:'jangkung',w:.66, belly:0,   head:.56, arm:.22},
  {id:'anak',    w:.55, belly:.08, head:.78, arm:.18},
  {id:'lansia',  w:.72, belly:.12, head:.60, arm:.22, stoop:.25},
  {id:'ibu',     w:.88, belly:.18, head:.62, arm:.26},
  {id:'atlet',   w:.92, belly:0,   head:.60, arm:.34},
  {id:'tegap',   w:.95, belly:.05, head:.62, arm:.32},
  {id:'standar', w:.78, belly:.08, head:.62, arm:.24},
];
// 18 arketipe wajah: beda bentuk kepala, mata, alis, hidung, mulut,
// rahang, ekspresi dasar. Jangan berulang dalam satu ruangan.
const FACE_ARCHETYPES = [
  'bulat-ceria','panjang-serius','kotak-tegas','tirus-sayu','melotot',
  'sipit','pipi-tembem','jidat-lebar','hidung-besar','bibir-tebal',
  'alis-galak','mata-ngantuk','dagu-lancip','senyum-gigi','cemberut',
  'mungil-boneka','mata-dekat','mata-jauh'];
const OUTFITS = [
  // kaos meme / kampanye / band: teks digambar di tekstur canvas
  {id:'meme-nikah', label:'JANGAN TANYA KAPAN NIKAH'},
  {id:'meme-kos',   label:'ANAK KOS BULAN TUA'},
  {id:'kampanye',   label:'PILIH AKU NO 69'},
  {id:'band-metal', label:'METALLICA'},
  {id:'batik',      label:''}, {id:'streetwear', label:'SENJA'},
  // seragam langsung dikenali
  {id:'tni',label:'TNI AD'},{id:'polisi',label:'POLISI'},
  {id:'security',label:'SECURITY'},{id:'dokter',label:'DOKTER'},
  {id:'perawat',label:'PERAWAT'},{id:'koki',label:'CHEF'},
  {id:'ojol',label:'OJOL'},{id:'kurir',label:'KURIR'},
  {id:'santri',label:''},{id:'pramuka',label:'PRAMUKA'},
  {id:'pilot',label:'PILOT'},{id:'kondektur',label:'KAI'},
  {id:'jersey',label:'INDONESIA'},{id:'wisuda',label:''},
  // ... katalog produksi 100+ outfit, acak tanpa pengulangan dekat
];

function box(w,h,d,color){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({color}));
  m.castShadow = true; return m;
}
function roundedHead(size, skin){
  // kepala chunky: box + pipi; wajah digambar tekstur canvas besar
  const g = new THREE.Group();
  g.add(box(size,size,size,skin));
  const cheekL = box(size*.28,size*.22,.06,0xf2a0a0);
  cheekL.position.set(-size*.30,-size*.18,size/2+.01);
  const cheekR = cheekL.clone(); cheekR.position.x *= -1;
  g.add(cheekL, cheekR);
  return g;
}
export function makeCharacter({body, face, outfit, skin=0xf2c79b,
                               shirt=0x3a7bd5, pants=0x333a45, hair=0x222222}={}){
  const b = BODY_TYPES.find(x=>x.id===body) || BODY_TYPES[11];
  const g = new THREE.Group();
  const head = roundedHead(b.head, skin); head.position.y = 1.55;
  const hairTop = box(b.head*1.06,.18,b.head*1.06,hair);
  hairTop.position.y = 1.55 + b.head/2 + .06;
  const torso = box(b.w,.85,.42+b.belly,shirt); torso.position.y = .95;
  const armGeo = new THREE.BoxGeometry(b.arm,.78,b.arm);
  armGeo.translate(0,-.32,0); // pivot di bahu: lambai/gampar
  const armL = new THREE.Mesh(armGeo,new THREE.MeshLambertMaterial({color:shirt}));
  armL.position.set(-(b.w/2+b.arm/2),1.28,0);
  const armR = armL.clone(); armR.position.x *= -1;
  const legL = box(.3,.8,.3,pants); legL.position.set(-.2,.32,.18);
  legL.rotation.x = -Math.PI/2.4; // duduk; berdiri: rotation 0
  const legR = legL.clone(); legR.position.x = .2;
  g.add(head,hairTop,torso,armL,armR,legL,legR);
  if (b.stoop) g.rotation.x = b.stoop;
  g.userData = {head,armL,armR,torso,face,outfit};
  return g;
}
// Animasi hidup: napas, goyang ruangan, kedip/gestur di loop utama.
export function animateCharacter(p,t,phase=0){
  p.position.y = Math.sin(t*2+phase)*.015;
  p.userData.torso.scale.y = 1 + Math.sin(t*1.6+phase)*.012;
  p.userData.head.rotation.y = Math.sin(t*.5+phase)*.18;
  p.userData.armL.rotation.z = Math.sin(t*1.3+phase)*.08;
}
export function slap(p,k){ // k 0..1, hanya pelanggaran, kartun
  p.userData.armR.rotation.z = -Math.sin(k*Math.PI)*2.2;
}
// Ruang autentik: bangun dari penanda foto asli user. Contoh gerbong:
// bangku memanjang motif, pegangan torus+tali, tiang stainless,
// pintu geser, partisi frosted, peta rute tekstur canvas, LCD tujuan.
// Latar jendela offset bergerak saat jalan; berhenti = pintu + bel.
export {BODY_TYPES, FACE_ARCHETYPES, OUTFITS};
