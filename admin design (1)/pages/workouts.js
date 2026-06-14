pages.workouts=()=>{
const filters=['All','Strength','Hypertrophy','Weight Loss','Beginner','Advanced'];
const filtered=workoutsFilter==='All'?WORKOUTS:WORKOUTS.filter(w=>{
if(workoutsFilter==='Strength')return w.goal==='Strength';
if(workoutsFilter==='Hypertrophy')return w.goal==='Hypertrophy';
if(workoutsFilter==='Weight Loss')return w.goal==='Weight Loss';
if(workoutsFilter==='Beginner')return w.difficulty==='Beginner';
if(workoutsFilter==='Advanced')return w.difficulty==='Advanced';
return true;
});
const publishedCount=WORKOUTS.filter(w=>w.clients>0).length;
return `<div class="fade-in">
<div class="page-header"><div><h1>Workout Programs</h1><p>${WORKOUTS.length} programs · ${publishedCount} published · ${WORKOUTS.length-publishedCount} draft</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-secondary" onclick="navigateTo('exercises')">Exercise Library</button><button class="btn btn-primary" onclick="workoutBuilderStep=1;workoutBuilderActiveDay='Day 1';workoutBuilderDays=['Day 1'];workoutBuilderExercises=[];workoutBuilderProgramName='Custom Workout Program';navigateTo('workout-builder')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>New Program</button></div></div>
<div class="filter-bar">
${filters.map(f=>`<button class="filter-chip${f===workoutsFilter?' active':''}" onclick="filterWorkouts('${f}')">${f}</button>`).join('')}
</div>
${filtered.length?`<div class="grid-3">
${filtered.map(w=>{
const published=w.clients>0;
const diffColor=w.difficulty==='Beginner'?'badge-active':w.difficulty==='Intermediate'?'badge-pending':'badge-danger';
return `<div class="card program-card">
<div class="program-card-head">
<h3>${w.name}</h3>
<span class="badge ${published?'badge-active':'badge-inactive'}">${published?'Published':'Draft'}</span>
</div>
<div class="program-meta" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${w.goal}<span class="badge ${diffColor}" style="padding:2px 8px;font-size:.7rem">${w.difficulty}</span></div>
<div class="program-stats">
<span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="vertical-align:middle;margin-right:4px"><path d="M6.5 6.5h11M6.5 17.5h11M2 12h4M18 12h4"/><rect x="6" y="4" width="2" height="16" rx="1"/><rect x="16" y="4" width="2" height="16" rx="1"/></svg>${w.exercises} exercises</span>
<span>${w.duration}</span>
<span>${w.clients} assigned</span>
</div>
<div class="program-tags">${w.tags.map(t=>`<span class="tag tag-primary">${t}</span>`).join('')}</div>
<div class="program-card-foot">
<button class="btn btn-ghost btn-sm" onclick="workoutBuilderStep=1;workoutBuilderActiveDay='Day 1';navigateTo('workout-builder')">Edit</button>
<button class="btn btn-secondary btn-sm" onclick="navigateTo('clients')">Assign</button>
</div>
</div>`;
}).join('')}
</div>`:`<div class="card"><div class="card-body"><div class="empty-state" style="padding:32px 20px"><h3>No programs match this filter</h3><p>Try a different filter or create a new program.</p></div></div></div>`}
</div>`;
};

function filterWorkouts(type){
workoutsFilter=type;
render();
}
