/* Local PDF writer: one 16:9 JPEG-backed page per slide, no network dependencies. */
async function slideJPEG(s){
 const W=1280,H=720,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.fillStyle=s.bg;g.fillRect(0,0,W,H);
 for(const o of s.objects){
 const x=o.x*W/100,y=o.y*H/100,w=o.w*W/100,h=o.h*H/100;if(w<=0||h<=0)continue;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(o.type==="text"){
 const size=(o.size||5)*W/100;g.font=(o.bold?"bold ":"")+size+"px Arial, sans-serif";g.fillStyle=o.color||"#222";g.textBaseline="middle";g.textAlign=o.align||"center";const lines=[];
 for(const paragraph of o.text.split("\n")){let line="";for(const token of paragraph.split(/(\s+)/)){if(g.measureText(line+token).width<=w){line+=token;continue}if(line.trim())lines.push(line.trimEnd());line="";for(const ch of token.trimStart()){if(line&&g.measureText(line+ch).width>w){lines.push(line);line=""}line+=ch}}lines.push(line)}
 const lh=size*1.15,top=y+(h-lines.length*lh)/2+lh/2,tx=g.textAlign==="left"?x:g.textAlign==="right"?x+w:x+w/2;lines.forEach((line,i)=>g.fillText(line,tx,top+i*lh));
 }else if(o.type==="image"){const im=new Image();im.src=o.src;await im.decode();const f=Math.min(w/im.width,h/im.height),iw=im.width*f,ih=im.height*f;g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
 else {const svg=svgShape(o);svg.setAttribute("width",String(Math.max(1,Math.round(w))));svg.setAttribute("height",String(Math.max(1,Math.round(h))));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml;charset=utf-8"}));try{const im=new Image();im.src=url;await im.decode();g.drawImage(im,x,y,w,h)}finally{URL.revokeObjectURL(url)}}
 g.restore();
 }
 const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Не вдалося створити зображення")),"image/jpeg",.92));return new Uint8Array(await blob.arrayBuffer());
}
async function makePresentationPDF(slides){
 const enc=new TextEncoder(),parts=[],offsets=[0];let pos=0;const push=v=>{const b=typeof v==="string"?enc.encode(v):v;parts.push(b);pos+=b.length};const object=(n,body)=>{offsets[n]=pos;push(n+" 0 obj\n");for(const b of body)push(b);push("\nendobj\n")};
 push("%PDF-1.4\n");push(new Uint8Array([37,226,227,207,211,10]));
 object(1,["<< /Type /Catalog /Pages 2 0 R >>"]);object(2,["<< /Type /Pages /Count "+slides.length+" /Kids ["+slides.map((s,i)=>(3+i*3)+" 0 R").join(" ")+"] >>"]);
 for(let i=0;i<slides.length;i++){const page=3+i*3,img=page+1,stream=page+2,jpg=await slideJPEG(slides[i]);object(page,["<< /Type /Page /Parent 2 0 R /MediaBox [0 0 960 540] /Resources << /XObject << /Im0 "+img+" 0 R >> >> /Contents "+stream+" 0 R >>"]);object(img,["<< /Type /XObject /Subtype /Image /Width 1280 /Height 720 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>\nstream\n",jpg,"\nendstream"]);const commands="q\n960 0 0 540 0 0 cm\n/Im0 Do\nQ\n";object(stream,["<< /Length "+enc.encode(commands).length+" >>\nstream\n",commands,"endstream"])}
 const xref=pos;push("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");for(let n=1;n<offsets.length;n++)push(String(offsets[n]).padStart(10,"0")+" 00000 n \n");push("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");return new Blob(parts,{type:"application/pdf"});
}
