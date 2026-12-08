// Informatics Lab — приймач графічних робіт. Окремий проєкт Apps Script.
// Перед розгортанням запустіть setupWorkReceiver під акаунтом учителя.
const WORK_MAIL='work.inform@chern12.ukr.education';
const ALLOWED={'11:27':'image/jpeg','11:28':'image/gif'};
function setupWorkReceiver(){
 const p=PropertiesService.getScriptProperties();
 if(p.getProperty('WORK_FOLDER')&&p.getProperty('WORK_SHEET')){Logger.log('Вже налаштовано');return;}
 const folder=DriveApp.createFolder('Informatics Lab — учнівські роботи');
 const ss=SpreadsheetApp.create('Informatics Lab — журнал робіт');
 DriveApp.getFileById(ss.getId()).moveTo(folder);
 ss.getSheets()[0].appendRow(['Дата','Клас','Прізвище','Ім’я','Урок','Файл','ID надсилання','Статус пошти']);
 p.setProperties({WORK_FOLDER:folder.getId(),WORK_SHEET:ss.getId()});
 Logger.log(ss.getUrl());
}
function doGet(){return ContentService.createTextOutput('Informatics Lab work receiver online');}
function doPost(e){
 let lock,locked=false,recordId='';
 try{
  const raw=e&&e.postData&&e.postData.contents;
  if(!raw||raw.length>4200000)throw Error('invalid size');
  const a=JSON.parse(raw);
  const clean=v=>String(v||'').trim().replace(/\s+/g,' ').slice(0,60);
  const surname=clean(a.surname),firstname=clean(a.firstname),klass=String(a.klass),lesson=String(a.lesson),mime=ALLOWED['11:'+lesson];
  if(!['11-А','11-Б'].includes(klass)||!mime||a.mime!==mime||!/^\p{L}[\p{L}’' -]{0,59}$/u.test(surname)||!/^\p{L}[\p{L}’' -]{0,59}$/u.test(firstname)||!/^[a-zA-Z0-9-]{16,80}$/.test(a.id||''))throw Error('invalid data');
  recordId=a.id;
  const bytes=Utilities.base64Decode(String(a.base64||''));
  if(bytes.length<10||bytes.length>3000000)throw Error('invalid file size');
  const b=i=>bytes[i]&255;
  if(mime==='image/jpeg'&&(b(0)!==255||b(1)!==216||b(bytes.length-2)!==255||b(bytes.length-1)!==217))throw Error('invalid JPEG');
  if(mime==='image/gif'&&String.fromCharCode(...bytes.slice(0,6))!=='GIF89a'&&String.fromCharCode(...bytes.slice(0,6))!=='GIF87a')throw Error('invalid GIF');
  const p=PropertiesService.getScriptProperties();
  lock=LockService.getScriptLock();lock.waitLock(15000);locked=true;
  const sheet=SpreadsheetApp.openById(p.getProperty('WORK_SHEET')).getSheets()[0];
  const rows=sheet.getLastRow();
  if(rows>1){const old=sheet.getRange(2,7,rows-1,1).createTextFinder(recordId).matchEntireCell(true).findNext();if(old)return answer(true,'already_saved',recordId);}
  // Обмеження публічного приймача: не більше 100 нових робіт на годину.
  const hour=Utilities.formatDate(new Date(),'UTC','yyyyMMddHH'),key='WORK_RATE';
  let rate=JSON.parse(p.getProperty(key)||'{}');if(rate.hour!==hour)rate={hour,count:0};if(rate.count>=100)throw Error('rate limit');rate.count++;p.setProperty(key,JSON.stringify(rate));
  const name=[klass,surname,firstname,'lesson'+lesson,recordId.slice(0,8)].join('_')+(mime==='image/jpeg'?'.jpg':'.gif');
  const blob=Utilities.newBlob(bytes,mime,name);
  const f=DriveApp.getFolderById(p.getProperty('WORK_FOLDER')).createFile(blob);
  sheet.appendRow([new Date(),klass,surname,firstname,lesson,f.getUrl(),recordId,'Збережено']);
  const row=sheet.getLastRow();
  try{if(MailApp.getRemainingDailyQuota()<1)throw Error('quota');MailApp.sendEmail({to:WORK_MAIL,subject:'Informatics Lab · урок '+lesson+' · '+klass+' · '+surname+' '+firstname,body:'Робота учня/учениці.\n'+String(a.notes||'').slice(0,4000),attachments:[blob]});sheet.getRange(row,8).setValue('Надіслано');return answer(true,'emailed',recordId);}
  catch(mailErr){sheet.getRange(row,8).setValue('Збережено; пошта не надіслана');return answer(true,'saved_only',recordId);}
 }catch(err){console.error(err);return answer(false,'rejected',recordId);}
 finally{if(locked)lock.releaseLock();}
}
function answer(ok,status,id){return ContentService.createTextOutput(JSON.stringify({ok,status,id})).setMimeType(ContentService.MimeType.JSON);}
