const state = {
  clients: [
    {id:1,name:'ООО «ТехноСервис»',phone:'+7 (495) 123-45-67',email:'info@technoservice.ru',type:'Компания',date:'12.12.2025',comment:'Постоянный клиент'},
    {id:2,name:'Иван Петров',phone:'+7 (916) 234-56-78',email:'petrov@mail.ru',type:'Физическое лицо',date:'10.12.2025',comment:'Заинтересован в CRM'},
    {id:3,name:'АО «СтройГрупп»',phone:'+7 (495) 345-67-89',email:'sales@stroy.ru',type:'Компания',date:'08.12.2025',comment:'Пилотный проект'},
    {id:4,name:'Мария Иванова',phone:'+7 (903) 456-78-90',email:'ivanova@gmail.com',type:'Физическое лицо',date:'05.12.2025',comment:''},
    {id:5,name:'ООО «МедиаХолдинг»',phone:'+7 (495) 567-89-01',email:'office@media.ru',type:'Компания',date:'02.12.2025',comment:'Ведение цифрового учета'}
  ],
  deals: [
    {id:1,name:'Внедрение CRM',clientId:1,amount:450000,manager:'Анна Кузнецова',status:'Новый',date:'18.12.2025',deadline:'28.12.2025'},
    {id:2,name:'Техподдержка год',clientId:3,amount:320000,manager:'Игорь Смирнов',status:'В работе',date:'16.12.2025',deadline:'25.12.2025'},
    {id:3,name:'Модуль аналитики',clientId:5,amount:280000,manager:'Анна Кузнецова',status:'Переговоры',date:'14.12.2025',deadline:'30.12.2025'},
    {id:4,name:'Обслуживание сети',clientId:1,amount:185000,manager:'Елена Орлова',status:'Успешно завершена',date:'11.12.2025',deadline:'20.12.2025'},
    {id:5,name:'Миграция данных',clientId:2,amount:195000,manager:'Игорь Смирнов',status:'В работе',date:'09.12.2025',deadline:'27.12.2025'},
    {id:6,name:'Подключение филиалов',clientId:3,amount:410000,manager:'Елена Орлова',status:'Переговоры',date:'07.12.2025',deadline:'31.12.2025'},
    {id:7,name:'Веб-система',clientId:4,amount:120000,manager:'Анна Кузнецова',status:'Отменена',date:'02.12.2025',deadline:'15.12.2025'}
  ],
  tasks: [
    {id:1,title:'Позвонить клиенту ООО «ТехноСервис»',assignee:'Анна Кузнецова',due:'21.12.2025',priority:'high',done:false},
    {id:2,title:'Подготовить коммерческое предложение',assignee:'Игорь Смирнов',due:'22.12.2025',priority:'medium',done:false},
    {id:3,title:'Назначить демо для АО «СтройГрупп»',assignee:'Елена Орлова',due:'23.12.2025',priority:'medium',done:false},
    {id:4,title:'Отправить договор ООО «МедиаХолдинг»',assignee:'Анна Кузнецова',due:'20.12.2025',priority:'low',done:true}
  ],
  users:[
    {name:'Анна Кузнецова',email:'anna@crm.ru',role:'Администратор',active:true},
    {name:'Игорь Смирнов',email:'igor@crm.ru',role:'Менеджер',active:true},
    {name:'Елена Орлова',email:'elena@crm.ru',role:'Менеджер',active:true},
    {name:'Максим Волков',email:'max@crm.ru',role:'Наблюдатель',active:true}
  ]
};
try{
  const saved=JSON.parse(localStorage.getItem('crmState')||'null');
  if(saved){state.clients=saved.clients||state.clients;state.deals=saved.deals||state.deals;state.tasks=saved.tasks||state.tasks;state.users=saved.users||state.users}
}catch{}
state.deals.forEach((deal,index)=>{if(!deal.deadline)deal.deadline=['28.12.2025','25.12.2025','30.12.2025','20.12.2025','27.12.2025','31.12.2025','15.12.2025'][index]||'31.12.2025'});

let currentPage='dashboard';
let analyticsPeriod='month';
let analyticsMonth='12';
let dashboardPeriod='month';
const protectedAdminEmail='anna@crm.ru';
const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
let taskCalendarMonth='2025-12';
let activityLog=[];
try{activityLog=JSON.parse(localStorage.getItem('crmActivity')||'[]')}catch{activityLog=[]}
function currentEmployeeName(){
  const account=getCurrentAccount();
  return account?.name||sessionStorage.getItem('crmCurrentUser')||'Сотрудник';
}
function logActivity(action,details=''){
  const role=sessionStorage.getItem('crmCurrentRole')||'';
  if(role==='Наблюдатель')return;
  activityLog.unshift({
    id:Date.now(),
    employee:currentEmployeeName(),
    role,
    action,
    details,
    time:new Date().toLocaleString('ru-RU')
  });
  activityLog=activityLog.slice(0,200);
  localStorage.setItem('crmActivity',JSON.stringify(activityLog));
}
function saveState(){localStorage.setItem('crmState',JSON.stringify(state))}
function toast(message,type='success'){
  const stack=document.getElementById('toastStack');
  if(!stack)return;
  const item=document.createElement('div');
  item.className=`toast ${type}`;
  item.textContent=message;
  stack.appendChild(item);
  setTimeout(()=>{item.style.opacity='0';item.style.transform='translateY(8px)';setTimeout(()=>item.remove(),200)},2600);
}
function exportClientsCsv(){
  const rows=[['Имя','Телефон','Email','Тип','Дата'],...state.clients.map(c=>[c.name,c.phone,c.email,c.type,c.date])];
  const csv=rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='clients.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  toast('Список клиентов экспортирован','success');
}
const formatMoney=n=>new Intl.NumberFormat('kk-KZ',{maximumFractionDigits:0}).format(n)+' ₸';
function isObserver(){return sessionStorage.getItem('crmCurrentRole')==='Наблюдатель'}
const clientName=id=>state.clients.find(c=>c.id===Number(id))?.name||'Не указан';
const initials=name=>name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const statusClass=s=>({'Новый':'new','В работе':'progress','Переговоры':'negotiation','Успешно завершена':'won','Отменена':'canceled'}[s]||'new');

function render(){
  if(isObserver()&&['deals','tasks','analytics'].includes(currentPage))currentPage='dashboard';
  if(currentPage==='admin'&&sessionStorage.getItem('crmCurrentRole')!=='Администратор')currentPage='dashboard';
  saveState();
  const content=document.getElementById('content');
  const pages={dashboard:renderDashboard,clients:renderClients,deals:renderDeals,tasks:renderTasks,analytics:renderAnalytics,admin:renderAdmin,settings:renderSettings};
  content.innerHTML=(pages[currentPage]||renderDashboard)();
  bindDynamic();
  document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));
  document.getElementById('taskBadge').textContent=state.tasks.filter(t=>!t.done).length;
}

function pageHead(title,subtitle,buttonLabel,buttonAction){
  return `<div class="page-head"><div class="page-title"><h1>${title}</h1><p>${subtitle}</p></div>${buttonLabel?`<button class="primary-btn" id="${buttonAction}">+ ${buttonLabel}</button>`:''}</div>`;
}

