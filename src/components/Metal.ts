// A small software renderer for the pendant. Solve the inflated surface once,
// then reflect the room off that surface as the pendant swings.
const size=160, stride=size;
type Surface={ normals:Float32Array, alpha:Uint8ClampedArray, pixels:number[] };
let surface:Surface|undefined;
function cast():Surface{
 const n=size, tmp=document.createElement('canvas');tmp.width=tmp.height=n;
 const ctx=tmp.getContext('2d')!;
 ctx.translate(n*.5,n*.519);
 const edge=(i:number,d:number)=>{
  const a=Math.PI*i/5-Math.PI/2;
  return [Math.cos(a)*d*n,Math.sin(a)*d*n] as const;
 };
 ctx.beginPath();
 for(let i=0;i<10;i++){
   const r=i%2?.212:.574;
   const a=edge(i,r),b=edge(i+1,i%2?.574:.212);
   const p=i%2?.57:.43;
   if(!i){const prev=edge(-1,.212);ctx.moveTo(a[0]*.57+prev[0]*.43,a[1]*.57+prev[1]*.43)}
   ctx.quadraticCurveTo(a[0],a[1],a[0]*p+b[0]*(1-p),a[1]*p+b[1]*(1-p));
 }
 ctx.closePath();ctx.fill();
 const mask=ctx.getImageData(0,0,n,n).data;
 const alpha=new Uint8ClampedArray(n*n),pixels:number[]=[],h=new Float32Array(n*n);
 for(let i=0;i<n*n;i++)if(mask[4*i+3]){alpha[i]=mask[4*i+3];pixels.push(i)}
 for(let k=0;k<144;k++){
  for(let j=0;j<pixels.length;j++){
   const i=pixels[j];
   const avg=(h[i-1]+h[i+1]+h[i-stride]+h[i+stride]+1)*.25;
   h[i]=Math.max(0,(avg*1.83-h[i]*.83)*Math.min(1,alpha[i]/160))
  }
 }
 const normals=new Float32Array(n*n*3);
 for(const i of pixels)h[i]=Math.sqrt(h[i])*1.06;
 for(const i of pixels){
   const x=(h[i-1]-h[i+1])*.5, y=(h[i-stride]-h[i+stride])*.5;
   const len=Math.sqrt(x*x+y*y+1);
   normals[i*3]=x/len;normals[i*3+1]=y/len;normals[i*3+2]=1/len;
 }
 return {normals,alpha,pixels};
}
function soft(v:number){return Math.max(0,Math.min(1,v))}
export function polishedStar(canvas:HTMLCanvasElement,night:boolean){
 const ctx=canvas.getContext('2d')!;
 const {normals:n,alpha,pixels}=surface??=cast(),frame=ctx.createImageData(size,size);
 const dst=frame.data;
 let prev=1000;
 return (rotation:number)=>{
  if(Math.abs(prev-rotation)<.47)return;
  prev=rotation;
  const turn=rotation*Math.PI/180,cos=Math.cos(turn),sin=Math.sin(turn),pitch=.14+sin*.38;
  const cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(let j=0;j<pixels.length;j++){
   const i=pixels[j],k=i*3;
   const nx=n[k]*cos-n[k+1]*sin,ny=n[k]*sin+n[k+1]*cos;
   const u=nx*cp+n[k+2]*sp,w=n[k+2]*cp-nx*sp;
   const x=2*u*w, y=2*ny*w, z=2*w*w-1;
   // Warm timber floor, dark window frames, tall softboxes and ceiling.
   const horizon=y+.09*x-.18*z;
   let l=26+11*z+12*x+soft((-horizon-.08)*10)*(148-60*y-53*x);
   l+=soft((horizon-.27)*6)*(211-115*y-22*z);
   l+=soft((.22-Math.abs(x+.62+.13*y))*18)*soft((z+.19)*8)*195;
   l+=soft((.072-Math.abs(y+.37+.15*x))*28)*170;
   l*=1-.81*soft((.074-Math.abs(x-.33-.16*y))*29)*soft((.6-y)*6);
   l+=soft((.087-Math.abs(x-.83+.16*y))*21)*233;
   l+=soft((.18-Math.abs(y-.86))*14)*82;
   l=(l*(.93+.07*w)+Math.pow(1-Math.abs(w),3)*129);
   const blue=soft((x-.67)*6)*soft((.29-Math.abs(y-.2))*4)*soft((.63-z)*4);
   dst[i*4]=l*1.01-blue*22;
   dst[i*4+1]=l*(night?.94:.994)+blue*16;
   dst[i*4+2]=l*(night?.88:(y>0?.93:1.01))+blue*98;
   dst[i*4+3]=alpha[i];
  }
  ctx.putImageData(frame,0,0)
 }
}