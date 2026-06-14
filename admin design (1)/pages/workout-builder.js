pages['workout-builder']=()=>{
const s=workoutBuilderStep;
const steps=['Program Setup','Exercise List','Review & Save'];
const stepperHtml=steps.map((label,i)=>{
const num=i+1;
const cls=num<s?'done':num===s?'active':'';
return `${i>0?`<div class="step-line"></div>`:''}<div class="step ${cls}"><div class="step-dot">${num<s?'&#10003;':num}</div><div class="step-label">${label}</div></div>`;
}).join('');

const exercises=workoutBuilderExercises;
const exerciseCount=exercises.length;
const videoCount=exercises.filter(e=>e.video).length;
const activeDayExercises=exercises.filter(e=>e.day===workoutBuilderActiveDay);

let body='';

if(s===1) body=`
<div class="card"><div class="card-body">
<div class="onboarding-step-intro"><strong>Program Setup</strong><span>Define the program structure. You can adjust exercises on the next step.</span></div>
<div class="form-row"><div class="form-group"><label class="form-label">Program Name</label><input id="workoutProgramName" class="form-input" value="${workoutBuilderProgramName}" placeholder="e.g. Push Pull Legs"/></div><div class="form-group"><label class="form-label">Goal</label><select class="form-select"><option>Strength</option><option selected>Hypertrophy</option><option>Weight Loss</option><option>General Fitness</option><option>Performance</option></select></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Difficulty</label><select class="form-select"><option>Beginner</option><option selected>Intermediate</option><option>Advanced</option></select></div><div class="form-group"><label class="form-label">Duration</label><select class="form-select"><option>4 weeks</option><option selected>6 weeks</option><option>8 weeks</option><option>12 weeks</option></select></div><div class="form-group"><label class="form-label">Sessions / Week</label><input class="form-input" type="number" value="3" min="1" max="7"/></div></div>
<div class="form-group" style="margin-top:16px"><label class="form-label">Coach Notes</label><textarea class="form-textarea" placeholder="Add coach notes for form cues, progression, and safety.">Focus on clean compound movement patterns, controlled tempo, and weekly load increases when all sets are completed.</textarea></div>
</div></div>`;

else if(s===2) body=`
<div class="card">
<div class="card-header"><h3>Training Days</h3><span style="font-size:.75rem;color:var(--muted)">${exerciseCount} exercise${exerciseCount!==1?'s':''} across ${workoutBuilderDays.length} day${workoutBuilderDays.length!==1?'s':''}</span></div>
<div class="card-body">

<div class="day-pill-bar">
${workoutBuilderDays.map((day,i)=>`<button class="day-pill${day===workoutBuilderActiveDay?' active':''}" onclick="switchWorkoutDay('${day.replace(/'/g,"\\'")}')">
${day}${workoutBuilderDays.length>1?`<span class="day-pill-remove" onclick="event.stopPropagation();removeWorkoutDay(${i})"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></span>`:''}
</button>`).join('')}
<button class="day-pill-add" onclick="addWorkoutDayAuto()">+ Day</button>
</div>

<div style="display:flex;align-items:center;gap:8px;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--border)">
<input id="wbActiveDayName" class="form-input" style="max-width:220px;height:36px" value="${workoutBuilderActiveDay}"/>
<button class="btn btn-secondary btn-sm" onclick="renameActiveWorkoutDay()">Rename</button>
</div>

<div class="exercise-list">
${activeDayExercises.length?activeDayExercises.map((e,localIdx)=>{
const globalIdx=exercises.findIndex((ex,gi)=>ex===e);
return `<div class="exercise-row">
<div>
<strong>${e.name}</strong>
<span>${e.category?`${e.category}`:''} ${e.video?`· <span style="color:var(--primary)">Video</span>`:''}</span>
${e.description?`<span>${e.description}</span>`:''}
</div>
<div class="exercise-prescription">
<b>${e.sets}</b>×${e.reps}
<button class="icon-btn exercise-remove" aria-label="Remove exercise" onclick="removeWorkoutExercise(${globalIdx})">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
</button>
</div>
</div>`;
}).join(''):`<div class="exercise-day-empty" style="padding:24px 0;text-align:center">No exercises added to <strong>${workoutBuilderActiveDay}</strong> yet.</div>`}
</div>

<button class="btn btn-secondary" style="margin-top:${activeDayExercises.length?'12':'0'}px" onclick="workoutAddExerciseModal=true;render()">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
Add Exercise
</button>

<div style="margin-top:12px;font-size:.78rem;color:var(--muted)">
<a href="#" onclick="event.preventDefault();navigateTo('exercises')" style="color:var(--primary)">Open Exercise Library</a> to add new exercises before assigning them here.
</div>

</div>
</div>`;

