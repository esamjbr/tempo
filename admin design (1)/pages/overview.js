function navigateToClientByName(name){
  const client=CLIENTS.find(c=>c.name===name);
  if(client)navigateTo('client-detail',client);
}

function getGreeting(){
  const h=new Date().getHours();
  return h<12?'Good morning':h<17?'Good afternoon':'Good evening';
}

function overviewCoachWorkload(){
  const map={};
  CLIENTS.forEach(c=>{
    const key=c.coach==='—'?'Unassigned':c.coach;
    if(!map[key])map[key]={name:key,assigned:0,noWorkout:0,noNutrition:0};
    map[key].assigned++;
    if(c.workout==='Not Assigned')map[key].noWorkout++;
    if(c.nutrition==='Not Assigned')map[key].noNutrition++;
  });
  return Object.values(map).sort((a,b)=>b.assigned-a.assigned);
}

pages.overview=()=>{
  const role=getUserRole();
  const gymName=gymSetupState.gymProfile.name||'Your Gym';
  const dateStr=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const activeMembers=CLIENTS.filter(c=>c.status==='Active');
  const pendingMembers=CLIENTS.filter(c=>c.status==='Pending Setup');
  const todayCheckins=CHECKINS.filter(c=>c.time!=='Yesterday');
  const urgentRenewals=RENEWALS.filter(r=>r.days<=7);
  const noWorkoutCount=CLIENTS.filter(c=>c.workout==='Not Assigned').length;
  const assignedCount=CLIENTS.filter(c=>c.workout!=='Not Assigned'&&c.status!=='Inactive').length;
  const workload=overviewCoachWorkload();

  const alerts=[];
  if(urgentRenewals.length)alerts.push({msg:`${urgentRenewals.length} subscription${urgentRenewals.length>1?'s':''} expiring within 7 days`,page:'clients'});
  if(pendingMembers.length)alerts.push({msg:`${pendingMembers.length} member${pendingMembers.length>1?'s':''} pending setup`,page:'onboarding'});
  if(noWorkoutCount)alerts.push({msg:`${noWorkoutCount} member${noWorkoutCount>1?'s':''} without an assigned workout`,page:'workouts'});

  const activity=[
    ...todayCheckins.map(c=>({type:'checkin',name:c.name,text:`checked in at ${c.time}`,color:'success'})),
    ...urgentRenewals.map(r=>({type:'renewal',name:r.name,text:`subscription expires in ${r.days} days`,color:'warning'})),
    ...pendingMembers.map(p=>({type:'pending',name:p.name,text:'awaiting setup',color:'muted'}))
  ];

  const qaAll=[
    {label:'Add Member',page:'onboarding',extra:'',icon:'<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>'},
    {label:'Create Workout',page:'workout-builder',extra:'workoutBuilderStep=1;',icon:'<path d="M6.5 6.5h11M6.5 17.5h11M2 12h4M18 12h4"/><rect x="6" y="4" width="2" height="16" rx="1"/><rect x="16" y="4" width="2" height="16" rx="1"/>'},
    {label:'Nutrition Plan',page:'nutrition-builder',extra:'nutritionBuilderStep=1;',icon:'<path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>'},
    {label:'View Members',page:'clients',extra:'',icon:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'}
  ];
  const qa=role==='reception'?[qaAll[0],qaAll[3]]:qaAll;

  return `
<div class="fade-in">

<div class="overview-greeting">
<div><h1 class="overview-h1">${getGreeting()}, Omar.</h1><p class="overview-date">${dateStr} · ${gymName}</p></div>
<span class="badge badge-active" style="align-self:flex-start;padding:6px 14px;font-size:.75rem">● Active</span>
</div>

${alerts.length?`<div class="alert-strip">${alerts.map(a=>`<button class="alert-item" onclick="navigateTo('${a.page}')">${a.msg}<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" style="margin-left:4px;flex-shrink:0"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>`).join('')}</div>`:''}

<div class="kpi-grid fade-in-d1">
<div class="card kpi-card"><div class="kpi-label">Checked In Today</div><div class="kpi-value">${todayCheckins.length}</div><div class="kpi-sub">${Math.round(todayCheckins.length/Math.max(activeMembers.length,1)*100)}% of active members</div></div>
<div class="card kpi-card success"><div class="kpi-label">Active Members</div><div class="kpi-value">${activeMembers.length}</div><div class="kpi-sub">${CLIENTS.length} total · ${CLIENTS.length-activeMembers.length} inactive or pending</div></div>
<div class="card kpi-card ${pendingMembers.length?'warning':''}"><div class="kpi-label">Pending Setup</div><div class="kpi-value">${pendingMembers.length}</div><div class="kpi-sub">${pendingMembers.length?pendingMembers.map(p=>p.name.split(' ')[0]).join(', '):'All members set up'}</div></div>
<div class="card kpi-card ${urgentRenewals.length?'danger':''}"><div class="kpi-label">Expiring This Week</div><div class="kpi-value">${urgentRenewals.length}</div><div class="kpi-sub">${urgentRenewals.length?`${urgentRenewals[0].name.split(' ')[0]} expires in ${urgentRenewals[0].days}d`:'No urgent renewals'}</div></div>
</div>

<div class="grid-2 fade-in-d2">
<div class="card">
<div class="card-header"><h3>Today's Check-ins</h3><span style="font-size:.75rem;color:var(--muted)">${todayCheckins.length} checked in</span></div>
<div style="padding:4px 0">
${CHECKINS.map(c=>`<div class="client-row" onclick="navigateToClientByName('${c.name}')" style="cursor:pointer"><div class="avatar avatar-sm" style="${c.time==='Yesterday'?'background:rgba(255,255,255,.05);color:var(--muted)':''}">${c.initials}</div><div class="client-info"><div class="client-name">${c.name}</div><div class="client-sub">${c.time}</div></div>${c.time!=='Yesterday'?'<span style="width:8px;height:8px;border-radius:99px;background:var(--success);flex-shrink:0;margin-left:auto"></span>':''}</div>`).join('')}
</div>
</div>
<div class="card">
<div class="card-header"><h3>Upcoming Renewals</h3><span style="font-size:.75rem;color:var(--muted)">${RENEWALS.length} upcoming</span></div>
<div style="padding:4px 0">
${RENEWALS.map(r=>{
  const bc=r.days<=3?'badge-danger':r.days<=7?'badge-pending':'badge-inactive';
  const ab=r.days<=3?'background:var(--danger-soft);color:var(--danger)':r.days<=7?'background:var(--warning-soft);color:var(--warning)':'background:rgba(255,255,255,.05);color:var(--muted)';
  return `<div class="client-row" style="cursor:default"><div class="avatar avatar-sm" style="${ab}">${r.name.split(' ').map(w=>w[0]).join('')}</div><div class="client-info"><div class="client-name">${r.name}</div><div class="client-sub">${r.plan}</div></div><span class="badge ${bc}">${r.days}d</span></div>`;
}).join('')}
</div>
</div>
</div>

<div class="card flow-panel fade-in-d2">
<div class="card-body">
<div class="flow-header"><strong>One connected flow</strong><span>How Tempo links your team</span></div>
<div class="flow-nodes">
<div class="flow-node"><div class="flow-node-icon" style="background:rgba(12,84,247,.12);color:var(--primary)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><div class="flow-node-label">Reception</div><div class="flow-node-val">${pendingMembers.length} onboarding</div></div>
<div class="flow-arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></div>
<div class="flow-node"><div class="flow-node-icon" style="background:rgba(79,49,247,.12);color:#8B77FF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5h11M6.5 17.5h11M2 12h4M18 12h4"/><rect x="6" y="4" width="2" height="16" rx="1"/><rect x="16" y="4" width="2" height="16" rx="1"/></svg></div><div class="flow-node-label">Coach</div><div class="flow-node-val">${assignedCount} assigned</div></div>
<div class="flow-arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></div>
<div class="flow-node"><div class="flow-node-icon" style="background:rgba(45,212,160,.1);color:var(--success)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="9" y1="7" x2="15" y2="7"/><line x1="9" y1="11" x2="15" y2="11"/><line x1="9" y1="15" x2="12" y2="15"/></svg></div><div class="flow-node-label">Member App</div><div class="flow-node-val">${todayCheckins.length} active today</div></div>
<div class="flow-arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></div>
<div class="flow-node"><div class="flow-node-icon" style="background:rgba(245,183,49,.1);color:var(--warning)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></div><div class="flow-node-label">Owner View</div><div class="flow-node-val">${CLIENTS.length} total members</div></div>
</div>
</div>
</div>

<div class="grid-2 fade-in-d3" style="margin-top:20px">
<div class="card">
<div class="card-header"><h3>Coach Workload</h3><span style="font-size:.75rem;color:var(--muted)">${workload.filter(w=>w.name!=='Unassigned').length} coaches</span></div>
<div style="padding:0">
<table class="data-table">
<thead><tr><th>Coach</th><th style="text-align:center">Members</th><th style="text-align:center">No Workout</th><th style="text-align:center">No Nutrition</th></tr></thead>
<tbody>
${workload.map(w=>`<tr><td><div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm" style="${w.name==='Unassigned'?'background:rgba(255,255,255,.05);color:var(--muted)':'background:linear-gradient(135deg,var(--primary),#2D6FFF)'}">${w.name==='Unassigned'?'?':w.name[0]}</div><span style="font-weight:600;font-size:.85rem">${w.name}</span></div></td><td style="text-align:center;font-weight:700;font-size:.85rem">${w.assigned}</td><td style="text-align:center;font-size:.85rem"><span style="${w.noWorkout>0?'color:var(--danger);font-weight:700':'color:var(--muted)'}">${w.noWorkout||'—'}</span></td><td style="text-align:center;font-size:.85rem"><span style="${w.noNutrition>0?'color:var(--danger);font-weight:700':'color:var(--muted)'}">${w.noNutrition||'—'}</span></td></tr>`).join('')}
</tbody>
</table>
</div>
</div>
<div class="card">
<div class="card-header"><h3>Recent Activity</h3><span style="font-size:.75rem;color:var(--muted)">Today</span></div>
<div class="activity-feed">
${activity.map(a=>`<div class="activity-item"><div class="activity-dot ${a.color==='success'?'dot-success':a.color==='warning'?'dot-warning':'dot-muted'}"></div><div class="activity-content"><div class="activity-name">${a.name}</div><div class="activity-detail">${a.text}</div></div></div>`).join('')}
</div>
</div>
</div>

<div class="fade-in-d4" style="margin-top:20px">
<div class="section-title">Quick Actions</div>
<div class="quick-actions">
${qa.map(a=>`<button class="quick-action-btn" onclick="${a.extra}navigateTo('${a.page}')"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${a.icon}</svg><span>${a.label}</span></button>`).join('')}
</div>
</div>

</div>`;
};