function renderDashboard(){
  const active=state.deals.filter(d=>!['Успешно завершена','Отменена'].includes(d.status)).length;
  const total=state.deals.reduce((s,d)=>s+d.amount,0);
  const won=state.deals.filter(d=>d.status==='Успешно завершена').length;
  const currentAccount=getCurrentAccount();
  const firstName=(currentAccount.name||'Пользователь').trim().split(/\s+/)[0];
  return `${pageHead(`Добро пожаловать, ${firstName}`,'Обзор деятельности вашей CRM-системы')}
  <div class="stats-grid">
    ${statCard('Всего клиентов',state.clients.length,'♙','purple','+12% за месяц')}
    ${statCard('Активные сделки',active,'▰','green','+8% за месяц')}
    ${isObserver()?statCard('Сумма сделок','Доступно ограничено','₸','orange','') : statCard('Сумма сделок',formatMoney(total),'₸','orange','+18% за месяц')}
    ${statCard('Успешные сделки',won,'✓','blue','+5% за месяц')}
  </div>
  <div class="dashboard-grid">
    <div class="card"><div class="card-head"><h3>Динамика продаж</h3><select class="dashboard-period-select" id="dashboardPeriod" aria-label="Период динамики продаж"><option value="month" ${dashboardPeriod==='month'?'selected':''}>За месяц</option><option value="twoMonths" ${dashboardPeriod==='twoMonths'?'selected':''}>За 2 месяца</option><option value="quarter" ${dashboardPeriod==='quarter'?'selected':''}>За квартал</option><option value="sixMonths" ${dashboardPeriod==='sixMonths'?'selected':''}>За 6 месяцев</option><option value="year" ${dashboardPeriod==='year'?'selected':''}>За год</option></select></div><div class="chart">${salesChart(dashboardPeriod)}</div></div>
    <div class="card"><div class="card-head"><h3>Последние сделки</h3><button data-go="deals">Все сделки →</button></div><div class="deal-list">${state.deals.slice(0,5).map(dealRow).join('')}</div></div>
  </div>`;
}
function statCard(label,value,icon,theme,change){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon ${theme}">${icon}</span></div><div class="stat-value">${value}<span class="stat-change">${change}</span></div></div>`}
function salesChart(period='month'){
  const chartData={
    month:{labels:['1','5','10','15','20','25','30'],path:'M38 168 C85 160,105 125,145 137 S205 160,248 120 S310 75,345 102 S400 145,445 92 S520 60,610 48',title:'Продажи за месяц'},
    twoMonths:{labels:['Н-8','Н-7','Н-6','Н-5','Н-4','Н-3','Н-1'],path:'M38 178 C85 150,105 155,145 130 S205 138,248 105 S310 92,345 115 S400 78,445 82 S520 48,610 62',title:'Продажи за 2 месяца'},
    sixMonths:{labels:['Июл','Авг','Сен','Окт','Ноя','Дек','Дек'],path:'M38 168 C85 160,105 125,145 137 S205 160,248 120 S310 75,345 102 S400 145,445 92 S520 60,610 48',title:'Продажи за 6 месяцев'},
    quarter:{labels:['Окт','Окт','Ноя','Ноя','Дек','Дек','Янв'],path:'M38 185 C85 172,105 145,145 150 S205 112,248 118 S310 88,345 96 S400 62,445 78 S520 52,610 42',title:'Продажи за квартал'},
    year:{labels:['Янв','Мар','Май','Июл','Сен','Ноя','Дек'],path:'M38 188 C85 176,105 170,145 142 S205 148,248 126 S310 118,345 86 S400 104,445 72 S520 58,610 38',title:'Продажи за год'}
  };
  const data=chartData[period]||chartData.month;
  return `<svg viewBox="0 0 620 220" preserveAspectRatio="none">
  <g stroke="#edf0f5" stroke-width="1"><line x1="38" y1="20" x2="610" y2="20"/><line x1="38" y1="65" x2="610" y2="65"/><line x1="38" y1="110" x2="610" y2="110"/><line x1="38" y1="155" x2="610" y2="155"/><line x1="38" y1="200" x2="610" y2="200"/></g>
  <g fill="#9aa0ad" font-size="9">${isObserver()?'<text x="20" y="203">Данные скрыты</text>':'<text x="0" y="23">600 тыс.</text><text x="5" y="68">450 тыс.</text><text x="5" y="113">300 тыс.</text><text x="5" y="158">150 тыс.</text><text x="20" y="203">0</text>'}</g>
  <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7771ed" stop-opacity=".22"/><stop offset="1" stop-color="#7771ed" stop-opacity="0"/></linearGradient></defs>
  <path d="${data.path} L610 200 L38 200 Z" fill="url(#fill)"/>
  <path d="${data.path}" fill="none" stroke="#625bd9" stroke-width="3"/>
  <g fill="#625bd9"><circle cx="38" cy="168" r="4"/><circle cx="145" cy="137" r="4"/><circle cx="248" cy="120" r="4"/><circle cx="345" cy="102" r="4"/><circle cx="445" cy="92" r="4"/><circle cx="610" cy="48" r="4"/></g>
  <g fill="#9aa0ad" font-size="9" text-anchor="middle">${data.labels.map((label,i)=>`<text x="${38+i*95.33}" y="218">${label}</text>`).join('')}</g></svg>`;
}
function dealRow(d){
  return `<div class="deal-row"><div class="mini-avatar">${initials(clientName(d.clientId))}</div><div class="deal-info"><strong>${d.name}</strong><small>${clientName(d.clientId)}</small></div>${isObserver()?'':`<span class="deal-amount">${formatMoney(d.amount)}</span>`}</div>`;
}

function renderClients(){
  return `${pageHead('Клиенты','Управление базой клиентов',isObserver()?null:'Новый клиент','openClientModal')}
  <div class="toolbar"><input id="clientSearch" placeholder="Поиск по имени или телефону"><select id="clientTypeFilter"><option value="">Все типы</option><option>Компания</option><option>Физическое лицо</option></select><button class="secondary-btn" id="exportClients" style="margin-left:auto">⇩ Экспорт CSV</button></div>
  <div class="table-card"><table><thead><tr><th>Клиент</th><th>Телефон</th><th>Email</th><th>Тип</th><th>Дата добавления</th><th></th></tr></thead><tbody>${state.clients.map(c=>`<tr><td><div class="client-cell"><div class="mini-avatar">${initials(c.name)}</div><button class="client-name-button" data-client-id="${c.id}"><strong>${c.name}</strong></button></div></td><td>${c.phone}</td><td>${c.email}</td><td>${c.type}</td><td>${c.date}</td><td><div class="row-actions"><button title="Редактировать" data-edit-client="${c.id}">✎</button><button title="Удалить" data-delete-client="${c.id}">⌫</button></div></td></tr>`).join('')}</tbody></table></div>`;
}

function renderDeals(){
  return `${pageHead('Сделки','Все сделки и этапы продаж',isObserver()?null:'Новая сделка','openDealModal')}
  <div class="kanban">${['Новый','В работе','Переговоры','Успешно завершена','Отменена'].map(status=>{
    const deals=state.deals.filter(d=>d.status===status);
    return `<div class="kanban-column" data-status="${status}"><div class="kanban-head"><span>${status}</span><span class="kanban-count">${deals.length}</span></div>${deals.map(d=>`<button type="button" class="kanban-card" draggable="${isObserver()?'false':'true'}" data-deal-id="${d.id}" data-deal-detail="${d.id}" title="Открыть карточку сделки"><strong>${d.name}</strong><small>${clientName(d.clientId)}</small><div class="deal-meta"><span>Дедлайн: ${d.deadline||'—'}</span></div><div class="deal-bottom">${isObserver()?'':`<span class="amount">${formatMoney(d.amount)}</span>`}<div class="mini-avatar" style="width:28px;height:28px;border-radius:50%">${initials(d.manager)}</div></div></button>`).join('')}</div>`;
  }).join('')}</div>`;
}

function renderTasks(){
  const open=state.tasks.filter(t=>!t.done).length;
  const [year,month]=taskCalendarMonth.split('-').map(Number);
  const first=new Date(year,month-1,1);
  const firstWeekDay=(first.getDay()+6)%7;
  const daysInMonth=new Date(year,month,0).getDate();
  const calendarDays=[];
  for(let i=0;i<42;i++){
    const day=i-firstWeekDay+1;
    const inMonth=day>=1&&day<=daysInMonth;
    const dateKey=inMonth?`${String(day).padStart(2,'0')}.${String(month).padStart(2,'0')}.${year}`:'';
    const dayTasks=inMonth?state.tasks.filter(t=>t.due===dateKey):[];
    calendarDays.push(`<div class="calendar-day ${inMonth?'':'outside'}">${inMonth?`<strong>${day}</strong>${dayTasks.map(t=>`<button type="button" class="calendar-task ${t.done?'done':''}" data-calendar-task="${t.id}" title="${t.title}">${t.title}</button>`).join('')}`:''}</div>`);
  }
  return `${pageHead('Задачи','Ваши задачи и напоминания','Новая задача','openTaskModal')}
  <div class="task-grid"><div><div class="toolbar"><input id="taskSearch" placeholder="Поиск задач"><select id="taskFilter"><option value="">Все задачи</option><option value="open">Активные</option><option value="done">Выполненные</option></select></div><div class="task-list">${state.tasks.map(t=>`<div class="task-item" data-task-id="${t.id}"><button class="task-check ${t.done?'done':''}" data-toggle-task="${t.id}">${t.done?'✓':''}</button><div class="task-info ${t.done?'done':''}"><strong>${t.title}</strong><div class="task-meta"><span class="priority priority-${t.priority}"></span>${t.assignee} · Срок: ${t.due}</div></div><button class="icon-button" data-delete-task="${t.id}">⌫</button></div>`).join('')}</div>
  <div class="task-calendar card"><div class="card-head"><button id="calendarPrev" class="calendar-nav">‹</button><h3>${monthNames[month-1]} ${year}</h3><button id="calendarNext" class="calendar-nav">›</button></div><div class="calendar-weekdays"><span>Пн</span><span>Вт</span><span>СР</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span></div><div class="calendar-grid">${calendarDays.join('')}</div></div></div>
  <div class="card"><div class="card-head"><h3>Сводка</h3></div><div style="padding:18px"><div style="font-size:26px;font-weight:800">${open}</div><div style="color:var(--muted);font-size:12px;margin-top:4px">активных задач</div><div style="height:8px;background:#edf0f5;border-radius:8px;margin-top:18px"><div style="height:100%;width:${state.tasks.length?state.tasks.filter(t=>t.done).length/state.tasks.length*100:0}%;background:var(--primary);border-radius:8px"></div></div></div></div></div>`;
}

function renderAnalytics(){
  const periodInfo={
    month:{conversion:'24.8%',check:'286 тыс ₸',cycle:'18 дней',leads:'48',factor:1},
    twoMonths:{conversion:'23.4%',check:'271 тыс ₸',cycle:'19 дней',leads:'91',factor:.92},
    quarter:{conversion:'22.1%',check:'264 тыс ₸',cycle:'21 день',leads:'136',factor:.85},
    year:{conversion:'21.6%',check:'258 тыс ₸',cycle:'22 дня',leads:'520',factor:.78}
  };
  const info=periodInfo[analyticsPeriod]||periodInfo.month;
  const monthOffset=(Number(analyticsMonth)-12)*.015;
  info.factor=Math.max(.55,info.factor+monthOffset);
  const monthOptions=monthNames.map((name,index)=>`<option value="${index+1}" ${analyticsMonth===String(index+1)?'selected':''}>${name}</option>`).join('');
  return `${pageHead('Аналитика','Показатели эффективности продаж')}
  <div class="analytics-controls" style="margin-bottom:16px"><div class="analytics-periods"><button data-period="month" class="${analyticsPeriod==='month'?'active':''}">Месяц</button><button data-period="twoMonths" class="${analyticsPeriod==='twoMonths'?'active':''}">2 месяца</button><button data-period="quarter" class="${analyticsPeriod==='quarter'?'active':''}">Квартал</button><button data-period="year" class="${analyticsPeriod==='year'?'active':''}">Год назад</button></div><label class="analytics-month-label">Месяц<select id="analyticsMonth" aria-label="Выбрать месяц">${monthOptions}</select></label></div>
  <div class="stats-grid">${statCard('Конверсия',info.conversion,'⌁','purple','+3.2%')}${isObserver()?statCard('Средний чек','Скрыто','₸','orange',''):statCard('Средний чек',info.check,'₸','orange','+9%')}${statCard('Цикл сделки',info.cycle,'◷','green','-2 дня')}${statCard('Новые лиды',info.leads,'♙','blue','+14%')}</div>
  <div class="analytics-grid"><div class="card"><div class="card-head"><h3>Динамика продаж</h3><span class="status status-new">${monthNames[Number(analyticsMonth)-1]} · ${({month:'Месяц',twoMonths:'2 месяца',quarter:'Квартал',year:'Год'})[analyticsPeriod]}</span></div><div class="chart">${salesChart(analyticsPeriod)}</div></div><div class="card"><div class="card-head"><h3>Эффективность менеджеров</h3></div><div style="padding:8px 18px"><div class="manager-row"><span>Анна Кузнецова</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(92*info.factor)}%"></div></div><strong>${Math.round(92*info.factor)}%</strong></div><div class="manager-row"><span>Игорь Смирнов</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(78*info.factor)}%;background:#5684ed"></div></div><strong>${Math.round(78*info.factor)}%</strong></div><div class="manager-row"><span>Елена Орлова</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(68*info.factor)}%;background:#20b486"></div></div><strong>${Math.round(68*info.factor)}%</strong></div></div></div></div>`;
}

function renderAdmin(){
  const activeUsers=state.users.filter(u=>u.active).length;
  const logRows=activityLog.length?activityLog.map(entry=>`<div class="activity-row"><div class="activity-avatar">${initials(entry.employee)}</div><div class="activity-copy"><strong>${entry.employee}</strong><span>${entry.action}${entry.details?` · ${entry.details}`:''}</span></div><div class="activity-meta"><span>${entry.role}</span><small>${entry.time}</small></div></div>`).join(''):'<div class="activity-empty">Действий пока нет</div>';
  return `${pageHead('Администрирование','Пользователи, роли и права доступа','Добавить пользователя','openUserModal')}
  <div class="admin-summary">${statCard('Всего пользователей',state.users.length,'♙','purple','')}${statCard('Активные',activeUsers,'✓','green','')}${statCard('Сделок в системе',state.deals.length,'▰','orange','')}</div>
  <div class="admin-grid"><div class="table-card"><table><thead><tr><th>Пользователь</th><th>Email</th><th>Роль</th><th>Статус</th><th></th></tr></thead><tbody>${state.users.map(u=>`<tr><td><div class="client-cell"><div class="mini-avatar">${initials(u.name)}</div><strong>${u.name}</strong></div></td><td>${u.email}</td><td><select class="user-role-select" data-role-user="${u.email}" aria-label="Роль пользователя" ${u.email===protectedAdminEmail?'disabled title="Роль главного администратора нельзя изменить"':''}>${['Администратор','Менеджер','Наблюдатель'].map(role=>`<option ${u.role===role?'selected':''}>${role}</option>`).join('')}</select></td><td><button class="user-status-toggle ${u.active?'active':'inactive'}" data-toggle-user="${u.email}">${u.active?'Активен':'Неактивен'}</button></td><td><div class="row-actions"><button title="Редактировать" data-edit-user="${u.email}">✎</button><button title="Удалить" data-delete-user="${u.email}">⌫</button></div></td></tr>`).join('')}</tbody></table></div><div class="card"><div class="card-head"><h3>Роли и доступ</h3></div><div class="role-list"><div class="role-row"><strong>Администратор</strong><span class="status status-won">Полный доступ</span></div><div class="role-row"><strong>Менеджер</strong><span class="status status-progress">Клиенты и сделки</span></div><div class="role-row"><strong>Наблюдатель</strong><span class="status status-new">Только просмотр</span></div></div></div></div>
  <div class="card activity-card"><div class="card-head"><h3>История действий сотрудников</h3><span class="status status-new">Только администратор</span></div><div class="activity-list">${logRows}</div></div>`;
}

function renderSettings(){
  return `${pageHead('Настройки','Персональные параметры CRM')}
  <div class="settings-grid">
    <div class="card"><div class="card-head"><h3>Внешний вид</h3></div><div class="settings-row"><div><strong>Тёмная тема</strong><p>Использовать тёмную палитру интерфейса</p></div><button class="secondary-btn" id="settingsTheme">${document.body.classList.contains('dark')?'Выключить':'Включить'}</button></div></div>
    <div class="card"><div class="card-head"><h3>Данные CRM</h3></div><div class="settings-row"><div><strong>Экспорт данных</strong><p>Сохранить текущий список клиентов в CSV</p></div><button class="secondary-btn" id="settingsExport">Экспорт</button></div></div>
  </div>`;
}

function bindDynamic(){
  document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>{currentPage=el.dataset.go;render()});
  document.querySelectorAll('[data-deal-detail]').forEach(el=>el.onclick=()=>openDealDetails(state.deals.find(d=>d.id===Number(el.dataset.dealDetail))));
  document.querySelectorAll('[data-calendar-task]').forEach(el=>el.onclick=()=>{
    const task=state.tasks.find(t=>t.id===Number(el.dataset.calendarTask));
    if(task)openTaskDetails(task);
  });
  document.getElementById('calendarPrev')?.addEventListener('click',()=>{
    const [year,month]=taskCalendarMonth.split('-').map(Number);
    const date=new Date(year,month-2,1);
    taskCalendarMonth=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
    render();
  });
  document.getElementById('calendarNext')?.addEventListener('click',()=>{
    const [year,month]=taskCalendarMonth.split('-').map(Number);
    const date=new Date(year,month,1);
    taskCalendarMonth=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
    render();
  });
  document.querySelectorAll('[data-period]').forEach(button=>button.onclick=()=>{analyticsPeriod=button.dataset.period;render()});
  document.getElementById('dashboardPeriod')?.addEventListener('change',event=>{
    dashboardPeriod=event.target.value;
    render();
  });
  document.getElementById('analyticsMonth')?.addEventListener('change',event=>{
    analyticsMonth=event.target.value;
    render();
  });
  document.querySelectorAll('[data-toggle-user]').forEach(button=>button.onclick=()=>{
    const user=state.users.find(u=>u.email===button.dataset.toggleUser);
    if(user){user.active=!user.active;logActivity(user.active?'Активировал пользователя':'Деактивировал пользователя',user.name);render();toast(`Пользователь ${user.active?'активирован':'деактивирован'}`,'success')}
  });
  document.querySelectorAll('[data-role-user]').forEach(select=>select.onchange=()=>{
    const user=state.users.find(u=>u.email===select.dataset.roleUser);
    if(!user)return;
    if(user.email===protectedAdminEmail){
      select.value='Администратор';
      toast('Роль главного администратора нельзя изменить','error');
      return;
    }
    user.role=select.value;
    logActivity('Изменил роль пользователя',`${user.name}: ${user.role}`);
    render();
    toast(`Роль изменена: ${user.role}`,'success');
  });
  document.querySelectorAll('[data-edit-user]').forEach(button=>button.onclick=()=>{
    openUserModal(state.users.find(u=>u.email===button.dataset.editUser));
  });
  document.querySelectorAll('[data-delete-user]').forEach(button=>button.onclick=()=>{
    if(confirm('Удалить пользователя?')){
      const user=state.users.find(u=>u.email===button.dataset.deleteUser);
      if(user?.email===protectedAdminEmail){toast('Главного администратора нельзя удалить','error');return}
      state.users=state.users.filter(u=>u.email!==button.dataset.deleteUser);
      if(user)logActivity('Удалил пользователя',user.name);
      render();toast('Пользователь удалён','success');
    }
  });
  document.querySelectorAll('[data-client-id]').forEach(el=>el.onclick=()=>openClientCard(state.clients.find(c=>c.id===Number(el.dataset.clientId))));
  document.querySelectorAll('[data-edit-client]').forEach(el=>el.onclick=()=>openClientModal(state.clients.find(c=>c.id===Number(el.dataset.editClient))));
  document.querySelectorAll('[data-delete-client]').forEach(el=>el.onclick=()=>{if(confirm('Удалить клиента?')){const client=state.clients.find(c=>c.id===Number(el.dataset.deleteClient));state.clients=state.clients.filter(c=>c.id!==Number(el.dataset.deleteClient));if(client)logActivity('Удалил клиента',client.name);render();toast('Клиент удалён')}});
  document.querySelectorAll('[data-toggle-task]').forEach(el=>el.onclick=()=>{const t=state.tasks.find(x=>x.id===Number(el.dataset.toggleTask));t.done=!t.done;logActivity(t.done?'Завершил задачу':'Вернул задачу в работу',t.title);render();toast(t.done?'Задача выполнена':'Задача возвращена в работу','success')});
  document.querySelectorAll('[data-delete-task]').forEach(el=>el.onclick=()=>{const task=state.tasks.find(t=>t.id===Number(el.dataset.deleteTask));state.tasks=state.tasks.filter(t=>t.id!==Number(el.dataset.deleteTask));if(task)logActivity('Удалил задачу',task.title);render();toast('Задача удалена')});
  ['openClientModal','openDealModal','openTaskModal','openUserModal'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.onclick=()=>({openClientModal,openDealModal,openTaskModal,openUserModal}[id])();
  });
  const cs=document.getElementById('clientSearch'),ct=document.getElementById('clientTypeFilter');
  if(cs||ct){
    const apply=()=>{const q=(cs?.value||'').toLowerCase(),type=ct?.value||'';document.querySelectorAll('tbody tr').forEach((tr,i)=>{const c=state.clients[i];tr.style.display=(!q||(`${c.name} ${c.phone}`.toLowerCase().includes(q)))&&(!type||c.type===type)?'':'none'})};
    cs?.addEventListener('input',apply);ct?.addEventListener('change',apply);
  }
  document.getElementById('exportClients')?.addEventListener('click',()=>{
    exportClientsCsv();
  });
  document.getElementById('settingsExport')?.addEventListener('click',()=>{
    exportClientsCsv();
  });
  document.getElementById('settingsTheme')?.addEventListener('click',()=>{
    document.body.classList.toggle('dark');
    const dark=document.body.classList.contains('dark');
    localStorage.setItem('crmTheme',dark?'dark':'light');
    render();
  });
  const ts=document.getElementById('taskSearch'),tf=document.getElementById('taskFilter');
  if(ts||tf){
    const apply=()=>{const q=(ts?.value||'').toLowerCase(),filter=tf?.value||'';document.querySelectorAll('.task-item').forEach(el=>{const t=state.tasks.find(x=>x.id===Number(el.dataset.taskId));el.style.display=(!q||t.title.toLowerCase().includes(q))&&(!filter||(filter==='done'?t.done:!t.done))?'flex':'none'})};ts?.addEventListener('input',apply);tf?.addEventListener('change',apply);
  }
  setupKanban();
}

