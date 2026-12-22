import {useRef,useEffect} from 'react';
import {motion,useMotionValue,useSpring} from 'framer-motion';

export function RailLight({isNight,onToggle}:{isNight:boolean;onToggle:()=>void}){
 const drop=useMotionValue(0);
 const chain=useSpring(drop,{stiffness:525,damping:23,mass:.69});
 const pressed=useRef<{id:number;y:number;ready:boolean}|null>(null);
 const pull=useRef<HTMLButtonElement>(null);
 const reset=useRef(0);
 useEffect(()=>()=>clearTimeout(reset.current),[]);
 const toggle=()=>{
  onToggle();drop.set(18);
  clearTimeout(reset.current);reset.current=window.setTimeout(()=>drop.set(0),123)
 };
 return <div data-lamp="" className="batten">
  <button type="button" className="fixture" role="switch" aria-checked={isNight} onClick={toggle} aria-label={isNight?'关闭灯箱，切换白天':'点亮灯箱，切换夜晚'}>
   <img alt="" draggable={false} src="assets/prop-lamp-wide-off.webp"/>
   <img alt="" draggable={false} src="assets/prop-lamp-wide-on.webp"/>
   <span className="etch">1YIN RECORDS</span><i className="glint"/><i className="pilot-dot"/>
  </button>
  <button type="button" className="pullcord" ref={pull} aria-label="拉动珠链切换昼夜" title="下拉开灯或关灯"
   onPointerDown={e=>{
     if(e.button!==0||!e.isPrimary)return;
     clearTimeout(reset.current);e.currentTarget.setPointerCapture(e.pointerId);
     pressed.current={id:e.pointerId,y:e.clientY,ready:false}
   }}
   onPointerMove={e=>{
     const p=pressed.current;if(!p||p.id!==e.pointerId)return;
     const y=e.clientY-p.y;drop.set(Math.max(0,Math.min(28,y*.79)));
     p.ready=y>10;
   }}
   onPointerUp={e=>{
     const p=pressed.current;if(!p||p.id!==e.pointerId)return;
     pressed.current=null;
     if(p.ready||Math.abs(e.clientY-p.y)<7)toggle();else drop.set(0)
   }}
   onClick={e=>{if(e.detail===0)toggle()}}
   onLostPointerCapture={()=>{if(pressed.current){pressed.current=null;drop.set(0)}}}>
   <motion.span style={{y:chain}}><b/><i/></motion.span>
  </button>
 </div>
}