pages['client-detail']=()=>{
const c=selectedClient||CLIENTS[0];
const notes=clientNotesById[c.id]||COACH_NOTES;
const renewal=RENEWALS.find(r=>r.name===c.name);
const workoutHistory=[
{
id:'wh-1',
date:'May 16, 2026',
title:'Pull Day Hypertrophy',
volume:'9,413 kg',
duration:'50 min',
exercises:6,
sets:20,
details:[
{group:'Back',name:'Lat Pulldown',sets:'4 sets × 10 reps',chips:['65 kg × 10 reps','65 kg × 10 reps','65 kg × 10 reps','65 kg × 10 reps']},
{group:'Back',name:'Barbell Row',sets:'4 sets × 8 reps',chips:['75 kg × 8 reps','75 kg × 8 reps','75 kg × 8 reps','75 kg × 8 reps']},
{group:'Back',name:'Seated Cable Row',sets:'3 sets × 12 reps',chips:['60 kg × 12 reps','60 kg × 12 reps','60 kg × 12 reps']},
{group:'Shoulders',name:'Face Pull',sets:'3 sets × 15 reps',chips:['25 kg × 15 reps','25 kg × 15 reps','25 kg × 15 reps']},
{group:'Arms',name:'Biceps Curl',sets:'3 sets × 12 reps',chips:['18 kg × 12 reps','18 kg × 12 reps','18 kg × 12 reps']},
{group:'Core',name:'Hanging Knee Raise',sets:'3 sets × 12 reps',chips:['Bodyweight × 12 reps','Bodyweight × 12 reps','Bodyweight × 12 reps']}
]
},
{
id:'wh-2',
date:'May 14, 2026',
title:'Leg Day Strength',
volume:'21,494 kg',
duration:'60 min',
exercises:6,
sets:22,
details:[
{group:'Legs',name:'Back Squat',sets:'5 sets × 5 reps',chips:['100 kg × 5 reps','100 kg × 5 reps','100 kg × 5 reps','100 kg × 5 reps','100 kg × 5 reps']},
{group:'Legs',name:'Romanian Deadlift',sets:'4 sets × 8 reps',chips:['80 kg × 8 reps','80 kg × 8 reps','80 kg × 8 reps','80 kg × 8 reps']},
{group:'Legs',name:'Leg Press',sets:'4 sets × 10 reps',chips:['180 kg × 10 reps','180 kg × 10 reps','180 kg × 10 reps','180 kg × 10 reps']},
{group:'Legs',name:'Walking Lunges',sets:'3 sets × 12 reps',chips:['18 kg × 12 reps','18 kg × 12 reps','18 kg × 12 reps']},
{group:'Calves',name:'Standing Calf Raise',sets:'4 sets × 15 reps',chips:['70 kg × 15 reps','70 kg × 15 reps','70 kg × 15 reps','70 kg × 15 reps']},
{group:'Core',name:'Plank',sets:'2 sets × 60s',chips:['60s','60s']}
]
}
];
const nutritionHistory=[
{
id:'nh-1',
date:'May 16, 2026',
summary:'2,480 kcal · 178g protein',
meals:[
{label:'Breakfast',items:'Overnight oats, berries, whey',macros:'520 kcal · P:35g · C:62g · F:14g'},
{label:'Lunch',items:'Grilled chicken bowl (rice, veggies, avocado)',macros:'740 kcal · P:55g · C:78g · F:18g'},
{label:'Snacks',items:'Greek yogurt, almonds, apple',macros:'360 kcal · P:28g · C:24g · F:14g'},
{label:'Dinner',items:'Salmon, potatoes, green salad',macros:'860 kcal · P:60g · C:52g · F:32g'}
]
},
{
id:'nh-2',
date:'May 14, 2026',
summary:'2,310 kcal · 165g protein',
meals:[
{label:'Breakfast',items:'Omelet (spinach, feta) + fruit',macros:'480 kcal · P:32g · C:28g · F:20g'},
{label:'Lunch',items:'Turkey wrap + side salad',macros:'690 kcal · P:48g · C:64g · F:18g'},
{label:'Snacks',items:'Protein shake + banana',macros:'320 kcal · P:30g · C:34g · F:4g'},
{label:'Dinner',items:'Beef stir-fry + brown rice',macros:'820 kcal · P:55g · C:70g · F:22g'}
]
}
];

const renewalUrgent=renewal&&renewal.days<=7;
const renewalBadgeStyle=renewal?(renewal.days<=3?'background:var(--danger-soft);color:var(--danger)':renewal.days<=7?'background:var(--warning-soft);color:var(--warning)':'background:rgba(255,255,255,.06);color:var(--muted)'):'';

return `<div class="fade-in">
<div style="margin-bottom:16px"><button class="btn btn-ghost" onclick="navigateTo('clients')" style="padding-left:0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back to Members</button></div>

<div class="member-profile-header">
<div class="member-avatar-block">
<div class="avatar avatar-xl">${c.initials}</div>
${c.status==='Active'?'<span class="member-online-dot"></span>':''}
</div>
<div class="member-profile-info">
<h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-.02em;margin-bottom:4px">${c.name}</h2>
<div class="member-profile-meta">
<span style="color:var(--muted);font-size:.84rem">${c.id}</span>
<span style="color:var(--border)">·</span>
<span style="font-size:.84rem">${c.plan}</span>
<span style="color:var(--border)">·</span>
<span style="font-size:.84rem;color:var(--muted)">Joined ${c.joined}</span>
${c.coach&&c.coach!=='—'?`<span style="color:var(--border)">·</span><span style="font-size:.84rem;color:var(--muted)">Coach: <strong style="color:var(--text)">${c.coach}</strong></span>`:''}
</div>
<div style="display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap">
${statusBadge(c.status)}
${renewal?`<span class="badge" style="${renewalBadgeStyle}">Renews in ${renewal.days}d</span>`:''}
</div>
</div>
<div class="member-profile-actions">
<button class="btn btn-secondary btn-sm" onclick="openClientAction('edit')">Edit</button>
<button class="btn btn-primary btn-sm" onclick="openClientAction('workout')">Assign Workout</button>
<button class="btn btn-secondary btn-sm" onclick="openClientAction('nutrition')">Assign Nutrition</button>
${c.status==='Pending Setup'?`<button class="btn btn-ghost btn-sm" onclick="navigateTo('onboarding')">Continue Onboarding</button>`:''}
</div>
</div>

${clientActionMessage?`<div class="action-toast">${clientActionMessage}</div>`:''}
${clientActionPanel?clientActionPanelHtml(c):''}

<div class="summary-grid" style="margin-top:20px">
<div class="card summary-card"><div class="summary-val">${c.weight}</div><div class="summary-label">Weight</div></div>
<div class="card summary-card"><div class="summary-val">${c.bodyFat}</div><div class="summary-label">Body Fat</div></div>
<div class="card summary-card"><div class="summary-val">${c.visits}</div><div class="summary-label">Monthly Visits</div></div>
<div class="card summary-card"><div class="summary-val">${c.completion}%</div><div class="summary-label">Completion</div></div>
</div>

<div class="tab-bar">
${[['tab-overview','Overview'],['tab-subscription','Subscription'],['tab-workouts','Workouts'],['tab-nutrition','Nutrition'],['tab-checkins','Check-ins'],['tab-notes','Notes']].map(t=>`<button class="tab-btn ${clientDetailTab===t[0]?'active':''}" onclick="showDetailTab(this,'${t[0]}')">${t[1]}</button>`).join('')}
</div>

<div id="tab-overview" class="detail-tab" style="${clientDetailTab==='tab-overview'?'':'display:none'}">
<div class="grid-2">
<div class="card"><div class="card-header"><h3>Assigned Workout</h3>${c.workout==='Not Assigned'?'<span class="badge" style="background:var(--danger-soft);color:var(--danger)">Not assigned</span>':''}</div><div class="card-body">
${c.workout==='Not Assigned'
?`<p style="color:var(--muted);font-size:.85rem">No workout program assigned yet.</p><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="openClientAction('workout')">Assign Workout</button>`
:`<div style="font-size:1rem;font-weight:700;margin-bottom:4px">${c.workout}</div>
<div style="font-size:.82rem;color:var(--muted)">Coach: ${c.coach} · Completion: ${c.completion}%</div>
<div style="margin-top:12px;height:6px;background:var(--border);border-radius:3px"><div style="height:100%;width:${c.completion}%;background:var(--primary);border-radius:3px"></div></div>`}
</div></div>
<div class="card"><div class="card-header"><h3>Assigned Nutrition</h3>${c.nutrition==='Not Assigned'?'<span class="badge" style="background:var(--danger-soft);color:var(--danger)">Not assigned</span>':''}</div><div class="card-body">
${c.nutrition==='Not Assigned'
?`<p style="color:var(--muted);font-size:.85rem">No nutrition plan assigned yet.</p><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="openClientAction('nutrition')">Assign Nutrition</button>`
:`<div style="font-size:1rem;font-weight:700;margin-bottom:4px">${c.nutrition}</div>
<div style="font-size:.82rem;color:var(--muted)">Avg Calories: 2,600 · Compliance: 78%</div>
<div style="display:flex;gap:16px;margin-top:12px;flex-wrap:wrap">${['Protein: 180g','Carbs: 300g','Fats: 80g'].map(m=>`<span style="font-size:.78rem;color:var(--muted)">${m}</span>`).join('')}</div>`}
</div></div>
</div>
</div>

<div id="tab-subscription" class="detail-tab" style="${clientDetailTab==='tab-subscription'?'':'display:none'}">
<div class="grid-2">
<div class="card"><div class="card-header"><h3>Active Plan</h3></div><div class="card-body">
<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap">
<div>
<div style="font-size:1.1rem;font-weight:800;margin-bottom:4px">${c.plan}</div>
<div style="font-size:.82rem;color:var(--muted)">Member since ${c.joined}</div>
</div>
<span class="badge ${c.status==='Active'?'badge-active':c.status==='Expiring Soon'?'badge-danger':'badge-inactive'}">${c.status}</span>
</div>
${renewal?`<div style="margin-top:16px;padding:12px;background:${renewalUrgent?'var(--warning-soft)':'rgba(255,255,255,.03)'};border:1px solid ${renewalUrgent?'rgba(245,183,49,.2)':'var(--border)'};border-radius:var(--radius-sm);font-size:.84rem">
<span style="color:${renewalUrgent?'var(--warning)':'var(--muted)'};font-weight:700">Renewal due in ${renewal.days} day${renewal.days!==1?'s':''}</span>
<div style="margin-top:4px;color:var(--muted)">Plan: ${renewal.plan}</div>
</div>`:'<div style="margin-top:16px;padding:12px;background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:var(--radius-sm);font-size:.84rem;color:var(--muted)">No upcoming renewal on record.</div>'}
<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
<button class="btn btn-primary btn-sm" onclick="openClientAction('edit')">Change Plan</button>
<button class="btn btn-ghost btn-sm" onclick="alert('Renewal recorded (demo)')">Record Renewal</button>
</div>
</div></div>
<div class="card"><div class="card-header"><h3>Billing History</h3></div><div class="card-body">
${[
{date:'May 1, 2026',amount:'35 JOD',plan:c.plan,status:'Paid'},
{date:'Apr 1, 2026',amount:'35 JOD',plan:c.plan,status:'Paid'},
{date:'Mar 1, 2026',amount:'35 JOD',plan:c.plan,status:'Paid'}
].map(b=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);gap:12px">
<div><div style="font-weight:600;font-size:.84rem">${b.plan}</div><div style="font-size:.76rem;color:var(--muted)">${b.date}</div></div>
<div style="display:flex;align-items:center;gap:10px"><span style="font-weight:700;font-size:.88rem">${b.amount}</span><span class="badge badge-active">${b.status}</span></div>
</div>`).join('')}
<p style="font-size:.75rem;color:var(--muted);margin-top:12px">Billing history is illustrative in this prototype.</p>
</div></div>
</div>
</div>