function setupKanban(){
  if(sessionStorage.getItem('crmCurrentRole')==='Наблюдатель'){
    document.querySelectorAll('.kanban-card').forEach(card=>card.setAttribute('draggable','false'));
    return;
  }
  let dragged=null;
  document.querySelectorAll('.kanban-card').forEach(card=>{
    card.addEventListener('dragstart',()=>{dragged=card;card.classList.add('dragging')});
    card.addEventListener('dragend',()=>card.classList.remove('dragging'));
  });
  document.querySelectorAll('.kanban-column').forEach(col=>{
    col.addEventListener('dragover',e=>e.preventDefault());
  });
  document.querySelectorAll('.kanban-column').forEach(col=>{
    col.addEventListener('drop',e=>{
      e.preventDefault();if(!dragged)return;
      const deal=state.deals.find(d=>d.id===Number(dragged.dataset.dealId));deal.status=col.dataset.status;
      if(deal)logActivity('Изменил статус сделки',`${deal.name}: ${deal.status}`);
      render();
      toast(`Сделка перемещена: ${col.dataset.status}`,'info');
    });
  });
}

function openDealDetails(deal){
  if(!deal)return;
  openModal('Карточка сделки',`
    <div class="deal-details">
      <div class="deal-details-head"><div><span class="status ${statusClass(deal.status)?'status-'+statusClass(deal.status):''}">${deal.status}</span><h3>${deal.name}</h3></div><strong>${isObserver()?'Сумма скрыта':formatMoney(deal.amount)}</strong></div>
      <div class="client-profile-info">
        <div><label>Клиент</label><strong>${clientName(deal.clientId)}</strong></div>
        <div><label>Ответственный</label><strong>${deal.manager}</strong></div>
        <div><label>Дата создания</label><strong>${deal.date}</strong></div>
        <div><label>Дедлайн</label><strong>${deal.deadline||'—'}</strong></div>
      </div>
      <div class="client-history"><h4>История сделки</h4><div class="history-item">Создана сотрудником ${deal.manager}<br><small>${deal.date}</small></div><div class="history-item">Текущий статус: ${deal.status}<br><small>Обновлено сейчас</small></div></div>
    </div>
  `,()=>{});
  document.querySelector('.modal-actions').style.display='none';
}

