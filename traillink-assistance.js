/* Trail Crew GPS → TrailLink : module d'intégration facultatif.
 * Fichier autonome, sans dépendance de données personnelles.
 * A appeler avec la carte Leaflet ou Google Maps déjà existante.
 * Ne modifie pas les positions des coureurs.
 */
(function(global){
'use strict';
let pins=[];
function clear(){for(const p of pins){if(p.remove)p.remove();else if(p.setMap)p.setMap(null)}pins=[]}
function validPoint(p){return p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=-90&&p.lat<=90&&p.lon>=-180&&p.lon<=180&&typeof p.name==='string'}
function read(file){return file.text().then(x=>{const d=JSON.parse(x);if(d.schema!=='trail-crew-assistance/v1'||!Array.isArray(d.points))throw Error('Fichier Trail Crew invalide');if(d.points.length>250)throw Error('Maximum 250 points');if(!d.points.every(validPoint))throw Error('Coordonnées GPS invalides');return d})}
function navigate(p,mode){
 if(!p.authorized||p.pointType!=='road_access')return;
 const url='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.lat+','+p.lon)+'&travelmode='+(mode==='bicycling'?'bicycling':'driving');
 global.open(url,'_blank','noopener,noreferrer');
}
function popup(p){
 const el=document.createElement('div'),title=document.createElement('strong');
 title.textContent=p.name+' · km '+p.km;el.append(title);
 const details=document.createElement('p');details.textContent=(p.authorized&&p.pointType==='road_access'?'Accès routier déclaré autorisé':'Repère GPX, accès non confirmé')+' · Passage estimé : '+(p.eta||'inconnu');el.append(details);
 if(p.authorized&&p.pointType==='road_access'){
  for(const [mode,label] of [['bicycling','🚴 Rejoindre en VTT'],['driving','🚗 Rejoindre en voiture']]){
   const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.style.display='block';btn.style.margin='5px 0';btn.onclick=()=>navigate(p,mode);el.append(btn);
  }
 }else{
  const note=document.createElement('small');note.textContent='Navigation désactivée : accès routier non confirmé';el.append(note);
 }
 return el;
}
function leaflet(map,data){
 if(!global.L||!map||!data?.points)throw Error('Carte Leaflet et données nécessaires');
 clear();
 for(const p of data.points){
  const confirmed=!!p.authorized&&p.pointType==='road_access';
  pins.push(global.L.circleMarker([p.lat,p.lon],{radius:confirmed?9:6,color:confirmed?'#138b5a':'#2580ba',fillOpacity:.85}).addTo(map).bindPopup(popup(p),{minWidth:200}));
 }
 return pins.length;
}
function google(map,data){
 if(!global.google?.maps||!map||!data?.points)throw Error('Carte Google Maps et données nécessaires');
 clear();
 const info=new global.google.maps.InfoWindow();
 for(const p of data.points){
  const confirmed=!!p.authorized&&p.pointType==='road_access';
  const marker=new global.google.maps.Marker({position:{lat:p.lat,lng:p.lon},map,title:p.name,icon:{path:global.google.maps.SymbolPath.CIRCLE,scale:confirmed?9:6,fillColor:confirmed?'#138b5a':'#2580ba',fillOpacity:.9,strokeColor:'#fff',strokeWeight:2}});
  marker.addListener('click',()=>{info.setContent(popup(p));info.open({map,anchor:marker})});pins.push(marker);
 }
 return pins.length;
}
function addImportButton({container,map,provider='leaflet'}){
 const root=typeof container==='string'?document.querySelector(container):container;
 if(!root)throw Error('Conteneur du bouton introuvable');
 const label=document.createElement('label');label.textContent='📍 Charger points assistance ';label.style.cursor='pointer';
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.style.display='block';input.style.maxWidth='100%';
 const status=document.createElement('small');status.setAttribute('role','status');
 input.addEventListener('change',async()=>{if(!input.files?.[0])return;try{const data=await read(input.files[0]);const n=(provider==='google'?google:leaflet)(map,data);status.textContent=n+' points affichés. Vert : accès confirmé ; bleu : repère GPX.'}catch(err){status.textContent='Import impossible : '+err.message}});
 label.append(input);root.append(label,status);
 return {label,input,status};
}
global.TrailCrewAssistance={read,leaflet,google,addImportButton,clear};
})(window);