else body=`
<div class="card">
<div class="onboarding-review-header">
<div>
<div style="font-size:1.25rem;font-weight:800;letter-spacing:-.02em">${workoutBuilderProgramName}</div>
<div style="font-size:.84rem;color:var(--muted);margin-top:4px">Intermediate · Hypertrophy · 6 weeks</div>
<div style="margin-top:8px"><span class="badge badge-inactive">Draft</span></div>
</div>
</div>
<div class="onboarding-review-body">
<div class="onboarding-section">
<div class="onboarding-section-label">Program</div>
<div class="onboarding-review-row"><span>Training Days</span><strong>${workoutBuilderDays.length}</strong></div>
<div class="onboarding-review-row"><span>Total Exercises</span><strong>${exerciseCount}</strong></div>
<div class="onboarding-review-row"><span>Videos Attached</span><strong>${videoCount}</strong></div>
</div>
${workoutBuilderDays.map((day,di)=>{
const rows=workoutBuilderExercises.filter(e=>e.day===day);
const isLast=di===workoutBuilderDays.length-1;
return `<div class="onboarding-section"${isLast?' style="border-bottom:none;padding-bottom:0"':''}>
<div class="onboarding-section-label">${day}</div>
${rows.length?rows.map(e=>`<div class="onboarding-review-row"><span>${e.name}</span><strong>${e.sets}×${e.reps}</strong></div>`).join(''):`<div class="onboarding-review-row"><span style="color:var(--muted)">No exercises added</span><strong>—</strong></div>`}
</div>`;
}).join('')}
</div>
</div>`;

const modalHtml=workoutAddExerciseModal?`
<div class="modal-overlay show" onclick="if(event.target===this){workoutAddExerciseModal=false;render()}">
<div class="modal">
<div class="modal-head"><h3>Add Exercise</h3><button class="btn btn-ghost btn-sm" onclick="workoutAddExerciseModal=false;render()">&#x2715;</button></div>
<div class="modal-body">
<div class="form-group"><label class="form-label">Exercise</label>
<select id="workoutLibraryExercise" class="form-select">
${EXERCISES.length?EXERCISES.map((ex,i)=>`<option value="${i}">${ex.name}${ex.category?` · ${ex.category}`:''}</option>`).join(''):'<option disabled selected>No exercises in library yet</option>'}
</select></div>
<div class="form-row" style="margin-top:16px">
<div class="form-group"><label class="form-label">Sets</label><input id="workoutLibrarySets" class="form-input" type="number" min="1" value="3"/></div>
<div class="form-group"><label class="form-label">Reps</label><input id="workoutLibraryReps" class="form-input" placeholder="e.g. 8-10" value="8-10"/></div>
</div>
<div style="margin-top:14px;padding:10px 12px;background:rgba(12,84,247,.06);border-radius:var(--radius-sm);font-size:.82rem;color:var(--muted)">
Adding to: <strong style="color:var(--text)">${workoutBuilderActiveDay}</strong>
</div>
</div>
<div class="modal-foot">
<button class="btn btn-ghost" onclick="workoutAddExerciseModal=false;render()">Cancel</button>
<button class="btn btn-primary" onclick="addWorkoutExerciseFromLibrary()" ${!EXERCISES.length?'disabled style="opacity:.4;pointer-events:none"':''}>Add to ${workoutBuilderActiveDay}</button>
</div>
</div>
</div>`:'';