function openTaskDetails(task){
  if(!task)return;
  openModal('Карточка задачи',`
    <div class="task-details">
      <div class="task-details-head"><h3>${task.title}</h3><span class="status ${task.done?'status-won':'status-progress'}">${task.done?'Выполнена':'В работе'}</span></div>
      <div class="client-profile-info">
        <div><label>Ответственный</label><strong>${task.assignee}</strong></div>
        <div><label>Срок выполнения</label><strong>${task.due}</strong></div>
        <div><label>Приоритет</label><strong>${task.priority==='high'?'Высокий':task.priority==='medium'?'Средний':'Низкий'}</strong></div>
        <div><label>Статус</label><strong>${task.done?'Выполнена':'Активная'}</strong></div>
      </div>
    </div>
  `,()=>{});
  document.querySelector('.modal-actions').style.display='none';
}

function openClientCard(client){
  if(!client)return;
  const deals=state.deals.filter(d=>d.clientId===client.id);
  openModal('Карточка клиента',`
    <div class="client-profile">
      <div class="client-profile-head"><div class="mini-avatar">${initials(client.name)}</div><div><h3>${client.name}</h3><span class="status ${client.type==='Компания'?'status-new':'status-progress'}">${client.type}</span></div></div>
      <div class="client-profile-info"><div><label>Телефон</label><strong>${client.phone}</strong></div><div><label>Email</label><strong>${client.email}</strong></div><div><label>Дата добавления</label><strong>${client.date}</strong></div><div><label>Сделки</label><strong>${deals.length}</strong></div></div>
      <div class="client-history"><h4>История взаимодействий</h4><div class="history-item">${client.comment||'Комментариев пока нет'}<br><small>${client.date}</small></div>${deals.map(d=>`<div class="history-item">Создана сделка «${d.name}»${isObserver()?'':` — ${formatMoney(d.amount)}`}<br><small>${d.date}</small></div>`).join('')}</div>
    </div>
  `,()=>{});
  document.querySelector('.modal-actions').style.display='none';
}

