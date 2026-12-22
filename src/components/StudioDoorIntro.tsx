import {doorBadge} from './Badge'
import { Decals } from './Decals';
import { Signature } from './Signature';
import { useLayoutEffect, useRef } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { VINYL_RECORDS } from '../data/records';
import './arrival.css';

type Props = {isNight:boolean; onUnlockStart:()=>void; onDoorsOpened:()=>void};
const glide='cubic-bezier(.22,.72,.18,1)', inout='cubic-bezier(.46,.03,.22,1)';
const swing='cubic-bezier(.38,0,.62,1)';
export function StudioDoorIntro({isNight,onUnlockStart,onDoorsOpened}:Props){
 const root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const view=root.current!, wall=view.closest<HTMLElement>('[data-gallery]')!;
  const q=(s:string)=>wall.querySelector<HTMLElement>(s)!;
  const timers:number[]=[], moves:Animation[]=[];
  let lead=0; const later=(t:number,fn:()=>void)=>timers.push(window.setTimeout(fn,Math.max(t-lead,0)));
  const header=document.querySelector<HTMLElement>('header');
  const blocking=[q('[data-stage]'),q('footer'),header].filter(Boolean) as HTMLElement[];
  const lock=(b:boolean)=>blocking.forEach(el=>el.inert=b);
  lock(true);
  let cancelled=false;
  const finish=()=>{if(!cancelled)onDoorsOpened()};
  const events=new AbortController(),signal=events.signal;
  const card=q('.brought'),pad=q('.sensor');
  const tilt=(tx:number,ty:number,a:number,k=1)=>'translate3d('+tx+'px,'+ty+'px,0) rotate('+a+'deg) scale('+k+')';
  let playing=false,pointer=-1,x0=0,y0=0,walk=0,h=0,x=0,y=0,homeX=0,homeY=0,homeAngle=0,progress=0;
  let manual=false, ignoreTap=false;
  const rest=()=>{
   h=card.offsetHeight;
   const r=pad.getBoundingClientRect(), anchor=q('.card-home').getBoundingClientRect();
   x=r.x+r.width*.34;
   y=r.y+Math.max(r.height*.91-h*.978,r.height*.14-h*.76);
   homeAngle=innerWidth<660?4:0;
   homeX=anchor.x+Math.sin(homeAngle*Math.PI/180)*h*.76;
   homeY=anchor.y-h*.75; if(innerWidth>=660)homeY=Math.max(innerHeight*.095,homeY);
   progress=0;
   card.style.transform=tilt(homeX,homeY,homeAngle);
  };
  const resize=()=>{if(!playing){pointer=-1;rest()}};
  const pane=q('.entrance'),light=q('.sliding'),mist=q('.ghosts');
  // A moving patch of clear glass follows the viewer across the frosted pane.
  let clearTimer=0;
  const trace=(e:PointerEvent)=>{
    if(playing||view.querySelector('.decal.held')||e.pointerType==='touch'||pointer!==-1)return;
    const r=pane.getBoundingClientRect(),cx=e.clientX-r.left, cy=e.clientY-r.top;
    light.style.setProperty('--px',cx/r.width*100+'%');
    view.classList.toggle('looking',cx>0&&cx<r.width&&cy>0&&cy<r.height);
    light.style.setProperty('--py',cy/r.height*100+'%');
    const b=mist.getBoundingClientRect();
    view.style.setProperty('--gx',e.clientX-b.left+'px');view.style.setProperty('--gy',e.clientY-b.top+'px');
    clearTimeout(clearTimer);clearTimer=window.setTimeout(()=>view.classList.remove('looking'),1120)
  };
  view.addEventListener('pointermove',trace,{signal});
  const down=(e:PointerEvent)=>{
   if(!e.isPrimary||e.button!==0||playing||(e.target as Element).closest('.skip,.decal'))return;
   pointer=e.pointerId;x0=e.clientX;y0=e.clientY;walk=0;ignoreTap=false;
   manual=!!(e.target as Element).closest('.brought');
   view.setPointerCapture(pointer);
   view.classList.add('dragging');
  };
  const drag=(e:PointerEvent)=>{
   if(e.pointerId!==pointer||playing)return;
   const dx=e.clientX-x0,dy=e.clientY-y0;
   walk=Math.max(walk,Math.hypot(dx,dy));
   if(walk<4)return;
   const distance=Math.max(54,x-homeX+h*.11);
   const pull=manual?dx:Math.max(Math.abs(dx),Math.abs(dy)*1.35);
   progress=Math.max(0,Math.min(1,pull/distance));
   const a=homeAngle+(1.8-homeAngle)*progress;
   const offset=manual?Math.max(-32,Math.min(0,dx*.55)):0;
   const bend=manual?Math.min(52,Math.max(-58,dy*.7))*(1-progress):0;
   card.style.transform=tilt(homeX+(x-homeX)*progress+offset,homeY+(y-homeY)*progress+bend-Math.sin(progress*Math.PI)*10,a,1-.025*progress);
   view.classList.toggle('nearly',progress>.54);
   if(progress>=.94){pointer=-1;start()}
  };
  const reset=()=>{
   if(pointer===-1||playing)return;
   pointer=-1;view.classList.remove('dragging','nearly');rest();
  };
  const up=(e:PointerEvent)=>{
   if(e.pointerId!==pointer||playing)return;
   if(walk<6||progress>.32||(!manual&&walk>23)||(manual&&Math.abs(e.clientY-y0)>30&&Math.abs(e.clientX-x0)<30)){
    pointer=-1;start();
   }else{ignoreTap=true;reset()}
  };
  const click=(e:MouseEvent)=>{
   if((e.target as Element).closest('.decal'))return;
   if((e.target as Element).closest('.skip')){finish();return}
   if(ignoreTap){ignoreTap=false;return}
   if(!playing)start();
  };
  const key=(e:KeyboardEvent)=>{
   if(view.classList.contains('through'))return;
   if(e.key==='Escape'){e.preventDefault();finish();return}
   if((e.target as Element)?.closest('.skip,.decal'))return;
   if(['Enter',' ','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();start()}
  };
  let delta=0,prev=0;
  const wheel=(e:WheelEvent)=>{
   if(e.ctrlKey||view.classList.contains('through'))return;
   e.preventDefault();
   if(e.timeStamp-prev>220)delta=0;
   prev=e.timeStamp;
   delta+=Math.max(Math.abs(e.deltaX),Math.abs(e.deltaY))*(e.deltaMode?24:1);
   if(delta>18)start()
  };
  const start=()=>{
   if(cancelled||playing)return;
   playing=true;
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
   const from=getComputedStyle(card).transform;
   view.classList.remove('nearly','dragging');view.classList.add('opening');
   const tapDuration=Math.round(395-320*progress);lead=612-tapDuration;
   const move=(el:Element,frames:Keyframe[],delay:number,duration:number,easing='linear')=>{
    const a=el.animate(frames,{delay:delay-lead,duration,easing,fill:'both'});moves.push(a);return a;
   };
   const fade=(sel:string,t:number,d:number)=>move(q(sel),[{opacity:1},{opacity:0}],t,d);
   const target=q('[data-hang=badge] img').getBoundingClientRect();
   const dx=target.x+target.width/2, dy=target.y;
   const size=target.height/h;
   const duration=1440-lead;
   const at=(t:number)=>(t-lead)/duration;
   move(card,[
    {offset:0,transform:from,opacity:1,easing:'cubic-bezier(.18,.65,.3,1)'},
    {offset:at(612),transform:tilt(x,y,1.8,.975),easing:swing},
    {offset:at(790),transform:tilt(x+2,y,1.2,.978),easing:inout},
    {offset:at(980),transform:tilt(x+(dx-x)*.2,y-h*.068,-5,1.016),easing:inout},
    {offset:at(1335),transform:tilt(dx,dy-10,-6,size),easing:'cubic-bezier(.42,0,1,1)'},
    {offset:.999,transform:tilt(dx,dy,-5.5,size),opacity:1},
    {offset:1,transform:tilt(dx,dy,-5.5,size),opacity:0}
   ],lead,duration);
   move(q('.lanyard'),[{opacity:1,transform:'scaleY(1)'},{opacity:.95,transform:'scaleY(.55)',offset:.66},{opacity:0,transform:'scaleY(.02)'}],953,394,inout);
   move(q('.pulse'),[{transform:'scale(.78)',opacity:0},{opacity:.86,offset:.21},{transform:'scale(1.85)',opacity:0}],612,435,glide);
   later(612,()=>{view.classList.add('granted');soundEngine.checkIn()});
   fade('.enter-hint',lead,146);
   fade('.corners',842,207);
   fade('.haze',830,385);fade('.identity',809,185);
   move(q('.sliding'),[{transform:'translateX(0)'},{transform:'translateX(103%)'}],811,671,'cubic-bezier(.59,.02,.17,1)');
   move(q('.portal'),[{transform:'scale(1)'},{transform:'scale(1.095)',offset:.49},{transform:'scale(1.79)'}],861,658,inout);
   fade('.portal',1172,253);
   fade('.reflections',800,325);
   move(q('[data-stage]'),[{transform:'scale(.969)'},{transform:'scale(1)'}],887,586,glide);
   move(q('[data-lamp]'),[{filter:'brightness(.75)'},{filter:'brightness(1.15)',offset:.64},{filter:'brightness(1)'}],956,485);
   for(const el of [header,q('footer')])if(el)move(el,[{opacity:0},{opacity:1}],1110,357);
   later(1000,onUnlockStart);
   later(1435,()=>{lock(false);view.classList.add('through')});
   const pendulum=(sel:string,start:number,angle:number,duration:number)=>{
    const t=q(sel);
    const frames=[1,-.52,.24,-.08,0].map((k,i)=>({offset:[0,.28,.55,.79,1][i],transform:'rotate('+k*angle+'deg)',easing:swing}));
    move(t,frames,start,duration);
   };
   move(q('[data-hang=badge]'),[{opacity:0},{opacity:1}],1439,1);
   pendulum('[data-hang=badge]',1440,-5.5,720);
   for(const [sel,t,a] of [['[data-hang=board]',1290,-6],['[data-hang=keys]',1440,9]] as const){
    move(q(sel),[{opacity:0,translate:'0 -31px'},{opacity:1,translate:'0 0'}],t,218,'cubic-bezier(.34,.02,.72,.47)');
    pendulum(sel,t,a,sel.endsWith('keys]')?830:665)
   }
   wall.querySelectorAll<HTMLElement>('[data-record-index]').forEach((el,i)=>{
    const t=1190+i*90, drop=Math.min(el.offsetHeight*.33,61), a=[-3.4,1.8,-1.5,2.4,-2.2,2.9][i];
    move(el,[
     {opacity:0,transform:'translateY(-'+drop+'px) rotate('+a+'deg)',offset:0,easing:'cubic-bezier(.36,0,.73,.48)'},
     {opacity:1,transform:'translateY(-'+drop*.81+'px) rotate('+a*.74+'deg)',offset:.25,easing:'cubic-bezier(.31,.16,.74,.57)'},
     {opacity:1,transform:'translateY(1px) rotate('+(-a*.12)+'deg)',offset:.61,easing:'cubic-bezier(.14,.6,.38,1)'},
     {opacity:1,transform:'translateY(-'+Math.min(4,drop*.06)+'px) rotate('+a*.08+'deg)',offset:.78,easing:'cubic-bezier(.5,0,.73,.48)'},
     {opacity:1,transform:'none'}
    ],t,424);
    const disc=el.querySelector<HTMLElement>('.record-face')!;
    move(disc,[{transform:'translate(-15%, -5%) rotate(-15deg)'},{transform:'translate(-13%, 1%) rotate(-10deg)',offset:.48},{transform:'translate(1.3%,0) rotate(2deg)',offset:.81},{transform:'none'}],t+80,373);
    const cover=el.querySelector('button')!;
    move(cover,[{filter:'drop-shadow(1px 15px 7px #13182026)'},{filter:'drop-shadow(0 1px 1px #1318200a)'}],t,263);
    if(i===0||i===3)later(t+258,()=>soundEngine.playShelfThud());
    if(i===0){
     const peek=move(disc,[{transform:'none',easing:glide},{transform:'translateX(12%) rotate(15deg)',offset:.49,easing:inout},{transform:'none'}],2050,542);
     // Don't apply the later demonstration's first frame during the drop.
     peek.effect?.updateTiming({fill:'none'});
     const lift=move(cover,[{translate:'0 0',easing:glide},{translate:'0 -3px',offset:.47,easing:inout},{translate:'0 0'}],2050,542);
     const sheen=move(el.querySelector('.foil')!,[{opacity:0,transform:'translateX(-90%)'},{opacity:.7,offset:.47},{opacity:0,transform:'translateX(110%)'}],2050,460);
     const cancelHint=()=>{peek.cancel();lift.cancel();sheen.cancel()};
     el.addEventListener('pointerenter',cancelHint,{once:true,signal:events.signal});
     wall.addEventListener('pointerdown',cancelHint,{once:true,signal:events.signal})
    }
   });
   const now=document.timeline.currentTime;
   if(now!==null) for(const a of moves)a.startTime=now;
   later(2605,finish);
  };
  const clear=mist.cloneNode(true) as HTMLElement;
  clear.classList.add('clear-view');mist.after(clear);
  rest();
  view.addEventListener('pointerdown',down,{signal});
  view.addEventListener('pointermove',drag,{signal});
  view.addEventListener('pointerup',up,{signal});
  view.addEventListener('pointercancel',reset,{signal});
  view.addEventListener('lostpointercapture',reset,{signal});
  view.addEventListener('click',click,{signal});
  view.addEventListener('wheel',wheel,{signal,passive:false});
  window.addEventListener('keydown',key,{signal,capture:true});
  window.addEventListener('resize',resize,{signal});
  return ()=>{cancelled=true;clear.remove();clearTimeout(clearTimer);lock(false);events.abort();timers.forEach(clearTimeout);moves.forEach(a=>a.cancel())};
 },[onDoorsOpened,onUnlockStart]);
 return <div ref={root} className={'check-in'+(isNight?' afterhours':'')} role="dialog" aria-label="1yin. STUDIO 工作室入口" aria-modal="true">
   <div className="haze" aria-hidden="true">
    <div className="ghosts">{VINYL_RECORDS.map(r=><div key={r.id}><img src={r.coverSrc} alt=""/><img src={r.vinylSrc} alt=""/></div>)}</div>
   </div>
   <div className="portal">
    <div className="entrance">
     <div className="sliding">
      <div className="reflections"/><div className="grain-overlay glass-grain"/>
      <div className="identity"><div className="stamp">
       <div className="studio-word"><Signature/></div>
       <div className="edition">DESIGN STUDIO <b/> PORTFOLIO 2026</div>
      </div></div>
      <Decals/>
      <div className="door-pull" aria-hidden="true"><i/><i/><b/></div>
     </div>
    </div>
    <div className="jamb left-jamb"><div className="ribbing"/>
     <div className="reader-mount">
      <div className="sensor" aria-hidden="true"><i className="pulse"/><div className="scan-light"/>
       <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M13 19q3 5 0 10M20 15q5 9 0 18M27 11q7 13 0 26M34 7q9 17 0 34"/>
       </svg>
      </div>
      <span className="confirmed">ACCESS GRANTED</span>
     </div>
    </div>
    <div className="jamb right-jamb"><div className="ribbing"/></div>
    <div className="transom"><div className="track"/><div className="hardware"/></div>
   </div>
   <div className="corners"><span>1YIN RECORDS</span><button type="button" className="skip" aria-label="跳过开场，直接看作品">直接看作品 <span>↗</span></button></div>
   <i className="card-home"/>
   <div className="brought"><div className="lanyard"/><img src={doorBadge} draggable="false" alt="翁泽吟的工牌，可向右拖动刷卡"/></div>
   <button className="enter-hint" type="button"><svg viewBox="0 0 34 26" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="17" height="16" rx="3" transform="rotate(-11 10 13)"/><path d="m6 10 7-1.4M22 10q2 3 0 6M26 7q4 6 0 12M30 4q5 9 0 18"/></svg><span>滑动或点击刷卡进入</span><i aria-hidden="true">→</i></button>
 </div>
}
import './glass.css';