<div id="tab-workouts" class="detail-tab" style="${clientDetailTab==='tab-workouts'?'':'display:none'}">
<div class="card"><div class="card-body"><p style="color:var(--muted);font-size:.88rem">Workout History</p>
<div style="margin-top:16px">${workoutHistory.map(w=>`<div style="padding:14px 0;border-bottom:1px solid var(--border)">
<div style="display:flex;justify-content:space-between;gap:12px;align-items:center">
<div>
<div style="font-size:.78rem;color:var(--muted)">${w.date}</div>
<div style="font-weight:700;font-size:.95rem;margin-top:4px">${w.title}</div>
</div>
<button class="btn btn-ghost btn-sm" onclick="toggleWorkoutHistory('${w.id}')">View details</button>
</div>
<div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
<div class="card" style="padding:8px 10px;min-width:120px"><div style="font-size:.7rem;color:var(--muted)">Volume</div><div style="font-weight:700">${w.volume}</div></div>
<div class="card" style="padding:8px 10px;min-width:120px"><div style="font-size:.7rem;color:var(--muted)">Duration</div><div style="font-weight:700">${w.duration}</div></div>
<div class="card" style="padding:8px 10px;min-width:120px"><div style="font-size:.7rem;color:var(--muted)">Exercises</div><div style="font-weight:700">${w.exercises}</div></div>
</div>
<div id="${w.id}" style="display:none;margin-top:12px">
${w.details.map(d=>`<div style="padding:10px 0;border-top:1px solid var(--border)">
<div style="display:flex;justify-content:space-between;gap:12px;align-items:center">
<div>
<div style="font-size:.75rem;color:var(--muted);font-weight:700">${d.group}</div>
<div style="font-weight:700">${d.name}</div>
</div>
<div style="font-size:.75rem;color:var(--muted)">${d.sets}</div>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${d.chips.map(ch=>`<span class="badge" style="background:var(--card);color:var(--text);border:1px solid var(--border)">${ch}</span>`).join('')}</div>
</div>`).join('')}
</div>
</div>`).join('')}</div>
</div></div>
</div>