function openModal(title,fields,onSubmit){
  const backdrop=document.getElementById('modalBackdrop');
  backdrop.innerHTML=`<div class="modal"><div class="modal-head"><h2>${title}</h2><button type="button" class="modal-close" id="modalClose" aria-label="Закрыть">×</button></div><form id="modalForm"><div class="form-grid">${fields}</div><div class="modal-actions"><button type="button" class="secondary-btn" id="closeModal">Отмена</button><button type="submit" class="primary-btn">Сохранить</button></div></form></div>`;
  backdrop.classList.add('open');
  document.getElementById('closeModal').onclick=()=>backdrop.classList.remove('open');
  document.getElementById('modalClose').onclick=()=>backdrop.classList.remove('open');
  backdrop.onclick=e=>{if(e.target===backdrop)backdrop.classList.remove('open')};
  document.getElementById('modalForm').onsubmit=e=>{e.preventDefault();onSubmit(new FormData(e.target));backdrop.classList.remove('open');render();toast('Изменения сохранены','success')};
}
function field(name,label,value='',type='text',options=null,full=false){
  const required=['name','title','amount','email'].includes(name);
  if(options)return `<div class="form-field ${full?'full':''}"><label>${label}</label><select name="${name}" ${required?'required':''}>${options.map(o=>`<option ${o===value?'selected':''}>${o}</option>`).join('')}</select></div>`;
  if(type==='textarea')return `<div class="form-field ${full?'full':''}"><label>${label}</label><textarea name="${name}">${value}</textarea></div>`;
  return `<div class="form-field ${full?'full':''}"><label>${label}</label><input name="${name}" type="${type}" value="${value}" ${required?'required':''} ${name==='amount'?'min="0"':''}></div>`;
}
function openClientModal(client=null){
  if(isObserver()){toast('Наблюдатель не может добавлять или изменять клиентов','error');return}
  openModal(client?'Редактировать клиента':'Новый клиент',
    field('name','ФИО / название компании',client?.name||'', 'text',null,true)+field('phone','Телефон',client?.phone||'','tel')+field('email','Email',client?.email||'','email')+field('type','Тип клиента',client?.type||'Физическое лицо','text',['Физическое лицо','Компания'])+field('comment','Комментарий',client?.comment||'','textarea',null,true),
    form=>{
      const data=Object.fromEntries(form);
      if(client){Object.assign(client,{name:data.name,phone:data.phone,email:data.email,type:data.type,comment:data.comment});logActivity('Изменил клиента',data.name)}
      else {state.clients.push({id:Date.now(),name:data.name,phone:data.phone,email:data.email,type:data.type,date:new Date().toLocaleDateString('ru-RU'),comment:data.comment});logActivity('Добавил клиента',data.name)}
    });
}
function openDealModal(){
  if(isObserver()){toast('Наблюдатель не может управлять сделками','error');return}
  openModal('Новая сделка',
    field('name','Название сделки','','text',null,true)+field('clientId','Клиент','', 'text',state.clients.map(c=>c.name))+(isObserver()?'':field('amount','Сумма сделки','','number'))+field('manager','Ответственный','','text',['Анна Кузнецова','Игорь Смирнов','Елена Орлова'])+field('deadline','Дедлайн',new Date().toISOString().slice(0,10),'date')+field('status','Статус','Новый','text',['Новый','В работе','Переговоры','Успешно завершена','Отменена']),
    form=>{
      const d=Object.fromEntries(form),client=state.clients.find(c=>c.name===d.clientId);
      const deadline=d.deadline?d.deadline.split('-').reverse().join('.'):'';
      state.deals.unshift({id:Date.now(),name:d.name,clientId:client?.id||1,amount:Number(d.amount||0),manager:d.manager,status:d.status,date:new Date().toLocaleDateString('ru-RU'),deadline});
      logActivity('Создал сделку',d.name);
    });
}
function openTaskModal(){
  openModal('Новая задача',
    field('title','Название задачи','','text',null,true)+field('assignee','Ответственный','Анна Кузнецова','text',['Анна Кузнецова','Игорь Смирнов','Елена Орлова'])+field('due','Срок',new Date().toISOString().slice(0,10),'date')+field('priority','Приоритет','medium','text',['high','medium','low']),
    form=>{
      const d=Object.fromEntries(form);
      state.tasks.unshift({id:Date.now(),title:d.title,assignee:d.assignee,due:d.due.split('-').reverse().join('.'),priority:d.priority,done:false});
      logActivity('Создал задачу',d.title);
    });
}
function openUserModal(user=null){
  const roleOptions=user?.email===protectedAdminEmail
    ?['Администратор']
    :['Администратор','Менеджер','Наблюдатель'];
  openModal(user?'Редактировать пользователя':'Новый пользователь',
    field('name','Имя',user?.name||'','text',null,true)+field('email','Email',user?.email||'','email',null,true)+field('role','Роль',user?.role||'Менеджер','text',roleOptions),
    form=>{
      const d=Object.fromEntries(form);
      if(user){
        const duplicate=state.users.some(u=>u!==user&&u.email===d.email.trim().toLowerCase());
        if(duplicate){toast('Пользователь с таким email уже существует','error');return}
        const protectedRole=user.email===protectedAdminEmail?'Администратор':d.role;
        Object.assign(user,{name:d.name.trim(),email:d.email.trim().toLowerCase(),role:protectedRole});
        logActivity('Изменил пользователя',user.name);
      }else{
        if(state.users.some(u=>u.email===d.email.trim().toLowerCase())){toast('Пользователь с таким email уже существует','error');return}
        state.users.push({name:d.name,email:d.email,role:d.role,active:true});
        logActivity('Добавил пользователя',d.name);
      }
    });
}

