// Each execution runs in an isolated worker; no offline cache or storage.
self.onmessage=async ({data})=>{
 try {
  self.importScripts("https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js","https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js");
  let output="",used=false;
  Sk.configure({output:s=>{output+=s;if(output.length>10000)throw new Error("Забагато виведення");},read:x=>{if(!Sk.builtinFiles||!Sk.builtinFiles.files[x])throw new Error("Модуль недоступний: "+x);return Sk.builtinFiles.files[x]},inputfun:()=>{if(used)throw new Error("У цьому завданні передбачено одне вхідне число.");used=true;return data.input;},inputfunTakesPrompt:true,__future__:Sk.python3,execLimit:4000});
  await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody("<stdin>",false,data.code,true));
  self.postMessage({output,used});
 }catch(e){self.postMessage({error:String(e)});}
};