<div id="tab-nutrition" class="detail-tab" style="${clientDetailTab==='tab-nutrition'?'':'display:none'}">
<div class="card"><div class="card-body"><p style="color:var(--muted);font-size:.88rem">Nutrition History</p>
${nutritionHistory.map(n=>`<div style="padding:14px 0;border-bottom:1px solid var(--border)">
<div style="display:flex;justify-content:space-between;gap:12px;align-items:center">
<div>
<div style="font-size:.78rem;color:var(--muted)">${n.date}</div>
<div style="font-weight:700;font-size:.95rem;margin-top:4px">${n.summary}</div>
</div>
<button class="btn btn-ghost btn-sm" onclick="toggleWorkoutHistory('${n.id}')">View details</button>
</div>
<div id="${n.id}" style="display:none;margin-top:12px">
${n.meals.map(m=>`<div style="padding:10px 0;border-top:1px solid var(--border)"><div style="font-weight:700">${m.label}</div><div style="font-size:.78rem;color:var(--muted);margin-top:4px">${m.items}</div><div style="font-size:.72rem;color:var(--muted);margin-top:6px">${m.macros}</div></div>`).join('')}
</div>
</div>`).join('')}
</div></div>
</div>

<div id="tab-checkins" class="detail-tab" style="${clientDetailTab==='tab-checkins'?'':'display:none'}">
<div class="card"><div class="card-body">
${['May 17 - 6:42 PM','May 16 - 5:30 PM','May 15 - 7:10 AM','May 14 - 6:00 PM','May 12 - 5:45 PM'].map(d=>`<div style="padding:10px 0;border-bottom:1px solid var(--border);font-size:.85rem;display:flex;align-items:center;gap:10px"><span class="badge badge-active">&#10003;</span>${d}</div>`).join('')}
</div></div>
</div>