document.querySelectorAll('.nav-item[data-page]').forEach(btn=>btn.onclick=()=>{
  const role=sessionStorage.getItem('crmCurrentRole');
  if(role==='Наблюдатель'&&['deals','tasks','analytics','admin'].includes(btn.dataset.page)){
    toast('Раздел недоступен для роли Наблюдатель','error');
    return;
  }
  if(role!=='Администратор'&&btn.dataset.page==='admin'){
    toast('Администрирование доступно только администратору','error');
    return;
  }
  currentPage=btn.dataset.page;
  render();
  document.getElementById('sidebar').classList.remove('open');
});
document.getElementById('menuBtn').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
const notificationBtn=document.getElementById('notificationBtn');
const notificationsPopover=document.getElementById('notificationsPopover');
const profileBtn=document.getElementById('profileBtn');
const profilePopover=document.getElementById('profilePopover');
notificationBtn.onclick=e=>{e.stopPropagation();profilePopover.hidden=true;notificationsPopover.hidden=!notificationsPopover.hidden};
profileBtn.onclick=e=>{e.stopPropagation();notificationsPopover.hidden=true;profilePopover.hidden=!profilePopover.hidden};
document.querySelectorAll('[data-notification-page]').forEach(button=>button.onclick=e=>{
  e.stopPropagation();
  if(isObserver()&&['deals','tasks','analytics'].includes(button.dataset.notificationPage)){
    toast('Раздел недоступен для роли Наблюдатель','error');
    notificationsPopover.hidden=true;
    return;
  }
  currentPage=button.dataset.notificationPage;
  notificationsPopover.hidden=true;
  notificationBtn.querySelector('b')?.remove();
  render();
  toast(currentPage==='deals'?'Открыт раздел сделок':'Открыт раздел задач','info');
});
document.getElementById('clearNotifications').onclick=()=>{notificationsPopover.querySelectorAll('.notification-item').forEach(el=>el.remove());notificationBtn.querySelector('b')?.remove();toast('Уведомления очищены','info')};
document.addEventListener('click',e=>{
  notificationsPopover.hidden=true;
  profilePopover.hidden=true;
  if(!e.target.closest('.global-search')){
    const searchResults=document.getElementById('globalSearchResults');
    searchResults.hidden=true;
    document.getElementById('globalSearch').setAttribute('aria-expanded','false');
  }
});
document.querySelectorAll('[data-profile-page]').forEach(el=>el.onclick=()=>{if(el.dataset.profilePage==='logout')document.getElementById('logoutBtn').click();else{currentPage='settings';render()}});
const savedTheme=localStorage.getItem('crmTheme');
if(savedTheme==='dark')document.body.classList.add('dark');
if(document.body.classList.contains('dark'))document.getElementById('themeIcon').textContent='☀';
document.getElementById('themeToggle').onclick=()=>{
  document.body.classList.toggle('dark');
  const dark=document.body.classList.contains('dark');
  localStorage.setItem('crmTheme',dark?'dark':'light');
  document.getElementById('themeIcon').textContent=dark?'☀':'☾';
  toast(dark?'Тёмная тема включена':'Светлая тема включена','info');
};
document.getElementById('logoutBtn').onclick=()=>{
  sessionStorage.removeItem('crmAuthenticated');
  showAuth();
  setTimeout(()=>toast('Вы вышли из аккаунта','info'),50);
};

let globalSearchResults=[];
let globalSearchIndex=-1;

