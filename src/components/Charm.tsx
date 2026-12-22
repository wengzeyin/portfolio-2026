import photo from '../art/key.webp?inline'
import {useLayoutEffect,useRef} from 'react';
import {soundEngine} from '../utils/soundEngine';

const limit=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function Charm({draw,night}:{draw:()=>void;night:boolean}){
 const el=useRef<HTMLButtonElement>(null),action=useRef(draw);
 action.current=draw;
 useLayoutEffect(()=>{
  const btn=el.current!, get=(id:string)=>btn.querySelector<SVGGElement>('.'+id)!;
  const clip=get('clipper'),web=get('webbing'),plush=get('north'),key=get('key'),dice=get('dice'),cord=get('reel');
  const coin=get('coin'), silver=btn.querySelector('#silverLight')!;
  const label=btn.querySelector('small')!;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0,last=0,id=-1,sx=0,sy=0,unit=1,travel=0,aim=0,ext=0,armed=false;
  // Independent pendulums, coupled through acceleration at the short top link.
  let angle=0,w=0,length=0,vy=0,fob=0,vf=0,medal=0,vm=0,tip=0,vt=0,clink=-1000;
  function ring(){
   const t=performance.now(); if(t-clink<164)return;clink=t;soundEngine.playMetalClink()
  }
  const paint=()=>{
   clip.setAttribute('transform','rotate('+angle+' 450 72) translate(0 '+(length*5.7)+')');
   cord.setAttribute('transform','rotate('+angle+' 450 72) scale(1 '+(1+Math.max(0,length)/10)+')');
   web.setAttribute('transform','rotate('+(fob-angle*.38)+' 400 497)');
   coin.setAttribute('transform','rotate('+(medal-angle*.48)+' 580 525)');
   plush.setAttribute('transform','rotate('+(tip-angle*.58)+' 528 550)');
   key.setAttribute('transform','rotate('+(medal*.64+fob*.28-angle*.6)+' 611 411)');
   silver.setAttribute('gradientTransform','rotate('+(-32-angle*.8+medal)+' .5 .5)');
  };
  const tick=(t:number)=>{
   const dt=limit((t-last)*.001,.004,.032); last=t;
   const a=(aim-angle)*(id<0?86:430)-w*(id<0?4.7:32);
   w+=dt*a;angle+=dt*w;
   vy+=dt*((ext-length)*405-26*vy);length+=dt*vy;
   vf+=dt*(-129*fob-6.2*vf-.23*a+vy*1.8);
   vt+=dt*(-218*tip-7.6*vt-.69*a-vy*2.3);
   vm+=dt*(-96*medal-5.1*vm-.46*a+vy*.9);
   medal=limit(medal+dt*vm,-40,40);
   fob=limit(fob+dt*vf,-42,36);tip=limit(tip+dt*vt,-46,45);
   if(tip-fob < -26 && vt<vf){if(vf-vt>100)ring();const kick=(vf-vt)*.57;vt+=kick;vf-=kick*.55}
   paint();
   if(id<0 && Math.abs(medal)+Math.abs(vm)+Math.abs(angle)+Math.abs(w)+Math.abs(vy)+Math.abs(vf)+Math.abs(vt)+Math.abs(tip)+Math.abs(fob)<.18){
    angle=length=tip=fob=w=vy=vf=vt=medal=vm=0;paint();raf=0;return
   }
   raf=requestAnimationFrame(tick)
  };
  const start=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  const set=(s:string)=>label.textContent=s;
  const pick=()=>{if(!reduced){vy=535;vt=172;w=-59;start()}ring();action.current()};
  const down=(e:PointerEvent)=>{
   if(e.button!==0||!e.isPrimary||id!==-1)return;
   id=e.pointerId;sx=e.clientX;sy=e.clientY;unit=btn.getBoundingClientRect().height/252;travel=0;
   btn.setPointerCapture(id);btn.dataset.pulling='';start()
  };
  const move=(e:PointerEvent)=>{
   if(e.pointerId!==id)return;
   const x=(e.clientX-sx)/unit,y=(e.clientY-sy)/unit;
   travel=Math.max(travel,Math.hypot(x,y)*unit);
   aim=limit(-Math.atan2(x,Math.max(40,155+y))*57.3,-76,76);
   ext=limit(Math.max(0,y)*.72,0,69);
   const ready=y>48 && y>Math.abs(x)*.6;
   if(ready!==armed){armed=ready;if(armed){soundEngine.playSwitchClick(true);btn.dataset.armed=''}else delete btn.dataset.armed}
   set(ready?'松手抽一张':'↓ 下拉抽唱片')
  };
  const end=(e:PointerEvent)=>{
   if(e.pointerId!==id)return;
   const ok=e.type==='pointerup' && (armed||travel<5);
   id=-1;aim=ext=0;armed=false;delete btn.dataset.pulling;delete btn.dataset.armed;
   set('↓ 下拉抽唱片');if(ok)pick();else if(travel>10)ring();start()
  };
  const drift=(e:PointerEvent)=>{if(id===-1&&e.pointerType==='mouse'&&!reduced&&Math.abs(w)<9){w=46;vt=-126;vf=34;start()}};
  const click=(e:MouseEvent)=>{if(e.detail===0)pick()};
  const ac=new AbortController(),opts={signal:ac.signal};
  btn.addEventListener('pointerenter',drift,opts);btn.addEventListener('pointerdown',down,opts);
  btn.addEventListener('pointermove',move,opts);btn.addEventListener('pointerup',end,opts);
  btn.addEventListener('pointercancel',end,opts);btn.addEventListener('lostpointercapture',end,opts);
  btn.addEventListener('click',click,opts);paint();
  return ()=>{ac.abort();cancelAnimationFrame(raf)}
 },[night]);
 return <button type="button" data-hang="keys" ref={el} aria-label="Figma、ChatGPT 和 1yin 钥匙串，点击或下拉随机抽一张唱片" className="charm" data-cold={night||undefined}>
 <svg viewBox="0 0 1086 1448" fill="none" aria-hidden="true">
  <defs>
   <image id="photokey" href={photo} width="1086" height="1448"/>
   <clipPath id="frame6"><path clipRule="evenodd" d="M345 179C314 32 523 -19 562 123L601 298Q608 335 597 365L619 402L602 409L587 388Q513 470 416 406L393 349ZM384 166L427 331Q489 290 564 324L524 132C494 27 367 80 384 166ZM435 352Q497 314 560 349Q514 430 435 352Z"/><path clipRule="evenodd" d="M387 493C332 368 462 271 564 328L557 347C458 292 353 410 417 509ZM602 396C650 510 530 599 452 555L461 535Q589 578 609 438L598 401Z"/></clipPath>
   <clipPath id="strap6"><path clipRule="evenodd" d="M343 572Q339 518 380 491L401 517L416 483Q450 480 454 519Q496 538 420 603Q431 617 410 638L358 783L341 788Q300 912 290 1001L300 1008L270 1145L264 1145C240 1288 228 1387 117 1372C33 1361 17 1254 92 1100H86L135 969L148 968L267 763L256 755L323 584ZM202 979L239 989L262 864ZM145 1112C35 1357 153 1367 183 1243L213 1130ZM381 571L406 518L381 548Z"/></clipPath>
   <clipPath id="felt6"><path d="M500 680Q500 639 533 647Q560 643 563 682C688 664 708 773 639 836C698 900 639 1018 532 967C549 1185 301 1151 390 995L412 961Q338 888 423 828C348 756 406 664 500 680Z"/></clipPath>
   <clipPath id="star6"><path d="M590 419Q615 376 658 428Q690 438 666 460Q681 501 730 494Q743 499 729 504Q682 521 701 568Q696 579 689 560Q675 521 628 533Q618 529 633 524Q671 510 658 468Q624 468 637 430Q602 399 603 437Z"/></clipPath>
   <clipPath id="disc6"><circle cx="846" cy="861" r="175"/></clipPath>
   <clipPath id="logo6"><circle cx="846" cy="861" r="120"/></clipPath>
   <linearGradient id="silverLight">{['#393432','#fff','#8f949a','#24252a','#dedede','#fff','#706965'].map((c,i)=><stop key={i} offset={i/6} stopColor={c}/>)}</linearGradient>
  </defs>
  <g transform="translate(450 72)"><g className="reel"><path d="M0 0V64" stroke="url(#silverLight)" strokeWidth="19"/></g></g>
  <g className="clipper">
   <use href="#photokey" clipPath="url(#frame6)"/>
   <g className="webbing"><use href="#photokey" clipPath="url(#strap6)"/></g>
   <g className="key"><use href="#photokey" clipPath="url(#star6)"/></g>
   <g className="coin">
    <path d="M578 528L722 653" stroke="#403937" strokeWidth="20" strokeLinecap="round"/><path d="M578 524L722 649" stroke="url(#silverLight)" strokeWidth="15"/>
    <ellipse cx="742" cy="673" rx="18" ry="48" transform="rotate(-34 742 673)" stroke="url(#silverLight)" strokeWidth="16"/>
    <use href="#photokey" clipPath="url(#disc6)" className="lucite"/>
    <use href="#photokey" clipPath="url(#logo6)" style={{mixBlendMode:'multiply'}}/>
   </g>
   <g className="north">
    <ellipse cx="529" cy="639" rx="28" ry="27" stroke="url(#silverLight)" strokeWidth="11"/>
    <ellipse cx="524" cy="582" rx="9" ry="48" transform="rotate(-6 524 582)" stroke="url(#silverLight)" strokeWidth="18"/>
    <use href="#photokey" clipPath="url(#felt6)"/>
   </g>
  </g>
  <g className="dice"><circle cx="450" cy="71" r="33" fill="url(#silverLight)" stroke="#373637" strokeWidth="5"/></g>
 </svg><small>↓ 下拉抽唱片</small></button>
}