return `<div class="fade-in">
<div class="page-header"><div><h1>Create Workout Program</h1><p>Step ${s} of 3 — ${steps[s-1]}</p></div></div>
<div class="stepper">${stepperHtml}</div>
${body}
<div class="onboarding-footer">
<button class="btn btn-ghost" onclick="workoutBuilderPrev()" ${s===1?'disabled style="opacity:.4;pointer-events:none"':''}>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
Back
</button>
<div style="display:flex;gap:8px">
<button class="btn btn-ghost" onclick="workoutBuilderStep=1;workoutBuilderActiveDay='Day 1';workoutBuilderDays=['Day 1'];workoutBuilderExercises=[];workoutBuilderProgramName='Custom Workout Program';navigateTo('workouts')">Cancel</button>
${s<3?`<button class="btn btn-primary" onclick="workoutBuilderNext()">Continue</button>`:`<button class="btn btn-secondary" onclick="saveWorkoutDraft()">Save as Draft</button><button class="btn btn-primary" onclick="createWorkoutProgram()">Publish Program</button>`}
</div>
</div>
${modalHtml}
</div>`;
};

function workoutBuilderNext(){
saveWorkoutProgramSetup();
if(workoutBuilderStep<3)workoutBuilderStep++;
render();
}
function workoutBuilderPrev(){if(workoutBuilderStep>1)workoutBuilderStep--;render()}

function saveWorkoutProgramSetup(){
const input=document.getElementById('workoutProgramName');
if(input&&input.value.trim())workoutBuilderProgramName=input.value.trim();
}

function switchWorkoutDay(day){
workoutBuilderActiveDay=day;
render();
}

function addWorkoutDayAuto(){
const name='Day '+(workoutBuilderDays.length+1);
workoutBuilderDays.push(name);
workoutBuilderActiveDay=name;
render();
}

function renameActiveWorkoutDay(){
const input=document.getElementById('wbActiveDayName');
const next=input&&input.value.trim();
if(!next)return;
const current=workoutBuilderActiveDay;
if(next===current)return;
if(workoutBuilderDays.includes(next))return;
const idx=workoutBuilderDays.indexOf(current);
if(idx===-1)return;
workoutBuilderDays[idx]=next;
workoutBuilderExercises.forEach(e=>{if(e.day===current)e.day=next});
workoutBuilderActiveDay=next;
render();
}

function removeWorkoutDay(index){
if(workoutBuilderDays.length===1)return;
const removed=workoutBuilderDays[index];
workoutBuilderDays.splice(index,1);
const fallback=workoutBuilderDays[0];
workoutBuilderExercises.forEach(e=>{if(e.day===removed)e.day=fallback});
if(workoutBuilderActiveDay===removed)workoutBuilderActiveDay=fallback;
render();
}

function addWorkoutExerciseFromLibrary(){
const select=document.getElementById('workoutLibraryExercise');
const sets=document.getElementById('workoutLibrarySets');
const reps=document.getElementById('workoutLibraryReps');
const index=Number(select&&select.value);
const exercise=EXERCISES[index];
if(!exercise)return;
workoutBuilderExercises.push({
name:exercise.name,
day:workoutBuilderActiveDay,
category:exercise.category||'Other',
sets:sets&&sets.value?sets.value:'3',
reps:reps&&reps.value.trim()?reps.value.trim():'8-10',
video:exercise.videoFile||exercise.videoLink||'',
description:exercise.description||''
});
workoutAddExerciseModal=false;
render();
}

function removeWorkoutExercise(index){
workoutBuilderExercises.splice(index,1);
render();
}

function saveWorkoutDraft(){
saveWorkoutProgramSetup();
adminLaunchToast=`"${workoutBuilderProgramName}" saved as draft.`;
workoutBuilderStep=1;
workoutBuilderActiveDay='Day 1';
workoutBuilderDays=['Day 1'];
workoutBuilderExercises=[];
workoutBuilderProgramName='Custom Workout Program';
navigateTo('workouts');
}

function createWorkoutProgram(){
saveWorkoutProgramSetup();
if(!WORKOUTS.some(w=>w.name===workoutBuilderProgramName)){
WORKOUTS.unshift({name:workoutBuilderProgramName,goal:'Hypertrophy',exercises:workoutBuilderExercises.length,duration:'6 weeks',clients:0,difficulty:'Intermediate',tags:['Hypertrophy','Custom']});
}
adminLaunchToast=`"${workoutBuilderProgramName}" published and added to programs.`;
workoutBuilderStep=1;
workoutBuilderActiveDay='Day 1';
workoutBuilderDays=['Day 1'];
workoutBuilderExercises=[];
workoutBuilderProgramName='Custom Workout Program';
navigateTo('workouts');
}
