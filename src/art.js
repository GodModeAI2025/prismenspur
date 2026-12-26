'use strict';
const names=['Rubin','Honig','Jade','Azur','Iris','Koralle'];
const forms=['Raute','Sechseck','Dreieck','Kreis','Quadrat','Stern'];
const ink=['#bf1946','#ae5b05','#007565','#1055aa','#6a3ab2','#cb4311'];
const jewel=['#f73160','#ffc327','#16cca4','#3694ff','#a570fa','#ff7933'];
const edges=[
  [[50,3],[91,50],[50,97],[9,50]],
  [[26,9],[74,9],[98,50],[74,91],[26,91],[2,50]],
  [[50,3],[98,88],[2,88]],
  Array.from({length:20},(_,i)=>[50+45*Math.cos(i*Math.PI/10),50+45*Math.sin(i*Math.PI/10)]),
  [[9,9],[91,9],[91,91],[9,91]],
  [[50,1],[64,29],[95,34],[73,56],[78,89],[50,74],[22,89],[27,56],[5,34],[36,29]]
];
const etch=['M50 29 66 50 50 71 34 50Z','M40 33H60L70 50 60 67H40L30 50Z','M50 39 69 70H31Z','M68 50a18 18 0 1 1-36 0 18 18 0 1 1 36 0','M33 33h34v34H33Z','M50 31l6 12 13 2-10 10 3 13-12-6-12 6 3-13-10-10 13-2Z'];
const pathIcons={
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
  solo:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21v-2a7 5 0 0 1 14 0v2Z',
  local:'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 20v-1a6.5 5 0 0 1 13 0v1Zm14-15q6 3 0 6m2 4q4 1 4 5h-3',
  net:'M12 15H3V4h15v3M1 18h10M15 10h7v11h-7Zm3 8h1',
  arrow:'M3 12h17M14 5l7 7-7 7', back:'M21 12H4M10 5l-7 7 7 7', close:'M6 6l12 12M6 18 18 6',
  undo:'M3 11h11a6 6 0 0 1 0 12h-2M9 5l-6 6 6 6',
  erase:'M3 14 14 3l7 7-11 11H9Zm5-5 7 7m-5 5h11',
  pencil:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
  check:'M4 13l5 5L20 6', git:'M6 3v12m12-6q0 7-9 7M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  swap:'M3 8h18l-5-5M21 16H3l5 5', settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'
};
function icon(key){
  return '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="'+pathIcons[key]+'"/></svg>';
}
function gemArt(i){
  const outer=edges[i], center=i===2?60:50;
  const scale=s=>outer.map(([x,y])=>[50+(x-50)*s,center+(y-center)*s]);
  const top=scale(.67), lip=scale(.91);
  const polygon=(xy,c,o=1)=>'<polygon points="'+xy.map(p=>p.join(',')).join(' ')+'" fill="'+c+'" opacity="'+o+'"/>';
  let art='<g transform="translate(0 3)">'+polygon(outer,ink[i])+'</g>'+polygon(outer,ink[i])+polygon(lip,jewel[i]);
  for(let j=0;j<outer.length;j++){
    const k=(j+1)%outer.length;
    art+=polygon([outer[j],outer[k],top[k]],j%3?'white':ink[i],[.66,.25,.49,.33][j%4]);
    art+=polygon([outer[j],top[k],top[j]],j%2?ink[i]:'white',.36);
    art+=polygon([top[j],top[k],[48,center+8]],j%2?'#251344':'white',.21);
  }
  const crown=scale(.7), [x,y]=crown.reduce((a,b)=>a[0]+a[1]<b[0]+b[1]?a:b);
  art+=polygon(crown,'url(#edge)')+polygon(top,jewel[i],.28);
  art+='<path d="M'+x+' '+(y-10)+'q0 10 10 10q-10 0 -10 10q0 -10 -10 -10q10 0 10 -10" fill="#ffffec"/>';
  return '<symbol id="cut'+i+'" viewBox="0 0 100 100">'+art+polygon(top,'url(#shine)')+
    '<path d="'+etch[i]+'" stroke="#2d2027" stroke-opacity=".56" stroke-width="7" stroke-linejoin="round" fill="none"/>'+
    '<path d="'+etch[i]+'" stroke="white" stroke-width="4" stroke-linejoin="round" fill="none"/></symbol>';
}
function gem(i){
  return '<svg class="gem" aria-hidden="true" viewBox="0 0 100 100"><use href="#cut'+i+'"/></svg>';
}
function definitions(){
  return '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="edge" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".37" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#090e52" stop-opacity=".27"/><stop offset="1" stop-color="#ffe4a8" stop-opacity=".55"/></linearGradient><linearGradient id="shine" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".44"/><stop offset=".38" stop-color="#fff" stop-opacity=".17"/><stop offset=".39" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#19051d" stop-opacity=".22"/></linearGradient>'+
    names.map((_,i)=>gemArt(i)).join('')+'</defs></svg>';
}
function illustration(){
  const ticks=Array.from({length:180},(_,i)=>'<path d="M400 87v'+(i%15?i%5?6:14:25)+'" transform="rotate('+2*i+' 400 372)"/>').join('');
  const cuts=[[147,227,106,-14],[534,86,99,15],[661,463,114,11],[358,617,104,0],[56,454,94,-18],[625,220,85,11]];
  const pieces=cuts.map(([x,y,w,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r} ${w/2} ${w/2})">
    <ellipse cx="${w*.69}" cy="${w*.88}" rx="${w*.55}" ry="16" fill="${ink[i]}" filter="url(#blur)" opacity=".34"/>
    <path d="M20 50l80 95 120-20L70 20Z" fill="${jewel[i]}" opacity=".09"/>
    <use href="#cut${i}" width="${w}" height="${w}" transform="translate(2 5)"/>
    <use href="#cut${i}" width="${w}" height="${w}"/></g>`).join('');
  const spectrum=['#ff5551','#ff963c','#ffd03c','#57d69f','#41b4f1','#8371eb'];
  const rays=spectrum.map((c,i)=>`<path fill="${c}" d="M446 ${350+i*7}L940 ${254+i*39}v40L446 ${357+i*7}Z"/>`).join('');
  const lights=[[281,137,9],[512,360,14],[244,473,9],[653,594,8],[338,561,5],[421,204,6],[210,322,7]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) scale(${r/10})"><path class="glint" style="animation-delay:-${i*.73}s" d="M0-18Q1 0 13 0Q1 1 0 18Q-1 1-13 0Q-1 0 0-18Z" fill="${[0,3,6].includes(i)?'#846337':'white'}"/></g>`).join('');
  return `<svg class="scene" viewBox="0 0 800 760" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <filter id="blur" x="-80%" y="-100%" width="260%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>
   <linearGradient id="face" x1="0" y1=".1" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".34" stop-color="#93dadd"/><stop offset=".55" stop-color="#f6fffb"/><stop offset=".67" stop-color="#aee1e2"/><stop offset=".92" stop-color="#4f969e"/><stop offset="1" stop-color="#d0edee"/></linearGradient>
   <linearGradient id="side" x1=".8" y1=".1" x2=".1" y2="1"><stop stop-color="#e4edff"/><stop offset=".58" stop-color="#769cba"/><stop offset=".68" stop-color="#f4ffee"/><stop offset=".88" stop-color="#71bdc0"/><stop offset="1" stop-color="#166673"/></linearGradient>
   <linearGradient id="light"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".47" stop-color="#fff"/><stop offset="1" stop-color="#ffffce"/></linearGradient>
   <linearGradient id="band" x2="1" y2=".3">${spectrum.map((c,i)=>'<stop offset="'+i/5+'" stop-color="'+c+'"/>').join('')}</linearGradient>
  </defs>
  <g stroke="#526f70" fill="none" stroke-width="1" opacity=".47">
    <circle cx="400" cy="372" r="290"/><circle cx="400" cy="372" r="252" stroke-dasharray="2 7"/>
    <circle cx="400" cy="372" r="196"/><ellipse cx="400" cy="372" rx="361" ry="210" transform="rotate(-34 400 372)"/>
    <path d="M400 42v648M44 372h718M198 572l405-402" stroke-dasharray="6 6"/>${ticks}
  </g>
  <g fill="#4e6563" font-family="Georgia,serif" font-size="16" letter-spacing="2"><text x="390" y="61">0°</text><text x="241" y="648">210°</text><text x="90" y="356">270°</text></g>
  <path d="M211 490L526 575 801 492 607 438Z" fill="#204b5d" opacity=".23" filter="url(#blur)"/>
  <path d="M220 481L487 615 746 565 517 487Z" fill="url(#band)" opacity=".28"/>
  <path d="M205 490L374 175 484 145 635 445 510 531Z" fill="url(#face)" stroke="#487d87" stroke-width="2"/>
  <path d="M374 175 484 145 338 415 205 490Z" fill="#c6f7f5" opacity=".65"/>
  <path d="M374 175 484 145 635 445 510 531Z" fill="url(#side)" stroke="white" stroke-width="2"/>
  <path d="M205 490 338 415 635 445 510 531Z" fill="#03677e" opacity=".48"/>
  <path d="M205 490 374 175 510 531Z" fill="url(#face)" stroke="#fff" stroke-width="4" opacity=".74"/>
  <path d="M222 484 372 198 495 520Z" fill="none" stroke="#146581" opacity=".46" stroke-width="3"/>
  <path d="M214 486 371 185 502 525Z" fill="none" stroke="white" stroke-width="3"/>
  <path d="M337 415 484 145M389 184 479 157 621 442 516 512Z" fill="none" stroke="#fff" opacity=".7" stroke-width="2"/>
  <path d="M247 427 373 185 280 449 496 519 212 487Z" fill="#fff" opacity=".27"/>
  <path d="M-145 340 283 357 486 349 503 389 283 381-145 405Z" fill="url(#light)" filter="url(#blur)"/>
  <path d="M-144 352 285 363 470 359 486 380 285 375-144 390Z" fill="url(#light)"/>
  <g opacity=".34" filter="url(#blur)">${rays}</g><g opacity=".75">${rays}</g>
  <path d="M429 325 465 422 611 391 585 343Z" fill="#fff" opacity=".22"/>
  <path d="M372 175 510 531 635 445M215 490 510 531" stroke="#fff" stroke-width="3" fill="none"/>
  ${pieces}${lights}</svg>`;
}
