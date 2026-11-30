/* Cockpit 3.0 — m3d/look.js : apparence de la voiture 3D (showrooms, LED, carrosserie, plaque).
   Données seules + fabrication de l'image de plaque. Le moteur m3p.js les lit ; l'interface les affiche.
   Couleurs de LED mesurées dans les images des showrooms (13/11/2026), vert adouci à la demande de Jonathan. */
(function(){
'use strict';
var SHOWROOMS=[
  /* 3.6.6 : nouveaux showrooms (les anciens sont retirés) ; LED mesurées dans les images */
  {id:'bleu_nuit',nom:'Bleu',moment:'nuit',img:'m3d/sr/bleu_nuit.webp',led:'#00b9ff',gain:1},
  {id:'blanc_nuit',nom:'Blanc',moment:'nuit',img:'m3d/sr/blanc_nuit.webp',led:'#8cc8ff',gain:.9},
  {id:'rouge_nuit',nom:'Rouge',moment:'nuit',img:'m3d/sr/rouge_nuit.webp',led:'#ff0008',gain:1},
  {id:'rose_nuit',nom:'Rose',moment:'nuit',img:'m3d/sr/rose_nuit.webp',led:'#ff10a4',gain:1},
  {id:'vert_nuit',nom:'Vert',moment:'nuit',img:'m3d/sr/vert_nuit.webp',led:'#3dff6e',gain:1},
  {id:'jaune_nuit',nom:'Jaune',moment:'nuit',img:'m3d/sr/jaune_nuit.webp',led:'#ffe900',gain:1},
  {id:'blanc_jour',nom:'Blanc',moment:'jour',img:'m3d/sr/blanc_jour.webp',led:'#83caff',gain:.8},
  {id:'bleu_jour',nom:'Bleu',moment:'jour',img:'m3d/sr/bleu_jour.webp',led:'#3fd2ff',gain:.8},
  {id:'rouge_jour',nom:'Rouge',moment:'jour',img:'m3d/sr/rouge_jour.webp',led:'#ff3b46',gain:.8},
  {id:'rose_jour',nom:'Rose',moment:'jour',img:'m3d/sr/rose_jour.webp',led:'#e08cff',gain:.8},
  {id:'vert_jour',nom:'Vert',moment:'jour',img:'m3d/sr/vert_jour.webp',led:'#79ffb1',gain:.8},
  {id:'jaune_jour',nom:'Jaune',moment:'jour',img:'m3d/sr/jaune_jour.webp',led:'#ffee04',gain:.8}
];
/* Teintes Volkswagen d'origine de la Golf 6 (codes relevés au catalogue 2010 ; teinte affichée = approximation à l'écran) */
var PEINTURES=[
  {code:'LA7W',nom:'Argent Reflex',hex:'#c9cdd3'},
  {code:'LB9A',nom:'Blanc Candy',hex:'#f1f1ee'},
  {code:'LC9X',nom:'Noir intense nacré',hex:'#121316'},
  {code:'L041',nom:'Noir uni',hex:'#0b0b0c'},
  {code:'LD7X',nom:'Gris Platinum',hex:'#8e9298'},
  {code:'LA7T',nom:'Gris United',hex:'#5e6369'},
  {code:'LE7W',nom:'Gris Vulcan',hex:'#4c4f54'},
  {code:'LY3D',nom:'Rouge Tornado',hex:'#b5121b'},
  {code:'LA3S',nom:'Rouge Amaryllis',hex:'#7c1420'},
  {code:'LD5Q',nom:'Bleu Shadow',hex:'#1f3554'},
  {code:'LR5Z',nom:'Bleu Rising',hex:'#2b5d8f'},
  {code:'LA5Q',nom:'Bleu Shark',hex:'#47698a'},
  {code:'LC5F',nom:'Bleu Graphite nacré',hex:'#2a3446'},
  {code:'LR7L',nom:'Or blanc',hex:'#b9ad94'}
];
/* Teintes Peugeot d'origine de la 207 (codes constructeur ; teinte affichée = approximation à l'écran) */
var PEINTURES_207=[
  {code:'EZR',nom:'Gris Aluminium',hex:'#b7bbbe'},
  {code:'EWP',nom:'Blanc Banquise',hex:'#f2f3f0'},
  {code:'EXL',nom:'Noir Obsidien',hex:'#101113'},
  {code:'KTV',nom:'Noir Perla Nera',hex:'#15151a'},
  {code:'EZW',nom:'Gris Fer',hex:'#5f6367'},
  {code:'KTH',nom:'Gris Thorium',hex:'#4a4e53'},
  {code:'EKQ',nom:'Rouge Lucifer',hex:'#b3141c'},
  {code:'KKN',nom:'Rouge Aden',hex:'#8b1a20'},
  {code:'KPL',nom:'Bleu Montebello',hex:'#1d2b4a'},
  {code:'KMF',nom:'Bleu Égée',hex:'#2f6896'},
  {code:'KHW',nom:'Orange Salamanque',hex:'#cf5f1d'}
];
var BASE_PAINT='#c9cdd3';   // teinte des images calculées (Argent Reflex)
/* voiture choisie (par profil) : golf6 ou p207 */
/* 3.0 : les voitures 3D se téléchargent (packs). Une voiture n'est utilisée que si son pack est sur le poste. */
var CARLIST=[{id:'golf6',nom:'Volkswagen Golf 6',court:'Golf 6',info:'5 portes',mo:10}];   /* 207 retirée de la liste (modèle à revoir) : le moteur la gère toujours, il suffit de la remettre ici */
function carInstalled(c){var A=window.Android;if(!A||!A.carStatus)return !!(window.__carDev&&window.__carDev[c]);try{return !!JSON.parse(A.carStatus(c)).installed}catch(e){return false}}
var _carC={t:0,v:{}};function carOk(c){var n=Date.now();if(n-_carC.t>3000){_carC={t:n,v:{}}}if(!(c in _carC.v))_carC.v[c]=carInstalled(c);return _carC.v[c]}
/* voiture affichée : celle choisie si elle est là, sinon la première téléchargée, sinon aucune (accueil en 2D) */
function car(){var c=get('m3dCar','golf6');if(carOk(c))return c;for(var i=0;i<CARLIST.length;i++)if(carOk(CARLIST[i].id))return CARLIST[i].id;return null}
/* 3.6 : teintes courantes pour les voitures du catalogue (sauf si le catalogue donne les teintes d'origine) */
var PEINTURES_STD=[
  {code:'ARG',nom:'Argent',hex:'#c9cdd3'},{code:'BLA',nom:'Blanc',hex:'#f1f1ee'},{code:'NOI',nom:'Noir',hex:'#111214'},
  {code:'GRC',nom:'Gris clair',hex:'#8e9298'},{code:'GRF',nom:'Gris foncé',hex:'#4c4f54'},{code:'ROU',nom:'Rouge',hex:'#b5121b'},
  {code:'BOR',nom:'Bordeaux',hex:'#6e1420'},{code:'BLF',nom:'Bleu foncé',hex:'#1f3554'},{code:'BLE',nom:'Bleu',hex:'#2b5d8f'},
  {code:'VER',nom:'Vert',hex:'#2e5a3c'},{code:'ORA',nom:'Orange',hex:'#cf5f1d'},{code:'JAU',nom:'Jaune',hex:'#e2b022'}];
function paints(c){c=c||car();if(c==='p207')return PEINTURES_207;if(c==='golf6')return PEINTURES;
  for(var i=0;i<CARLIST.length;i++)if(CARLIST[i].id===c&&CARLIST[i].peintures&&CARLIST[i].peintures.length)return CARLIST[i].peintures;return PEINTURES_STD}
/* 3.6 : catalogue en ligne (voitures ajoutées sans mise à jour de l'appli). L'appli le télécharge, la liste se complète. */
function catLoad(){var A=window.Android;if(!A||!A.carCatalogue)return;var j=null;try{j=JSON.parse(A.carCatalogue()||'null')}catch(e){}
  var L=j&&(j.voitures||j);if(!L||!L.length)return;
  L.forEach(function(v){if(!v||!/^[a-z0-9]{2,24}$/.test(v.id||''))return;var e={id:v.id,nom:String(v.nom||v.id),court:String(v.court||v.nom||v.id),info:String(v.info||''),mo:+v.mo||10,peintures:Array.isArray(v.peintures)?v.peintures.filter(function(p){return p&&/^#[0-9a-f]{6}$/i.test(p.hex)}):null};
    var k=-1;for(var i=0;i<CARLIST.length;i++)if(CARLIST[i].id===e.id)k=i;if(k>=0){if(!e.peintures)delete e.peintures;Object.assign(CARLIST[k],e)}else CARLIST.push(e);CARNOMS[e.id]=e.nom})}
window.onCarCat=function(){catLoad();_carC={t:0,v:{}};try{if(window.__carsRedraw)window.__carsRedraw()}catch(e){}};
var CARNOMS={golf6:'Volkswagen Golf 6',p207:'Peugeot 207'};
/* 3.6 : la Golf 6 est incluse dans l'appli : à la première ouverture, la 3D est allumée d'office */
try{if(localStorage.getItem('m3d')===null&&carOk('golf6'))localStorage.setItem('m3d','1')}catch(e){}
catLoad();try{if(window.Android&&Android.carCatalogueRefresh)setTimeout(function(){try{Android.carCatalogueRefresh()}catch(e){}},8000)}catch(e){}

function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function byId(id){for(var i=0;i<SHOWROOMS.length;i++)if(SHOWROOMS[i].id===id)return SHOWROOMS[i];return null}
function showroom(jour){var s=byId(get(jour?'sroomJ':'sroomN',jour?'blanc_jour':'bleu_nuit'));if(!s||(s.moment==='jour')!==!!jour)s=byId(jour?'blanc_jour':'bleu_nuit');return s}
function paint(){var v=get('m3dCol',car()==='p207'?PEINTURES_207[0].hex:BASE_PAINT);return /^#[0-9a-f]{6}$/i.test(v)?v:BASE_PAINT}

/* ---------- plaque d'immatriculation (dessinée une fois dans un canvas, puis envoyée à la carte graphique) ---------- */
var PL={W:1040,H:348};   /* 3.2 : texture deux fois plus fine (plaque nette de près) */   // taille de la texture de plaque (proportions du modèle 2172×724 recadré)
var atlas=null,atlasJ=null,imgs={},deps={};
function img(src){if(imgs[src])return imgs[src];var i=new Image();i.decoding='async';i.src=src;imgs[src]=i;return i}
function ready(i){return i&&i.complete&&i.naturalWidth>0}
function plateStyle(){var s=get('plStyle','bleue');return s==='noire'||s==='masquee'||s==='simple'?s:'bleue'}
/* 3.6.2 : plaques d'autres pays (fond, couleur du texte, bande européenne, format conseillé) */
var PAYS={F:{n:'France',ex:'AB-123-CD'},
 D:{n:'Allemagne',ex:'M AB 1234',re:/^[A-Z]{1,3}[ -][A-Z]{1,2} \d{1,4}[EH]?$/},
 B:{n:'Belgique',ex:'1-ABC-123',re:/^(\d-[A-Z]{3}-\d{3}|[A-Z]{3}-\d{3})$/,fg:'#b3122e',bd:'#b3122e'},
 I:{n:'Italie',ex:'AB 123 CD',re:/^[A-Z]{2} ?\d{3} ?[A-Z]{2}$/},
 NL:{n:'Pays-Bas',ex:'AB-123-C',re:/^[A-Z0-9]{1,3}-[A-Z0-9]{1,3}-[A-Z0-9]{1,3}$/,bg:'#f6cf1c'},
 E:{n:'Espagne',ex:'1234 BCD',re:/^\d{4} ?[B-DF-HJ-NP-TV-Z]{3}$/},
 L:{n:'Luxembourg',ex:'AB 1234',re:/^[A-Z]{0,2} ?\d{3,4}$/},
 UK:{n:'Royaume-Uni',ex:'AB12 CDE',re:/^[A-Z]{2}\d{2} ?[A-Z]{3}$/},
 P:{n:'Portugal',ex:'AA-00-AA',re:/^[A-Z0-9]{2}-[A-Z0-9]{2}-[A-Z0-9]{2}$/},
 CH:{n:'Suisse',ex:'VD 123456',re:/^[A-Z]{2} ?\d{1,6}$/,band:'ch'},
 MC:{n:'Monaco',ex:'AB12',re:/^[A-Z0-9]{2,6}$/,band:'mc'}};
function platePays(){var k=get('plPays','F');if(k==='GB')k='UK';return PAYS[k]?k:'F'}
function plateText(){var k=platePays(),t=String(get('plNum','')).toUpperCase();t=k==='F'?t.replace(/[^A-Z0-9-]/g,''):t.replace(/[^A-Z0-9 -]/g,'').replace(/\s+/g,' ').trim();return t||PAYS[k].ex}
function plateDep(){var d=String(get('plDep',''));return /^(\d{2,3}|2A|2B)$/.test(d)?d:''}
var SIV=/^[A-HJ-NP-TV-Z]{2}-(?!000)\d{3}-[A-HJ-NP-TV-Z]{2}$/;   // format français (lettres I, O et U exclues)
function plateValid(t){return platePays()==='F'?SIV.test(t):/^[A-Z0-9][A-Z0-9 -]{1,9}$/.test(t)}
function plateFormatOk(t){var P=PAYS[platePays()];return P.re?P.re.test(t):SIV.test(t)}
/* 3.2 : police agrandie ×4 une seule fois, avec bords redurcis (sinon les lettres, tirées d'images de 64 px, sont floues) */
var crispC=null;function crisp(at){if(crispC)return crispC;try{var K=4,c=document.createElement('canvas');c.width=at.naturalWidth*K;c.height=at.naturalHeight*K;
  var x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(at,0,0,c.width,c.height);
  var d=x.getImageData(0,0,c.width,c.height),a=d.data;for(var i=3;i<a.length;i+=4){var v=(a[i]-128)*3+128;a[i]=v<0?0:v>255?255:v}
  x.putImageData(d,0,0);c.__k=K;crispC=c;return c}catch(e){return at}}
/* fabrique l'image de la plaque ; renvoie null tant que les fichiers ne sont pas chargés */
function plateCanvas(cv){
  var st=plateStyle();if(st==='masquee')return null;
  if(platePays()!=='F')return plateAutre(cv,st);
  var tpl=img('m3d/plaque/'+(st==='noire'?'noire':'bleue')+'.webp'),at=img('m3d/plaque/police.png');
  if(!atlasJ){atlasJ='…';var x=new XMLHttpRequest();x.open('GET','m3d/plaque/police.json');x.onload=function(){try{atlas=JSON.parse(x.responseText)}catch(e){}};x.send()}
  if(!ready(tpl)||!ready(at)||!atlas)return null;
  at=crisp(at);
  var dep=st==='simple'?'':plateDep(),sp=null;   /* 3.6.3 : « sans département » */
  if(dep){var key=(st==='noire'?'n':'b');sp=img('m3d/plaque/dep_'+key+'.webp');if(!ready(sp))return null}
  cv=cv||document.createElement('canvas');cv.width=PL.W;cv.height=PL.H;var c=cv.getContext('2d');c.clearRect(0,0,PL.W,PL.H);
  /* modèle 2172×724 : plaque utile de x16 à 2156, y136 à 593 */
  var sx=PL.W/2140,sy=PL.H/457;c.drawImage(tpl,0,0,PL.W,PL.H);   // modèle déjà recadré sur la plaque utile
  function X(v){return (v-16)*sx}function Y(v){return (v-136)*sy}
  /* 3.6.3 « sans département » : la bande de droite redevient toute bleue (on recouvre la case blanche du logo) */
  if(st==='simple'){try{var px=c.getImageData(Math.round(X(2030)),Math.round(Y(545)),1,1).data;c.fillStyle=(px[2]>px[0]+40)?'rgb('+px[0]+','+px[1]+','+px[2]+')':'#1747c4';c.fillRect(X(1915),Y(160),X(2125)-X(1915),Y(470)-Y(160))}catch(e){}}
  /* texte noir centré dans la zone blanche */
  /* 3.2 : la texture (3:1) est étirée sur la plaque du modèle (4,68:1, comme une vraie plaque 520×110 mm) :
     on dessine les caractères plus étroits d'autant, pour qu'ils aient les vraies proportions sur la voiture,
     et plus hauts (environ 75 % de la zone blanche, comme sur une vraie plaque) */
  var F=(1040/222)/(PL.W/PL.H);
  var t=plateText(),h=(550-185)*0.64*sy,s=h/atlas.h,gap=0.12*h/F,w=0,G=[];   /* 3.6.3 : texte un peu plus petit et aéré (il touchait les bandes) */
  for(var i=0;i<t.length;i++){var g=atlas.g[t[i]];if(!g)continue;G.push(g);w+=g[1]*s/F}
  w+=gap*Math.max(0,G.length-1);var zx0=X(272+120),zx1=X(1888-120),k=Math.min(1,(zx1-zx0)/w),x0=zx0+((zx1-zx0)-w*k)/2,y0=Y(185)+((Y(550)-Y(185))-h*k)/2;
  /* le masque de la police est en niveaux de gris : on le teinte en noir sur un canvas intermédiaire */
  var tc=document.createElement('canvas');tc.width=Math.ceil(w*k)+2;tc.height=Math.ceil(h*k)+2;var tx=tc.getContext('2d'),xx=0,AS=at.__k||1;
  tx.imageSmoothingQuality='high';
  G.forEach(function(g){tx.drawImage(at,g[0]*AS,0,g[1]*AS,atlas.h*AS,xx,0,g[1]*s*k/F,h*k);xx+=(g[1]*s/F+gap)*k});
  tx.globalCompositeOperation='source-in';tx.fillStyle='#111';tx.fillRect(0,0,tc.width,tc.height);
  c.drawImage(tc,x0,y0);
  if(dep&&sp&&deps.idx){var e=deps.idx[(st==='noire'?'n':'b')+'_'+dep];
    if(e){var bx0=X(1912),bx1=X(2124),by0=Y(170),by1=Y(566);c.fillStyle=st==='noire'?'#050505':'#0a39a6';
      c.beginPath();c.rect(bx0,by0,bx1-bx0,by1-by0);c.fill();
      /* 3.2 : badge à ses vraies proportions sur la voiture, donc plus grand */
      var kk=Math.min((bx1-bx0-2)*F/e[2],(by1-by0-2)/e[3]),bw=e[2]*kk/F,bh=e[3]*kk;c.imageSmoothingQuality='high';c.drawImage(sp,e[0],e[1],e[2],e[3],bx0+((bx1-bx0)-bw)/2,by0+((by1-by0)-bh)/2,bw,bh)}
    else{/* pas de badge pour ce département (absent ou faux dans les planches d'origine) : le numéro seul, en blanc */
      var cx=(X(1912)+X(2124))/2;c.fillStyle='#fff';c.font='bold '+Math.round(PL.H*.34)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.save();c.translate(cx,Y(470));c.scale(1/F,1);c.fillText(dep,0,0);c.restore()}}
  return cv}

/* plaque dessinée (pays autres que la France) : même police, proportions réelles une fois étirée sur la plaque (4,68:1) */
function plateAutre(cv,st){var at=img('m3d/plaque/police.png');
  if(!atlasJ){atlasJ='…';var x=new XMLHttpRequest();x.open('GET','m3d/plaque/police.json');x.onload=function(){try{atlas=JSON.parse(x.responseText)}catch(e){}};x.send()}
  if(!ready(at)||!atlas)return null;at=crisp(at);
  /* 3.6.3 : 3 versions par pays (comme le modèle) : avec bande à droite, sans bande, noire */
  var code=platePays(),P=PAYS[code],noir=st==='noire',bandeD=st==='bleue',W=PL.W,H=PL.H,F=(1040/222)/(W/H);
  cv=cv||document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');c.clearRect(0,0,W,H);
  var bg=noir?'#0b0b0d':(P.bg||'#f7f7f4'),fg=noir?'#f2f2f2':(P.fg||'#111'),bd=noir?'#e8e8e8':(P.bd||'#1b1b1b'),BL='#0b3aa8';
  function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r/F,y);c.lineTo(x+w-r/F,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r/F,y+h);c.lineTo(x+r/F,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r/F,y);c.closePath()}
  rr(2,2,W-4,H-4,H*.12);c.fillStyle=bd;c.fill();var m=H*.04;rr(2+m/F,2+m,W-4-2*m/F,H-4-2*m,H*.09);c.fillStyle=bg;c.fill();
  var x0=2+m/F,x1=W-2-m/F,bw=(x1-x0)*.088,y0=2+m,y1=H-2-m,bh=y1-y0;
  function clipBand(xa,f){c.save();rr(xa,y0,bw,bh,H*.06);c.clip();c.fillStyle=f;c.fillRect(xa,y0,bw,bh);c.restore()}
  function sq(fn,cx,cy){c.save();c.translate(cx,cy);c.scale(1/F,1);fn();c.restore()}
  function codeTx(cx,col){sq(function(){c.fillStyle=col;c.font='bold '+Math.round(bh*(code.length>1?.27:.34))+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(code,0,0)},cx,y0+bh*.78)}
  var cx=x0+bw/2;
  /* bande de gauche : européenne, suisse ou monégasque */
  if(P.band==='ch'){clipBand(x0,noir?'#0b0b0d':'#d52b1e');var S=bh*.34;sq(function(){c.fillStyle='#fff';c.fillRect(-S*.11,-S*.36,S*.22,S*.72);c.fillRect(-S*.36,-S*.11,S*.72,S*.22)},cx,y0+bh*.34);codeTx(cx,'#fff')}
  else if(P.band==='mc'){clipBand(x0,noir?'#0b0b0d':'#ffffff');var col=noir?'#fff':'#ce1126',R=bh*.17;
    sq(function(){c.fillStyle=col;c.beginPath();c.moveTo(-R,R*.55);c.lineTo(-R*1.05,-R*.45);c.lineTo(-R*.5,0);c.lineTo(0,-R*.75);c.lineTo(R*.5,0);c.lineTo(R*1.05,-R*.45);c.lineTo(R,R*.55);c.closePath();c.fill();c.fillRect(-R,R*.65,R*2,R*.28);
      [-R*1.05,0,R*1.05].forEach(function(x,k){c.beginPath();c.arc(x,k===1?-R*.85:-R*.55,R*.14,0,7);c.fill()})},cx,y0+bh*.36);codeTx(cx,col)}
  else{clipBand(x0,noir?'#0b0b0d':BL);var R2=bh*.17,cy=y0+bh*.34;
    for(var i=0;i<12;i++){var a=i*Math.PI/6;(function(sx,sy){sq(function(){c.beginPath();for(var j=0;j<10;j++){var r2=j%2?R2*.075:R2*.17,b=-Math.PI/2+j*Math.PI/5;c.lineTo(Math.cos(b)*r2,Math.sin(b)*r2)}c.closePath();
      if(noir){c.strokeStyle='#fff';c.lineWidth=R2*.03;c.stroke()}else{c.fillStyle='#f6cf1c';c.fill()}},sx,sy)})(cx+Math.cos(a)*R2/F,cy+Math.sin(a)*R2)}
    codeTx(cx,'#fff')}
  if(noir){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.moveTo(x0+bw,y0+bh*.08);c.lineTo(x0+bw,y1-bh*.08);c.stroke()}
  var zx0=x0+bw*1.22,zx1=x1-bw*.35;
  if(bandeD){clipBand(x1-bw,BL);zx1=x1-bw*1.22}
  /* texte */
  var t=plateText(),h=bh*.62,s=h/atlas.h,gap=.1*h/F,sp=.42*h/F,w=0,G=[];
  for(var i2=0;i2<t.length;i2++){if(t[i2]===' '){G.push(null);w+=sp;continue}var g=atlas.g[t[i2]];if(!g)continue;G.push(g);w+=g[1]*s/F+gap}w=Math.max(1,w-gap);
  var k=Math.min(1,(zx1-zx0)/w),tx0=zx0+((zx1-zx0)-w*k)/2,ty0=y0+(bh-h*k)/2;
  var tc=document.createElement('canvas');tc.width=Math.ceil(w*k)+2;tc.height=Math.ceil(h*k)+2;var tx=tc.getContext('2d'),xx=0,AS=at.__k||1;tx.imageSmoothingQuality='high';
  G.forEach(function(g){if(!g){xx+=sp*k;return}tx.drawImage(at,g[0]*AS,0,g[1]*AS,atlas.h*AS,xx,0,g[1]*s*k/F,h*k);xx+=(g[1]*s/F+gap)*k});
  tx.globalCompositeOperation='source-in';tx.fillStyle=fg;tx.fillRect(0,0,tc.width,tc.height);c.drawImage(tc,tx0,ty0);
  return cv}
(function(){var x=new XMLHttpRequest();x.open('GET','m3d/plaque/dep.json');x.onload=function(){try{deps.idx=JSON.parse(x.responseText)}catch(e){}};x.send()})();

/* départements : numéro → région (texte écrit par Cockpit dans le menu, sans l'image d'origine) */
var REGIONS={'Auvergne-Rhône-Alpes':'01 03 07 15 26 38 42 43 63 69 73 74','Bourgogne-Franche-Comté':'21 25 39 58 70 71 89 90','Bretagne':'22 29 35 56',
 'Centre-Val de Loire':'18 28 36 37 41 45','Corse':'2A 2B','Grand Est':'08 10 51 52 54 55 57 67 68 88','Hauts-de-France':'02 59 60 62 80',
 'Île-de-France':'75 77 78 91 92 93 94 95','Normandie':'14 27 50 61 76','Nouvelle-Aquitaine':'16 17 19 23 24 33 40 47 64 79 86 87',
 'Occitanie':'09 11 12 30 31 32 34 46 48 65 66 81 82','Pays de la Loire':'44 49 53 72 85',"Provence-Alpes-Côte d'Azur":'04 05 06 13 83 84',
 'Guadeloupe':'971','Martinique':'972','Guyane':'973','La Réunion':'974','Mayotte':'976','Saint-Pierre-et-Miquelon':'975','Saint-Barthélemy':'977',
 'Saint-Martin':'978','Wallis-et-Futuna':'986','Polynésie française':'987','Nouvelle-Calédonie':'988'};
var DEPS=[];Object.keys(REGIONS).forEach(function(r){REGIONS[r].split(' ').forEach(function(d){DEPS.push({d:d,r:r})})});
DEPS.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});

window.CockpitLook={PEINTURES_STD:PEINTURES_STD,catLoad:catLoad,SHOWROOMS:SHOWROOMS,PEINTURES:PEINTURES,PEINTURES_207:PEINTURES_207,car:car,paints:paints,carInstalled:carInstalled,CARLIST:CARLIST,carRefresh:function(){_carC={t:0,v:{}}},CARNOMS:CARNOMS,BASE_PAINT:BASE_PAINT,DEPS:DEPS,
  showroom:showroom,byId:byId,paint:paint,plateStyle:plateStyle,plateText:plateText,platePays:platePays,PAYS:PAYS,plateFormatOk:plateFormatOk,plateDep:plateDep,plateValid:plateValid,plateCanvas:plateCanvas,PL:PL,
  hasBadge:function(d,st){return !!(deps.idx&&deps.idx[(st==='noire'?'n':'b')+'_'+d])}};
})();
