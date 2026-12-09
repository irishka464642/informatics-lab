/* Compact visual examples; illustrations are not inserted into pupils' slides. */
const visualSteps=[
{tools:["＋ Основне → Новий слайд","◉ Конструктор → Фон"],title:"Спочатку обери фон",tip:"Світлий фон і темний текст легко читати.",kind:"background"},
{tools:["T Вставлення → Текст","A+ Основне → Розмір","≡ Вирівнювання"],title:"Моє хобі — малювання",tip:"Назва більша за ім’я автора.",kind:"title"},
{tools:["T Текст","▧ Вставлення → Зображення","↘ Маркер розміру"],title:"Що я малюю?",tip:"Фото доповнює текст, а не закриває його.",kind:"photo"},
{tools:["▣ Основне → Дублювати","⌫ Видалити фото","□ Вставлення → Фігура → Рамка"],title:"Чому я люблю малювати?",tip:"Рамка привертає увагу до заголовка. Під ним — одна коротка думка.",kind:"frame"},
{tools:["＋ Новий слайд","★ Фігура або ▧ Фото"],title:"Моя мрія",tip:"Зірка виділяє досягнення, стрілка показує шлях до мети.",kind:"goal"},
{tools:["⠿ Перетягни ескіз","⌫ Видали зайвий слайд"],title:"Логічний порядок",tip:"Титульний перший, подяка остання.",kind:"order"},
{tools:["▤ Подання читання","▶ Показ","↓ Зберегти PDF і JSON"],title:"Підготуйся до виступу",tip:"Не читай слайди дослівно. Розповідай своїми словами.",kind:"show"}
];
function visualSVG(kind){
const head='<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Приклад оформлення"><rect width="320" height="180" rx="5" fill="#fffdf8"/>';
const tail='</svg>';const text=(x,y,t,n=14,weight=400)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+n+'" font-weight="'+weight+'" text-anchor="middle" fill="#263447">'+t+'</text>';
let body="";
if(kind==="background"){body='<rect x="16" y="16" width="132" height="148" rx="4" fill="#fff"/><rect x="172" y="16" width="132" height="148" rx="4" fill="#dcecfb"/>'+text(82,90,"Білий фон",14)+text(238,90,"Новий фон",14)+'<path d="M148 90h24" stroke="#b7472a" stroke-width="3"/>'}
if(kind==="title"){body='<rect width="320" height="180" rx="5" fill="#eaf2fa"/>'+text(160,75,"Моє хобі — малювання",21,700)+text(160,111,"Ім’я автора",13)}
if(kind==="photo"){body=text(160,33,"Що я малюю?",22,700)+text(84,83,"Люблю малювати",13)+text(84,100,"природу.",13)+'<rect x="160" y="52" width="142" height="103" rx="4" fill="#dcecfb"/><circle cx="271" cy="75" r="12" fill="#f5bc58"/><path d="M160 138l47-51 29 34 26-25 40 42v17H160" fill="#73aa8c"/><rect x="297" y="150" width="9" height="9" fill="#fff" stroke="#1876c4" stroke-width="2"/>'}
if(kind==="frame"){body='<rect x="12" y="19" width="296" height="47" rx="4" fill="none" stroke="#b7472a" stroke-width="3"/>'+text(160,49,"Чому я люблю малювати?",19,700)+text(160,105,"Малювання допомагає мені",15)+text(160,127,"відпочити та фантазувати.",15)}
if(kind==="goal"){body=text(160,34,"Моя мрія",23,700)+'<path d="M73 64l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z" fill="#e8af39"/>'+text(190,87,"Створити власну",16)+text(190,109,"виставку малюнків",16)}
if(kind==="order"){body=[["1","Назва"],["2","Хобі"],["3","Причина"],["4","Мрія"],["5","Подяка"]].map((a,i)=>'<rect x="'+(8+i*62)+'" y="57" width="56" height="53" rx="4" fill="'+(i===0||i===4?"#f4d4c9":"#e4eef9")+'" stroke="#b8c2cc"/>'+text(36+i*62,78,a[0],15,700)+text(36+i*62,96,a[1],10)).join("")}
if(kind==="show"){body='<rect x="48" y="15" width="224" height="128" rx="4" fill="#eaf2fa" stroke="#75869b"/>'+text(160,72,"Дякую за увагу!",22,700)+'<path d="M152 143h16v14h35v5h-86v-5h35z" fill="#75869b"/>'}
return head+body+tail;
}
function renderVisualGuide(index){const t=visualSteps[index],host=document.getElementById("taskVisual");if(!t||!host)return;if(host.dataset.step===String(index))return;host.dataset.step=String(index);host.replaceChildren();const details=document.createElement("details");details.className="visual-details";const summary=document.createElement("summary");summary.textContent="▧ Приклад слайда та підказки";details.append(summary);const content=document.createElement("div");content.className="visual-content";const preview=document.createElement("div");preview.className="visual-preview";preview.innerHTML=visualSVG(t.kind);const info=document.createElement("div");info.className="visual-info";const tip=document.createElement("p");tip.textContent=t.tip;info.append(tip);for(const label of t.tools){const chip=document.createElement("span");chip.className="tool-hint";chip.textContent=label;info.append(chip)}content.append(preview,info);details.append(content);host.append(details);}
