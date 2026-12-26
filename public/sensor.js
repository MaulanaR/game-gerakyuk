import {torso} from './body.js'
import {loadHands} from './hands.js'
let engine,faces,hands
async function load(){
 const {PoseLandmarker,FaceDetector,FilesetResolver}=await import('./vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks('./wasm')
 const createFace=()=>FaceDetector.createFromOptions(files,{baseOptions:{modelAssetPath:'./face.tflite'},runningMode:'VIDEO',minDetectionConfidence:.42})
 const pose=await PoseLandmarker.createFromOptions(files,{
  baseOptions:{modelAssetPath:'./wasm/pose.task'},runningMode:'VIDEO',numPoses:2,
  minPoseDetectionConfidence:.35,minPosePresenceConfidence:.36,minTrackingConfidence:.42
 }).catch(()=>null)
 if(!pose&&typeof document==='undefined')throw Error('Worker pose unavailable')
 if(!pose)faces=await createFace()
 return {pose,createFace}
}
export const openStream=()=>navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:20,max:24}}})
export async function sensor(video){
 const {pose,createFace}=await (engine??=load().catch(e=>{engine=null;throw e}))
 const canvas=video?document.createElement('canvas'):new OffscreenCanvas(1,1),ctx=canvas.getContext('2d',{alpha:false})
 let missed=0,checked=0,retries=0
 return function read(menu,count,withHands,source=video){
  const aspect=video?video.videoWidth/video.videoHeight:source.width/source.height
  const width=Math.round(Math.min(448,400*aspect))
  if(canvas.width!==width||canvas.height!==Math.round(width/aspect)){
   canvas.width=width;canvas.height=Math.round(width/aspect)
  }
  ctx.drawImage(source,0,0,canvas.width,canvas.height)
  const now=performance.now()
  // A static pair can repeatedly yield one detection. Change the sampling
  // alignment on occasional frames without running a second inference.
  const retry=count===2&&pose&&missed&&now-missed>450&&++retries%4===0
  const shift=retry?Math.round(width*.019)*(retries%8?1:-1):0
  if(shift)ctx.drawImage(canvas,shift,0)
  const bodies=(pose?.detectForVideo(canvas,now).landmarks||[]).map(k=>{
   if(shift)for(const joint of k)joint.x-=shift/width
   return torso(k,aspect)
  }).filter(Boolean)
  if(shift)ctx.drawImage(source,0,0,canvas.width,canvas.height)
  const found=[]
  for(const p of bodies){
   if(!found.some(a=>Math.abs(a.x-p.x)<.36*p.w&&Math.abs(a.y-p.y)<.3*p.h))found.push(p)
  }
  if(found.length<count){
   if(!missed)missed=now
   if(now-missed>350&&faces===undefined)faces=createFace().then(m=>faces=m).catch(()=>faces=false)
   if(faces?.detectForVideo){
    for(const {boundingBox:b} of faces.detectForVideo(canvas,now).detections){
     const x=1-(b.originX+b.width/2)/canvas.width,y=(b.originY+b.height/2)/canvas.height
     if(found.some(p=>Math.abs(x-p.x)<p.w*.85))continue
     found.push({x,y,w:b.width/canvas.width,h:b.height/canvas.height,kind:'face'})
     if(found.length===count)break
    }
   }
  }else missed=0
  let palms=[]
  // Close-up users may be outside the pose model's field of view.
  if((menu||withHands)&&(!found.length||found.some(p=>p.kind==='face')||found.every(p=>!p.left&&!p.right))){
   if(!hands&&now>checked){checked=now+5000;hands=loadHands().then(m=>hands=m).catch(()=>hands=null)}
   if(hands?.detectForVideo)palms=hands.detectForVideo(canvas,now).landmarks
  }
  return {found,palms,now}
 }
}
