// Окремий приймач уроку 14. Створіть окремий проєкт Apps Script.
const VERSION = 'lesson14-v2';
const HEAD = ['Оновлено','Клас','Прізвище','Ім’я','Виконано / 12','XP / 1200','Практична / 12','Правильні відповіді','Тест / 12','Помилки','Статус','ID спроби','Ревізія'];
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw Error('Запустіть setup з редактора, прив’язаного до нової таблиці.');
  ['9-А','9-Б'].forEach(k => sheet_(ss,k));
  PropertiesService.getScriptProperties().setProperty('LESSON14_SHEET',ss.getId());
}
function sheet_(ss,k) {
  let sh=ss.getSheetByName(k);
  if (!sh) sh=ss.insertSheet(k);
  if (!sh.getLastRow()) {
    sh.getRange(1,1,1,HEAD.length).setValues([HEAD]).setBackground('#243b68').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
    sh.setFrozenRows(1); sh.setRowHeight(1,42);
    sh.setColumnWidths(1,HEAD.length,125); sh.setColumnWidth(1,170);sh.setColumnWidth(3,165);sh.setColumnWidth(4,145);
    sh.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
   } else {const h=sh.getRange(1,1,1,HEAD.length).getValues()[0];if(h[7]==='Правильні / 6'){sh.getRange(1,8).setValue(HEAD[7]);h[7]=HEAD[7]}if(h.join('|')!==HEAD.join('|'))throw Error('Невідповідні заголовки');}
  if(sh.getRange(1,14).getValue()==='')sh.getRange(1,14,1,2).setValues([['Варіант тесту','Усього запитань']]).setBackground('#243b68').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
  return sh;
}
function json_(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return json_({ok:true,version:VERSION,configured:!!PropertiesService.getScriptProperties().getProperty('LESSON14_SHEET')});}
function int_(n,min,max){if(!Number.isInteger(n)||n<min||n>max)throw Error('invalid_number');return n;}
function name_(x){if(typeof x!=='string'||!/^\p{L}[\p{L}\p{M}’' -]{0,59}$/u.test(x.trim()))throw Error('invalid_name');return x.trim();}
function grade_(p){
  if(String(p.lessonId)!=='14'||!['9-А','9-Б'].includes(p.klass)||!/^[-a-zA-Z0-9_]{8,100}$/.test(p.sessionId||''))throw Error('invalid_identity');
  const surname=name_(p.surname),first=name_(p.firstname),rev=int_(p.revision,1,1000000);
  if(p.status!=='У процесі'&&p.status!=='Завершено')throw Error('invalid_status');
  let progress,xp,errors,correct=null,testGrade=null,variant='',testMax=6;
  if(Array.isArray(p.missions)){
    if(p.missions.length!==12)throw Error('invalid_missions');
    progress=0;xp=0;errors=0;
    p.missions.forEach(m=>{if(typeof m.done!=='boolean')throw Error('invalid_mission');const e=int_(m.errors,0,100000);errors+=e;if(m.done){progress++;xp+=Math.max(0,100-10*e);}});
  }else{
    progress=int_(p.progress,0,12);xp=int_(p.prXP,0,progress*100);errors=int_(p.totalMisses,0,1200000);
    if(xp%10!==0||xp<Math.max(0,progress*100-10*errors))throw Error('invalid_xp');
  }
  if(p.testDone===true&&Array.isArray(p.testAnswers)){
    const keys=p.quizVersion===3?[[[2],[0,2],[1],[1],[2],[0],[0],[1],[0,3]],[[1],[1,3],[2],[2],[0],[1],[1,2],[1],[1]],[[2],[0,2],[1],[2],[0],[1],[0],[1],[0,3]],[[1],[1,3],[2],[1],[2],[0],[1,2],[1],[1]]][int_(p.quizVariant,0,3)]:p.quizVersion===2?[[0],[1,2],[1],[1],[0,3],[1]]:p.quizVersion===1?[[2],[0,2],[1],[3],[1],[2]]:null;
    if(!keys||p.testAnswers.length!==keys.length)throw Error('invalid_quiz');
    correct=p.testAnswers.reduce((n,a,i)=>{if(!Array.isArray(a)||a.length>4||a.some(v=>!Number.isInteger(v)||v<0||v>3)||new Set(a).size!==a.length)throw Error('invalid_answer');return n+(a.slice().sort((x,y)=>x-y).join(',')===keys[i].join(',')?1:0);},0);
      testMax=keys.length;variant=p.quizVersion===3?p.quizVariant+1:'';testGrade=p.quizVersion===3?p.testAnswers.reduce((n,a,i)=>n+(a.slice().sort((x,y)=>x-y).join(',')===keys[i].join(',')?(i<6?1:2):0),0):correct*2;
  }else if(p.testCorrect!==null&&p.testCorrect!==undefined){correct=int_(p.testCorrect,0,6);testGrade=correct*2;}
  return {klass:p.klass,surname,first,rev,id:p.sessionId,progress,xp,errors,prGrade:Math.round(xp/100),correct,testGrade,variant,testMax,status:p.status};
}
function doPost(e){
  let lock;
  try{
    const raw=e&&e.postData&&e.postData.contents;if(!raw||raw.length>24000)throw Error('invalid_payload');
    const v=grade_(JSON.parse(raw));
    const id=PropertiesService.getScriptProperties().getProperty('LESSON14_SHEET');if(!id)throw Error('setup_required');
    lock=LockService.getScriptLock();lock.waitLock(20000);
    const sh=sheet_(SpreadsheetApp.openById(id),v.klass);
    const count=sh.getLastRow()-1;
    const hit=count>0?sh.getRange(2,12,count,1).createTextFinder(v.id).matchEntireCell(true).findNext():null;
    const row=hit?hit.getRow():sh.getLastRow()+1;
    if(hit&&Number(sh.getRange(row,13).getValue())>=v.rev)return json_({ok:true,duplicate:true,revision:v.rev});
    const old=hit?sh.getRange(row,1,1,15).getValues()[0]:null;
    if(old&&(old[2]!==v.surname||old[3]!==v.first||v.progress<Number(old[4])||v.xp<Number(old[5])||(old[10]==='Завершено'&&v.status!=='Завершено')))throw Error('invalid_update');
    const correct=v.correct===null&&old&&old[7]!==''?old[7]:v.correct;
    const testGrade=v.correct===null&&old&&old[8]!==''?old[8]:v.testGrade;const variant=v.correct===null&&old?old[13]:v.variant;const max=v.correct===null&&old?old[14]:v.correct===null?'':v.testMax;sh.getRange(row,1,1,15).setValues([[new Date(),v.klass,v.surname,v.first,v.progress,v.xp,v.prGrade,correct===null?'':correct,testGrade===null?'':testGrade,v.errors,v.status,v.id,v.rev,variant,max]]);
    SpreadsheetApp.flush();return json_({ok:true,revision:v.rev});
  }catch(err){console.error(String(err));return json_({ok:false,error:String(err.message||err)});}
  finally{if(lock&&lock.hasLock())lock.releaseLock();}
}
