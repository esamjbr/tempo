pages.exercises=()=>{
const categories=['Legs','Back','Chest','Shoulders','Arms','Core','Full Body','Other'];
const q=exerciseLibrarySearch.trim().toLowerCase();
const filtered=q?EXERCISES.filter(e=>e.name.toLowerCase().includes(q)||(e.category||'').toLowerCase().includes(q)):EXERCISES;
const grouped=categories.map(cat=>({cat,rows:filtered.filter(e=>e.category===cat)})).filter(g=>g.rows.length);

const modalHtml=exerciseLibraryModal?`
<div class="modal-overlay show" onclick="if(event.target===this){exerciseLibraryModal=false;render()}">
<div class="modal">
<div class="modal-head"><h3>Add Exercise</h3><button class="btn btn-ghost btn-sm" onclick="exerciseLibraryModal=false;render()">&#x2715;</button></div>
<div class="modal-body">
<div class="form-group"><label class="form-label">Exercise Name</label><input id="libraryExerciseName" class="form-input" placeholder="e.g. Bulgarian Split Squat"/></div>
<div class="form-row" style="margin-top:16px">
<div class="form-group"><label class="form-label">Target Area</label><select id="libraryExerciseCategory" class="form-select">${categories.map(c=>`<option>${c}</option>`).join('')}</select></div>
</div>
<div class="form-row" style="margin-top:16px">
<div class="form-group"><label class="form-label">Video File <span style="font-weight:400;color:var(--muted);text-transform:none;letter-spacing:0">(optional)</span></label><label class="video-upload"><input id="libraryExerciseVideoFile" type="file" accept="video/*" onchange="updateLibraryVideoName(this)"/><span id="libraryExerciseVideoName">Attach video</span></label></div>
<div class="form-group"><label class="form-label">Video Link <span style="font-weight:400;color:var(--muted);text-transform:none;letter-spacing:0">(optional)</span></label><input id="libraryExerciseVideoLink" class="form-input" placeholder="https://..."/></div>
</div>
<div class="form-group" style="margin-top:16px"><label class="form-label">Description <span style="font-weight:400;color:var(--muted);text-transform:none;letter-spacing:0">(optional)</span></label><textarea id="libraryExerciseDescription" class="form-textarea" placeholder="Form cues, tempo, tips, or equipment notes." style="min-height:80px"></textarea></div>
</div>
<div class="modal-foot">
<button class="btn btn-ghost" onclick="exerciseLibraryModal=false;render()">Cancel</button>
<button class="btn btn-primary" onclick="addLibraryExercise()">Add Exercise</button>
</div>
</div>
</div>`:'';

return `
<div class="fade-in">
<div class="page-header">
<div><h1>Exercise Library</h1><p>${EXERCISES.length} exercise${EXERCISES.length!==1?'s':''} across ${categories.filter(c=>EXERCISES.some(e=>e.category===c)).length} muscle groups</p></div>
<button class="btn btn-primary" onclick="exerciseLibraryModal=true;render()">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
Add Exercise
</button>
</div>

<div class="member-search-row" style="margin-bottom:20px">
<div class="member-search-wrap">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="member-search-icon"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
<input class="member-search-input" type="text" placeholder="Search exercises by name or muscle group…" value="${exerciseLibrarySearch}" oninput="handleExerciseSearch(this.value)"/>
${exerciseLibrarySearch?`<button class="member-search-clear" onclick="handleExerciseSearch('')">&#x2715;</button>`:''}
</div>
</div>

<div class="exercise-library-list">
${grouped.length
?grouped.map(g=>exerciseLibraryGroup(g.cat,g.rows)).join('')
:EXERCISES.length
?`<div class="card"><div class="card-body"><div class="empty-state" style="padding:32px 20px"><h3>No exercises match "${exerciseLibrarySearch}"</h3><p>Try a different search term.</p></div></div></div>`
:`<div class="empty-state" style="padding:40px 20px"><h3>No exercises yet</h3><p>Add the first exercise to your library.</p></div>`}
</div>
${modalHtml}
</div>`;
};

function handleExerciseSearch(val){
exerciseLibrarySearch=val;
render();
}

function addLibraryExercise(){
const name=document.getElementById('libraryExerciseName');
const category=document.getElementById('libraryExerciseCategory');
const videoFile=document.getElementById('libraryExerciseVideoFile');
const videoLink=document.getElementById('libraryExerciseVideoLink');
const description=document.getElementById('libraryExerciseDescription');
if(!name||!name.value.trim()){if(name)name.focus();return}
EXERCISES.unshift({
name:name.value.trim(),
category:category&&category.value?category.value:'Other',
videoFile:videoFile&&videoFile.files&&videoFile.files[0]?videoFile.files[0].name:'',
videoLink:videoLink&&videoLink.value.trim()?videoLink.value.trim():'',
description:description&&description.value.trim()?description.value.trim():''
});
exerciseLibraryModal=false;
render();
}

function updateLibraryVideoName(input){
const label=document.getElementById('libraryExerciseVideoName');
if(label)label.textContent=input.files&&input.files[0]?input.files[0].name:'Attach video';
}

function removeLibraryExercise(index){
EXERCISES.splice(index,1);
render();
}

function exerciseLibraryGroup(category,rows){
return `<div class="exercise-day-group"><div class="exercise-day-header"><strong>${category}</strong><span>${rows.length} exercise${rows.length!==1?'s':''}</span></div>${rows.map(row=>exerciseLibraryRow(row)).join('')}</div>`;
}

function exerciseLibraryRow(row){
const index=EXERCISES.indexOf(row);
return `<div class="exercise-row">
<div>
<strong>${row.name}</strong>
<span>${row.videoFile?`<span style="color:var(--primary)">Video file: ${row.videoFile}</span>`:row.videoLink?`<span style="color:var(--primary)">Video link attached</span>`:'No video attached'}</span>
${row.description?`<span>${row.description}</span>`:''}
</div>
<div class="exercise-prescription">
<button class="icon-btn exercise-remove" aria-label="Remove exercise" onclick="removeLibraryExercise(${index})">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
</button>
</div>
</div>`;
}
