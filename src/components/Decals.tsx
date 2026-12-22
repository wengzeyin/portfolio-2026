import {useLayoutEffect,useRef} from 'react'
import {soundEngine} from '../utils/soundEngine'
import sloth from '../art/sloth.webp?inline'
const decals=[
 {id:'mono',title:'黑白唱片',angle:0},
 {id:'happy',title:'笑脸',angle:8},
 {id:'fig',title:'Figma',angle:9},
 {id:'animal',title:'像素树懒',angle:0},
 {id:'fresh',title:'NEW',angle:0},
 {id:'spark',title:'四芒星',angle:4}
]
function Print({id}:{id:string}){
 if(id==='animal')return <img src={sloth} alt="" draggable={false}/>
 if(id==='fresh')return (
  <svg viewBox="0 0 210 92" shapeRendering="geometricPrecision" aria-hidden="true">
   <defs>
    <linearGradient id="newOrange" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0%" stopColor="#ff7332"/>
     <stop offset="55%" stopColor="#ff5d1f"/>
     <stop offset="100%" stopColor="#ea4c12"/>
    </linearGradient>
    <linearGradient id="newSheen" x1="0" y1="0" x2="1" y2="1">
     <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28"/>
     <stop offset="45%" stopColor="#ffffff" stopOpacity="0"/>
     <stop offset="100%" stopColor="#000000" stopOpacity="0.1"/>
    </linearGradient>
   </defs>
   <g transform="translate(105 48) rotate(11) translate(-105 -48)">
    {/* Thick die-cut orange sticker contour around bold geometric NEW! */}
    <text
     x="105"
     y="63"
     textAnchor="middle"
     fontFamily="'Arial Black', 'Inter', Impact, sans-serif"
     fontWeight="900"
     fontStyle="italic"
     fontSize="50"
     letterSpacing="-1.8"
     fill="url(#newOrange)"
     stroke="url(#newOrange)"
     strokeWidth="19"
     strokeLinejoin="round"
     paintOrder="stroke"
    >NEW!</text>
    <text
     x="105"
     y="63"
     textAnchor="middle"
     fontFamily="'Arial Black', 'Inter', Impact, sans-serif"
     fontWeight="900"
     fontStyle="italic"
     fontSize="50"
     letterSpacing="-1.8"
     fill="#151619"
    >NEW!</text>
    {/* Subtle vinyl highlight sheen */}
    <text
     x="105"
     y="63"
     textAnchor="middle"
     fontFamily="'Arial Black', 'Inter', Impact, sans-serif"
     fontWeight="900"
     fontStyle="italic"
     fontSize="50"
     letterSpacing="-1.8"
     fill="url(#newSheen)"
     stroke="url(#newSheen)"
     strokeWidth="18"
     strokeLinejoin="round"
     paintOrder="stroke"
    >NEW!</text>
   </g>
  </svg>
 )
 if(id==='fig')return <svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="13" fill="#171719" stroke="#fff" strokeWidth="4"/><path d="M30 10H23a7 7 0 0 0 0 14h7" fill="#ff4c25"/><path d="M30 10h7a7 7 0 0 1 0 14h-7" fill="#ff7968"/><path d="M30 24h-7a7 7 0 0 0 0 14h7" fill="#9958ff"/><circle cx="37" cy="31" r="7" fill="#19baff"/><path d="M30 38h-7a7 7 0 1 0 7 7" fill="#08ce82"/></svg>
 if(id==='spark')return <svg viewBox="0 0 60 60"><defs><linearGradient id="sparkInk" x2=".5" y2="1">{['#222','#fff','#bbb','#fff','#222','#ddd','#555'].map((c,i)=><stop offset={i/6} key={i} stopColor={c}/>)}</linearGradient></defs><path d="M29 2Q31 0 32 3Q33 26 56 28Q60 30 56 32Q34 33 32 56Q30 61 28 56Q26 34 4 32Q0 30 4 28Q27 26 29 2" fill="url(#sparkInk)" stroke="#fff" strokeWidth="2"/></svg>
 if(id==='happy')return <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#111" stroke="#fff" strokeWidth="4"/><circle cx="40" cy="40" r="34" fill="#ffdf10"/><ellipse cx="31" cy="29" rx="2.8" ry="7"/><ellipse cx="48" cy="29" rx="2.8" ry="7"/><path d="M15 44Q40 83 64 42M12 46l6-5m43-2 6 6" fill="none" stroke="black" strokeWidth="2.6"/></svg>
 return <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" stroke="white" strokeWidth="5"/>{Array.from({length:15},(_,i)=><circle key={i} cx="60" cy="60" r={23+i*2} fill="none" stroke="#555" strokeWidth=".66"/>)}<path fill="#fff3" d="M60 60L15 29Q23 16 43 9ZM60 60L105 91Q96 105 77 111Z"/><circle cx="60" cy="60" r="19" fill="#fafafa"/><circle cx="60" cy="60" r="2.4"/></svg>
}