function renderGlobalSearch(query){
  const input=document.getElementById('globalSearch');
  const container=document.getElementById('globalSearchResults');
  const q=query.trim().toLowerCase();
  globalSearchIndex=-1;
  if(!q){
    globalSearchResults=[];
    container.hidden=true;
    input.setAttribute('aria-expanded','false');
    container.innerHTML='';
    return;
  }

  const items=[];
  state.clients.forEach(client=>{
    const text=`${client.name} ${client.phone} ${client.email} ${client.type}`.toLowerCase();
    if(text.includes(q))items.push({kind:'Клиент',title:client.name,subtitle:`${client.phone} · ${client.email}`,icon:'♙',page:'clients',clientId:client.id});
  });
  if(!isObserver())state.deals.forEach(deal=>{
    const text=`${deal.name} ${clientName(deal.clientId)} ${deal.manager} ${deal.status}`.toLowerCase();
    if(text.includes(q))items.push({kind:'Сделка',title:deal.name,subtitle:isObserver()?clientName(deal.clientId):`${clientName(deal.clientId)} · ${formatMoney(deal.amount)}`,icon:'▰',page:'deals',dealId:deal.id});
  });
  if(!isObserver())state.tasks.forEach(task=>{
    const text=`${task.title} ${task.assignee} ${task.priority}`.toLowerCase();
    if(text.includes(q))items.push({kind:'Задача',title:task.title,subtitle:`${task.assignee} · ${task.due}`,icon:'✓',page:'tasks',taskId:task.id});
  });
  if(sessionStorage.getItem('crmCurrentRole')==='Администратор')state.users.forEach(user=>{
    const text=`${user.name} ${user.email} ${user.role}`.toLowerCase();
    if(text.includes(q))items.push({kind:'Пользователь',title:user.name,subtitle:`${user.role} · ${user.email}`,icon:'♙',page:'admin',userEmail:user.email});
  });

  globalSearchResults=items.slice(0,12);
  container.hidden=false;
  input.setAttribute('aria-expanded','true');
  container.innerHTML=globalSearchResults.length
    ?globalSearchResults.map((item,index)=>`<button type="button" class="search-result" data-search-index="${index}"><span class="search-result-icon">${item.icon}</span><span class="search-result-copy"><strong>${item.title}</strong><small>${item.subtitle}</small></span><span class="search-result-kind">${item.kind}</span></button>`).join('')
    :'<div class="search-empty">Ничего не найдено</div>';

  container.querySelectorAll('.search-result').forEach(button=>{
    button.addEventListener('mousedown',e=>e.preventDefault());
    button.onclick=()=>openGlobalSearchResult(globalSearchResults[Number(button.dataset.searchIndex)]);
  });
}

function openGlobalSearchResult(item){
  if(!item)return;
  currentPage=item.page;
  render();
  document.getElementById('globalSearchResults').hidden=true;
  document.getElementById('globalSearch').value='';
  document.getElementById('globalSearch').setAttribute('aria-expanded','false');
  if(item.clientId){
    setTimeout(()=>openClientCard(state.clients.find(client=>client.id===item.clientId)),0);
  }
  toast(`Открыто: ${item.title}`,'info');
}

function moveGlobalSearchSelection(direction){
  const results=document.querySelectorAll('.search-result');
  if(!results.length)return;
  globalSearchIndex=(globalSearchIndex+direction+results.length)%results.length;
  results.forEach((result,index)=>result.classList.toggle('active',index===globalSearchIndex));
  results[globalSearchIndex]?.scrollIntoView({block:'nearest'});
}
document.getElementById('globalSearch').addEventListener('input',e=>{
  renderGlobalSearch(e.target.value);
});

document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    document.getElementById('globalSearch').focus();
  }
  if(e.key==='ArrowDown'){
    const container=document.getElementById('globalSearchResults');
    if(!container.hidden){e.preventDefault();moveGlobalSearchSelection(1)}
  }
  if(e.key==='ArrowUp'){
    const container=document.getElementById('globalSearchResults');
    if(!container.hidden){e.preventDefault();moveGlobalSearchSelection(-1)}
  }
  if(e.key==='Enter'){
    const container=document.getElementById('globalSearchResults');
    if(!container.hidden&&globalSearchIndex>=0){
      e.preventDefault();
      openGlobalSearchResult(globalSearchResults[globalSearchIndex]);
    }else if(!container.hidden&&globalSearchResults.length){
      e.preventDefault();
      openGlobalSearchResult(globalSearchResults[0]);
    }
  }
  if(e.key==='Escape'){
    notificationsPopover.hidden=true;
    profilePopover.hidden=true;
    document.getElementById('modalBackdrop').classList.remove('open');
  }
});

function showView(view){
  document.getElementById('loginView').hidden=view!=='login';
  document.getElementById('registerView').hidden=view!=='register';
  document.getElementById('resetView').hidden=view!=='reset';
}

function showApp(){
  document.getElementById('authScreen').hidden=true;
  document.getElementById('sidebar').hidden=false;
  document.getElementById('mainApp').hidden=false;
  applyUserPermissions();
  render();
}

function getCurrentAccount(){
  const email=sessionStorage.getItem('crmCurrentUser');
  return getAccounts().find(account=>account.email===email)||{name:'Пользователь',role:'Менеджер'};
}

function applyUserPermissions(){
  const account=getCurrentAccount();
  const role=account.role||'Менеджер';
  sessionStorage.setItem('crmCurrentRole',role);
  document.body.classList.toggle('role-observer',role==='Наблюдатель');
  document.body.classList.toggle('role-manager',role==='Менеджер');
  document.querySelectorAll('.profile-copy strong').forEach(el=>el.textContent=account.name||'Пользователь');
  document.querySelectorAll('.profile-copy small').forEach(el=>el.textContent=role);
  document.querySelectorAll('.profile .avatar').forEach(el=>el.textContent=initials(account.name||'Пользователь'));
  document.querySelectorAll('.nav-item[data-page="admin"]').forEach(el=>el.hidden=role!=='Администратор');
  if(role==='Наблюдатель'){
    ['deals','tasks','analytics'].forEach(page=>{
      document.querySelectorAll(`.nav-item[data-page="${page}"]`).forEach(el=>el.hidden=true);
    });
    if(['deals','tasks','analytics'].includes(currentPage))currentPage='dashboard';
  }
  document.querySelectorAll('.sidebar-bottom [data-page="settings"]').forEach(el=>el.hidden=role==='Наблюдатель');
}

function showAuth(){
  document.getElementById('authScreen').hidden=false;
  document.getElementById('sidebar').hidden=true;
  document.getElementById('mainApp').hidden=true;
  showView('login');
}

document.getElementById('showRegister').onclick=()=>showView('register');
document.getElementById('showLogin').onclick=()=>showView('login');
document.getElementById('forgotBtn').onclick=()=>showView('reset');
document.getElementById('resetBack').onclick=()=>showView('login');

document.querySelectorAll('[data-demo-email]').forEach(button=>button.onclick=()=>{
  const form=document.getElementById('loginForm');
  form.elements.email.value=button.dataset.demoEmail;
  form.elements.password.value=button.dataset.demoPassword;
  form.elements.email.dispatchEvent(new Event('input',{bubbles:true}));
  form.elements.password.dispatchEvent(new Event('input',{bubbles:true}));
});

document.querySelectorAll('.password-toggle').forEach(button=>{
  button.onclick=()=>{
    const input=button.parentElement.querySelector('input');
    input.type=input.type==='password'?'text':'password';
  };
});

const accountKey='crmAccounts';
const defaultEmail='anna@crm.ru';

function getAccounts(){
  try{return JSON.parse(localStorage.getItem(accountKey)||'[]')}catch{return []}
}

