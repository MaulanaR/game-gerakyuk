// Classic worker because the vision runtime uses importScripts for WASM.
let read
self.onmessage=async({data:{bitmap,args}})=>{
 try{
  if(!read){
   const {sensor}=await import('./sensor.js?v=9')
   read=await sensor(null)
  }
  const frame=read(...args,bitmap)
  self.postMessage({frame})
 }catch(e){
  self.postMessage({error:e.message||String(e)})
 }finally{bitmap.close()}
}