function Sticker({item}:{item:typeof decals[number]}){
 const ref=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current!,host=el.parentElement!,storage='1yin-sticker-'+item.id+(matchMedia('(orientation:portrait)').matches?'-tall':'-wide')
  let turn=item.angle,drag=-1,dx=0,dy=0,x=0,y=0,distance=0
  const rotate=()=>{el.style.rotate=turn+'deg'}
  const place=(u:number,v:number)=>{
   const w=host.clientWidth,h=host.clientHeight,padX=el.offsetWidth*.54+5,padY=el.offsetHeight*.55+9
   el.style.left=Math.max(padX,Math.min(w-padX,u*w))/w*100+'%'
   el.style.top=Math.max(padY,Math.min(h-padY,v*h))/h*100+'%'
  }
  const save=()=>{try{localStorage.setItem(storage,JSON.stringify([el.offsetLeft/host.clientWidth,el.offsetTop/host.clientHeight,turn]))}catch{}}
  const spin=()=>{turn+=turn>=23?-39:13;rotate();save();soundEngine.playPaperSlide()}
  try{const [u,v,a]=JSON.parse(localStorage.getItem(storage)||'[]');if([u,v,a].every(Number.isFinite)){turn=a;place(u,v)}}catch{}
  rotate()
  const ctrl=new AbortController(),opts={signal:ctrl.signal}
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||drag>=0)return
   el.setPointerCapture(e.pointerId);drag=e.pointerId;x=e.clientX;y=e.clientY;distance=0
   dx=el.offsetLeft;dy=el.offsetTop;el.classList.add('held')
  },opts)
  el.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag)return
   const a=e.clientX-x,b=e.clientY-y
   distance=Math.max(distance,Math.hypot(a,b))
   if(distance>4)place((dx+a)/host.clientWidth,(dy+b)/host.clientHeight)
  },opts)
  const release=(e:PointerEvent)=>{
   if(e.pointerId!==drag)return
   drag=-1;el.classList.remove('held')
   if(e.type!=='pointerup'){place(dx/host.clientWidth,dy/host.clientHeight);return}
   if(distance<=4)spin();else{save();soundEngine.playPaperSlide()}
  }
  el.addEventListener('pointerup',release,opts);el.addEventListener('pointercancel',release,opts);el.addEventListener('lostpointercapture',release,opts)
  el.addEventListener('click',e=>{if(e.detail===0)spin()},opts)
  el.addEventListener('keydown',e=>{
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home'].includes(e.key))return
   e.preventDefault()
   if(e.key==='Home'){turn=item.angle;rotate();el.style.left='';el.style.top='';try{localStorage.removeItem(storage)}catch{};return}
   place((el.offsetLeft+(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0))/host.clientWidth,(el.offsetTop+(e.key==='ArrowUp'?-8:e.key==='ArrowDown'?8:0))/host.clientHeight);save()
  },opts)
  return ()=>ctrl.abort()
 },[item])
 return <button type="button" className={'decal '+item.id} ref={ref} aria-label={item.title+'贴纸，拖动换位置，点击旋转'} title="拖动换位置 · 点击旋转 · Home 复位"><Print id={item.id}/></button>
}
export function Decals(){return <div className="decals">{decals.map(item=><Sticker key={item.id} item={item}/>)}</div>}