function setFieldState(input,message=''){
  const wrapper=input.closest('.auth-input');
  let error=wrapper?.parentElement.querySelector('.auth-error');
  if(wrapper&&!error){
    error=document.createElement('div');
    error.className='auth-error';
    wrapper.parentElement.appendChild(error);
  }
  wrapper?.classList.toggle('invalid',!!message);
  wrapper?.classList.toggle('valid',!message&&input.value.length>0);
  if(error)error.textContent=message;
  input.setAttribute('aria-invalid',message?'true':'false');
  return !message;
}

function validEmail(email){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email)}

async function derivePassword(password,salt){
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({
    name:'PBKDF2',
    salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),
    iterations:100000,
    hash:'SHA-256'
  },key,256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function ensureDefaultAccount(){
  const accounts=getAccounts();
  const defaults=[
    {name:'Анна Кузнецова',email:'anna@crm.ru',role:'Администратор'},
    {name:'Игорь Смирнов',email:'igor@crm.ru',role:'Менеджер'},
    {name:'Максим Волков',email:'max@crm.ru',role:'Наблюдатель'}
  ];
  let changed=false;
  for(const account of defaults){
    let existing=accounts.find(a=>a.email===account.email);
    if(!existing){
      const salt=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
      existing={...account,passwordHash:await derivePassword('123456',salt),salt};
      accounts.push(existing);
      changed=true;
    }else{
      if(!existing.role||existing.role!==account.role){existing.role=account.role;changed=true}
      if(!existing.name){existing.name=account.name;changed=true}
    }
  }
  if(changed)localStorage.setItem(accountKey,JSON.stringify(accounts));
}

ensureDefaultAccount();

function getBanner(form){
  let banner=form.querySelector('.auth-error-banner');
  if(!banner){
    banner=document.createElement('div');
    banner.className='auth-error-banner';
    form.prepend(banner);
  }
  return banner;
}

let loginAttempts=Number(sessionStorage.getItem('crmLoginAttempts')||0);
let lockedUntil=Number(sessionStorage.getItem('crmLockedUntil')||0);

document.querySelectorAll('#loginForm input, #registerForm input, #resetForm input').forEach(input=>{
  input.addEventListener('blur',()=>{
    if(input.type==='email'){
      setFieldState(input,input.value&&!validEmail(input.value)?'Введите корректный адрес электронной почты':'');
    }
  });
  input.addEventListener('input',()=>setFieldState(input));
});

document.getElementById('loginForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.target;
  const email=form.elements.email.value.trim().toLowerCase();
  const password=form.elements.password.value;
  const instantDemoRoles={
    'anna@crm.ru':'Администратор',
    'igor@crm.ru':'Менеджер',
    'max@crm.ru':'Наблюдатель'
  };
  if(password==='123456'&&instantDemoRoles[email]){
    sessionStorage.removeItem('crmLoginAttempts');
    sessionStorage.removeItem('crmLockedUntil');
    sessionStorage.setItem('crmAuthenticated','true');
    sessionStorage.setItem('crmCurrentUser',email);
    sessionStorage.setItem('crmCurrentRole',instantDemoRoles[email]);
    showApp();
    toast('Добро пожаловать в CRM','success');
    return;
  }
  const emailOk=setFieldState(form.elements.email,!validEmail(email)?'Введите корректный email':'');
  const passwordOk=setFieldState(form.elements.password,password?'':'Введите пароль');
  const banner=getBanner(form);
  banner.textContent='';
  if(!emailOk||!passwordOk)return;

  if(Date.now()<lockedUntil){
    banner.textContent=`Слишком много попыток. Повторите через ${Math.ceil((lockedUntil-Date.now())/1000)} сек.`;
    return;
  }

  let account=getAccounts().find(a=>a.email.toLowerCase()===email);
  const demoAccounts={
    'anna@crm.ru':{name:'Анна Кузнецова',role:'Администратор'},
    'igor@crm.ru':{name:'Игорь Смирнов',role:'Менеджер'},
    'max@crm.ru':{name:'Максим Волков',role:'Наблюдатель'}
  };
  if(!account&&demoAccounts[email])account={email,...demoAccounts[email]};
  const isDemoPassword=password==='123456'&&['anna@crm.ru','igor@crm.ru','max@crm.ru'].includes(email);
  const passwordHash=account?.salt?await derivePassword(password,account.salt):'';
  if(!account||(!isDemoPassword&&passwordHash!==account.passwordHash)){
    loginAttempts++;
    sessionStorage.setItem('crmLoginAttempts',String(loginAttempts));
    if(loginAttempts>=5){
      lockedUntil=Date.now()+30000;
      sessionStorage.setItem('crmLockedUntil',String(lockedUntil));
      banner.textContent='Слишком много неудачных попыток. Доступ заблокирован на 30 секунд.';
    }else{
      banner.textContent=`Неверная почта или пароль. Осталось попыток: ${5-loginAttempts}`;
    }
    return;
  }

  loginAttempts=0;
  sessionStorage.removeItem('crmLoginAttempts');
  sessionStorage.removeItem('crmLockedUntil');
  sessionStorage.setItem('crmAuthenticated','true');
  sessionStorage.setItem('crmCurrentUser',email);
  sessionStorage.setItem('crmCurrentRole',account.role||'Менеджер');
  showApp();
  toast('Добро пожаловать в CRM','success');
};

document.getElementById('registerForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.target;
  const name=form.elements.name.value.trim();
  const email=form.elements.email.value.trim().toLowerCase();
  const password=form.elements.password.value;
  const consent=form.querySelector('.register-consent input').checked;
  const nameOk=setFieldState(form.elements.name,name.length>=2?'':'Введите имя и фамилию');
  const duplicate=getAccounts().some(a=>a.email===email);
  const emailOk=setFieldState(form.elements.email,!validEmail(email)?'Введите корректный email':duplicate?'Аккаунт с такой почтой уже существует':'');
  const passwordOk=setFieldState(form.elements.password,password.length>=8&&/[A-Za-zА-Яа-я]/.test(password)&&/\d/.test(password)?'':'Используйте 8+ символов и хотя бы одну цифру');
  const banner=getBanner(form);
  banner.textContent=consent?'':'Необходимо принять условия использования';
  if(!nameOk||!emailOk||!passwordOk||!consent)return;

  const salt=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const accounts=getAccounts();
  accounts.push({name,email,role:'Менеджер',passwordHash:await derivePassword(password,salt),salt});
  localStorage.setItem(accountKey,JSON.stringify(accounts));
  sessionStorage.setItem('crmAuthenticated','true');
  sessionStorage.setItem('crmCurrentUser',email);
  sessionStorage.setItem('crmCurrentRole','Менеджер');
  showApp();
  toast('Аккаунт успешно создан','success');
};

document.getElementById('resetForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.target;
  const email=form.elements.email.value.trim().toLowerCase();
  const exists=getAccounts().some(a=>a.email===email);
  const emailOk=setFieldState(form.elements.email,!validEmail(email)?'Введите корректный email':exists?'':'Аккаунт с такой почтой не найден');
  if(!emailOk)return;
  const accounts=getAccounts();
  const account=accounts.find(a=>a.email===email);
  const temporaryPassword=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,10);
  const salt=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  account.passwordHash=await derivePassword(temporaryPassword,salt);
  account.salt=salt;
  localStorage.setItem(accountKey,JSON.stringify(accounts));
  alert(`Временный пароль для этого аккаунта: ${temporaryPassword}`);
  showView('login');
};

if(sessionStorage.getItem('crmAuthenticated')==='true') showApp();
else showAuth();
