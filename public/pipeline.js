// One frame in flight at a time. Slow inference never queues old inputs.
export function pipeline(video,sensor){
 let worker,local,cancel,timeout,started=false,closed=false
 if(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
  try{worker=new Worker('./vision-worker.js?v=9')}catch{}
 }
 function stop(){
  worker?.terminate()
  worker=null
  cancel?.()
 }
 function send(bitmap,args){
  return new Promise((resolve,reject)=>{
   timeout=setTimeout(()=>reject(Error('Camera worker timeout')),started?8000:90000)
   cancel=()=>reject(Error('Camera stopped'))
   worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.frame)
   worker.onerror=e=>{e.preventDefault();reject(Error(e.message))}
   try{worker.postMessage({bitmap,args},[bitmap])}catch(e){bitmap.close();reject(e)}
  }).finally(()=>{clearTimeout(timeout);cancel=null})
 }
 return {
  get offThread(){return !!worker},
  close(){closed=true;stop()},
  async next(...args){
   if(worker){
    try{
     const bitmap=await createImageBitmap(video)
     if(closed){bitmap.close();return}
     const frame=await send(bitmap,args)
     started=true
     frame.now=performance.now()
     if(document.body.dataset.tracking!=='worker')document.body.dataset.tracking='worker'
     return frame
    }catch(e){
     if(closed)return
     console.warn('Camera fallback:',e.message)
     stop()
    }
   }
   if(!local){
    local=await sensor(video)
    if(closed)return
    document.body.dataset.tracking='local'
   }
   return local(...args)
  }
 }
}
