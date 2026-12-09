// After deploying Code.gs, paste the /exec URL here.
const DRIVE_ENDPOINT="https://script.google.com/macros/s/AKfycbwCqb5PYS-v-25S9qAL6ZXSGrYLUkHKiTNQB1XFTWdotgP1okZGB9ZzzlJFc822TpXq/exec";
function canonicalClass(value){const v=String(value||"").normalize("NFKC").toUpperCase().replace(/[\s\u200b\uFEFF]/g,"").replace(/[‐‑‒–—−_-]/g,"").replace(/КЛАС$/,"");return ({"5А":"5-А","5A":"5-А","5Б":"5-Б","5B":"5-В","5В":"5-В","5V":"5-В"})[v]||""}
async function sendToTeacher(){
 if(!p||!p.slides.length)return toast("Спочатку створи презентацію");
 if(!DRIVE_ENDPOINT)return toast("Надсилання ще не підключено. Збережи PDF на телефон.");
 if(!confirm("Надіслати вчителю PDF, редагований проєкт, ПІБ та клас?"))return;
 if(inlineEdit)inlineEdit.blur();
 const b=$("sendTeacher"),status=$("sendStatus");b.disabled=true;status.textContent="Готую файли…";
 try{
 const project=clone(p);project.name=project.name.trim().replace(/\s+/g," ");project.current=current;project.task=task;const normalized=$("sendClass").value||canonicalClass(project.className);if(!normalized)throw Error("Обери правильний клас у полі над кнопкою надсилання.");project.className=normalized;
 const pdf=await makePresentationPDF(project.slides);
 if(pdf.size>7500000)throw Error("PDF завеликий. Зменш кількість фотографій.");
 const encoded=await new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(String(f.result).split(",")[1]);f.onerror=reject;f.readAsDataURL(pdf)});
 const json=JSON.stringify(project);if(json.length>7500000)throw Error("Проєкт завеликий. Зменш кількість фотографій.");
 const receipt=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join("");
 const body=JSON.stringify({lesson:15,klass:project.className,name:project.name,pdf:encoded,project:json,receipt});
 status.textContent="Надсилаю на Google Диск…";
 const response=await fetch(DRIVE_ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body});
 const result=await response.json();
 if(result.ok!==true){const reasons={name:"Перевір ПІБ",setup:"Запусти setupFolders у Apps Script",request:"Невідповідність формату запиту",size:"Файли завеликі",project:"Невідповідність даних проєкту",pdf:"Некоректний PDF",drive:"Помилка запису на Диск — перевір журнал виконання Apps Script",upload_failed:"Сервер відхилив запис. Перевір журнал виконання Apps Script"};throw Error((reasons[result.error]||"Неочікувана відповідь сервера")+" [v12; "+String(result.error||result.status||"no-error-code").slice(0,80)+"]")}
 status.textContent="✓ Роботу отримано!";p.events.teacherSent=true;persist();renderGuide();
 }catch(e){status.textContent="Не вдалося підтвердити надсилання. Збережи PDF на телефон. "+(e.message||"");}
 finally{b.disabled=false}
}
$("sendTeacher").onclick=sendToTeacher; $("save").addEventListener("click",()=>{if(p)$("sendClass").value=canonicalClass(p.className)});
