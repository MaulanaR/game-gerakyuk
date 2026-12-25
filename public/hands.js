let promise
export function loadHands(){
 if(!promise)promise=create().catch(e=>{promise=null;throw e})
 return promise
}
async function create(){
 const {HandLandmarker,FilesetResolver}=await import('./vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks('./wasm')
 return HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./hand.task'},numHands:2,runningMode:'VIDEO',minHandDetectionConfidence:.43})
}
export function swing(hand,face){
 const h=hand[9]
 return h.y<face.y+face.h*.35 && hand[0].y>h.y
}
