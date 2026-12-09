// Paste into a private Google Apps Script project. Do not publish Drive folder IDs in GitHub.
const CLASSES = ["5-А","5-Б","5-В"];
function setupFolders() {
  const id = "PASTE_FOLDER_ID_HERE";
  const root = DriveApp.getFolderById(id);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    CLASSES.forEach(k => classFolder_(root,k));
    PropertiesService.getScriptProperties().setProperty("SLIDELAB_FOLDER",id);
  } finally { lock.releaseLock(); }
}
function classFolder_(root,k) {
  const it=root.getFoldersByName(k);
  return it.hasNext()?it.next():root.createFolder(k);
}
function reply_(x) {
  return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const token=String(e?.parameter?.receipt||"");
  if(!/^[a-f0-9]{32}$/.test(token))return reply_({ready:true,lesson:15});
  // Only an unguessable receipt is returned; never expose names, files or folder contents.
  return reply_({ok:CacheService.getScriptCache().get("receipt:"+token)==="ok"});
}
function doPost(e) {
  let lock=null;
  try {
    const raw=e?.postData?.contents||"";
    if(!raw||raw.length>18000000)throw Error("size");
    const x=JSON.parse(raw);
    if(x.lesson!==15||!CLASSES.includes(x.klass)||!/^[a-f0-9]{32}$/.test(x.receipt))throw Error("request");
    const name=String(x.name||"").trim().replace(/\s+/g," ");
    if(name.length<2||name.length>100||/[\x00-\x1f\x7f]/.test(name))throw Error("name");
    if(typeof x.pdf!=="string"||typeof x.project!=="string"||x.pdf.length>10000000||x.project.length>7500000)throw Error("size");
    const project=JSON.parse(x.project);
    if(project.version!==1||project.className!==x.klass||project.name!==name||!Array.isArray(project.slides)||project.slides.length<1||project.slides.length>30)throw Error("project");
    const pdf=Utilities.base64Decode(x.pdf);
    if(pdf.length<5||pdf.slice(0,5).map(b=>String.fromCharCode(b&255)).join("")!=="%PDF-")throw Error("pdf");
    const id=PropertiesService.getScriptProperties().getProperty("SLIDELAB_FOLDER");
    if(!id)throw Error("setup");
    lock=LockService.getScriptLock();lock.waitLock(30000);
    const cache=CacheService.getScriptCache();
    if(cache.get("receipt:"+x.receipt)==="ok")return reply_({ok:true});
    const folder=classFolder_(DriveApp.getFolderById(id),x.klass);
    const stamp=Utilities.formatDate(new Date(),"Europe/Kyiv","yyyyMMdd_HHmmss");
    const base=x.klass+"_"+name.replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"_")+"_Моє_хобі_"+stamp+"_"+x.receipt.slice(0,8);
    let first=null;
    try {
      first=folder.createFile(Utilities.newBlob(pdf,"application/pdf",base+".pdf"));
      folder.createFile(Utilities.newBlob(x.project,"application/json",base+".json"));
    } catch(err) { if(first)try{first.setTrashed(true)}catch(_){} throw err; }
    cache.put("receipt:"+x.receipt,"ok",21600);
    return reply_({ok:true});
  } catch(err) { console.error(String(err)); const reason=String(err.message||""); return reply_({ok:false,error:["size","request","name","project","pdf","setup"].includes(reason)?reason:"drive"}); }
  finally { if(lock&&lock.hasLock())lock.releaseLock(); }
}
