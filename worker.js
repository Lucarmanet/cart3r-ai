let generator=null, loaded=null;
self.onmessage=async({data})=>{const {id,action,model,messages,temp,tokens}=data;try{
 if(!generator||loaded!==model){if(generator){await generator.dispose();generator=null;loaded=null;}const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');env.allowLocalModels=false;env.useBrowserCache=true;if(env.backends.onnx.wasm)env.backends.onnx.wasm.numThreads=1;generator=await pipeline('text-generation',model,{device:'wasm',dtype:'q4',progress_callback:p=>{if(p.status==='progress')self.postMessage({id,kind:'progress',text:`${p.file||'Modèle'} : ${Math.round(p.progress||0)} %`});}});loaded=model;}
 if(action==='load'){self.postMessage({id,kind:'done',text:'Modèle chargé.'});return;}
 const opts={max_new_tokens:tokens,do_sample:temp>0,return_full_text:false};if(temp>0)opts.temperature=temp;
 const result=await generator(messages,opts);let answer=result?.[0]?.generated_text;if(Array.isArray(answer))answer=answer.filter(x=>x.role==='assistant').at(-1)?.content;if(typeof answer!=='string'||!answer.trim())throw Error('Réponse vide ou format non reconnu.');self.postMessage({id,kind:'done',text:answer});
 }catch(e){self.postMessage({id,kind:'error',text:e?.message||String(e)});}};