<div id="tab-notes" class="detail-tab" style="${clientDetailTab==='tab-notes'?'':'display:none'}">
<div class="card"><div class="card-body">
${notes.map(n=>`<div style="padding:12px 0;border-bottom:1px solid var(--border)"><div style="font-size:.75rem;color:var(--primary);font-weight:700;margin-bottom:4px">${n.date} · Coach Omar</div><div style="font-size:.85rem">${n.text}</div></div>`).join('')}
<div style="margin-top:16px"><textarea id="clientNoteInput" class="form-textarea" placeholder="Add a note…" style="min-height:60px"></textarea><button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="addClientNote()">Add Note</button></div>
</div></div>
</div>

</div>`;
};

function showDetailTab(btn,id){
clientDetailTab=id;
document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
btn.classList.add('active');
document.querySelectorAll('.detail-tab').forEach(t=>t.style.display='none');
document.getElementById(id).style.display='block';
}

function toggleWorkoutHistory(id){
const panel=document.getElementById(id);
if(!panel)return;
panel.style.display=panel.style.display==='none'?'block':'none';
}

function openClientAction(type){
clientActionPanel=clientActionPanel===type?null:type;
clientActionMessage='';
render();
}

function clientActionPanelHtml(c){
if(clientActionPanel==='edit')return `<div class="card action-panel"><div class="card-header"><h3>Edit Member</h3><button class="btn btn-ghost btn-sm" onclick="openClientAction('edit')">Close</button></div><div class="card-body">
<div class="form-row"><div class="form-group"><label class="form-label">Full Name</label><input id="editClientName" class="form-input" value="${c.name}"/></div><div class="form-group"><label class="form-label">Status</label><select id="editClientStatus" class="form-select">${['Active','Pending Setup','Inactive','Expiring Soon'].map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Membership Plan</label><select id="editClientPlan" class="form-select">${['Monthly','Premium Monthly','Annual','Monthly (Expired)'].map(p=>`<option ${c.plan===p?'selected':''}>${p}</option>`).join('')}</select></div><div class="form-group"><label class="form-label">Member ID</label><input class="form-input" value="${c.id}" readonly/></div></div>
<button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="saveClientEdits()">Save Changes</button>
</div></div>`;
if(clientActionPanel==='workout')return `<div class="card action-panel"><div class="card-header"><h3>Assign Workout</h3><button class="btn btn-ghost btn-sm" onclick="openClientAction('workout')">Close</button></div><div class="card-body">
<div class="form-row"><div class="form-group"><label class="form-label">Workout Program</label><select id="assignWorkoutSelect" class="form-select">${WORKOUTS.map(w=>`<option ${c.workout===w.name?'selected':''}>${w.name}</option>`).join('')}</select></div><div class="form-group"><label class="form-label">Coach</label><select id="assignWorkoutCoach" class="form-select"><option ${c.coach==='Omar'?'selected':''}>Omar</option><option ${c.coach==='Sara'?'selected':''}>Sara</option></select></div></div>
<button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="assignClientWorkout()">Assign Workout</button>
</div></div>`;
if(clientActionPanel==='nutrition')return `<div class="card action-panel"><div class="card-header"><h3>Assign Nutrition</h3><button class="btn btn-ghost btn-sm" onclick="openClientAction('nutrition')">Close</button></div><div class="card-body">
<div class="form-row"><div class="form-group"><label class="form-label">Nutrition Plan</label><select id="assignNutritionSelect" class="form-select">${NUTRITION_PLANS.map(n=>`<option ${c.nutrition===n.name?'selected':''}>${n.name}</option>`).join('')}</select></div><div class="form-group"><label class="form-label">Calories Target</label><input class="form-input" value="2400 kcal" readonly/></div></div>
<button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="assignClientNutrition()">Assign Nutrition</button>
</div></div>`;
return '';
}

function selectedClientRecord(){
if(!selectedClient)return CLIENTS[0];
return CLIENTS.find(c=>c.id===selectedClient.id)||selectedClient;
}

function syncSelectedClient(record){
selectedClient=record;
}

function saveClientEdits(){
const record=selectedClientRecord();
const name=document.getElementById('editClientName');
const status=document.getElementById('editClientStatus');
const plan=document.getElementById('editClientPlan');
if(name&&name.value.trim()){
record.name=name.value.trim();
record.initials=record.name.split(' ').map(p=>p[0]).join('').slice(0,2).toUpperCase();
}
if(status)record.status=status.value;
if(plan)record.plan=plan.value;
syncSelectedClient(record);
clientActionPanel=null;
clientActionMessage='Member details updated.';
render();
}

function assignClientWorkout(){
const record=selectedClientRecord();
const workout=document.getElementById('assignWorkoutSelect');
const coach=document.getElementById('assignWorkoutCoach');
if(workout)record.workout=workout.value;
if(coach)record.coach=coach.value;
record.completion=Math.max(record.completion||0,25);
syncSelectedClient(record);
clientDetailTab='tab-workouts';
clientActionPanel=null;
clientActionMessage=`${record.workout} assigned to ${record.name}.`;
render();
}

function assignClientNutrition(){
const record=selectedClientRecord();
const nutrition=document.getElementById('assignNutritionSelect');
if(nutrition)record.nutrition=nutrition.value;
syncSelectedClient(record);
clientDetailTab='tab-nutrition';
clientActionPanel=null;
clientActionMessage=`${record.nutrition} assigned to ${record.name}.`;
render();
}

function addClientNote(){
const record=selectedClientRecord();
const input=document.getElementById('clientNoteInput');
const text=input&&input.value.trim()?input.value.trim():'Dummy coach note: client is progressing well and ready for the next checkpoint.';
const notes=clientNotesById[record.id]?[...clientNotesById[record.id]]:[...COACH_NOTES];
notes.unshift({date:'May 17',text});
clientNotesById[record.id]=notes;
clientDetailTab='tab-notes';
clientActionMessage='Coach note added.';
render();
}
