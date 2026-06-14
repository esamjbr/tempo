pages.onboarding=()=>{
const s=onboardingStep;
const gymName=gymSetupState.gymProfile.name||'Your Gym';
const steps=['Member Details','Body Metrics','Assign Plans','Review & Confirm'];
const stepperHtml=steps.map((label,i)=>{
const num=i+1;
const cls=num<s?'done':num===s?'active':'';
return `${i>0?`<div class="step-line"></div>`:''}<div class="step ${cls}"><div class="step-dot">${num<s?'&#10003;':num}</div><div class="step-label">${label}</div></div>`;
}).join('');

let body='';

if(s===1) body=`
<div class="card"><div class="card-body">
<div class="onboarding-step-intro"><strong>Adding a new member to ${gymName}</strong><span>Their Login ID will be used to access the Tempo member app.</span></div>
<div class="form-row"><div class="form-group"><label class="form-label">Full Name</label><input id="ob_name" class="form-input" placeholder="e.g. Ahmad Mansour"/></div><div class="form-group"><label class="form-label">Phone Number</label><input id="ob_phone" class="form-input" placeholder="+962 7XX XXX XXX"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Email</label><input id="ob_email" class="form-input" placeholder="email@example.com" type="email"/></div><div class="form-group"><label class="form-label">Login ID <span style="font-weight:400;color:var(--muted);text-transform:none;letter-spacing:0">(auto-generated)</span></label><div class="generated-id-row"><input id="ob_lid" class="form-input generated-id-input" value="${onboardingLoginId}" readonly/><button class="btn btn-secondary btn-sm" onclick="regenerateOnboardingLoginId()">Regenerate</button></div></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Gender</label><select id="ob_gender" class="form-select"><option selected disabled>Select gender</option><option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option></select></div><div class="form-group"><label class="form-label">Membership Plan</label><select id="ob_plan" class="form-select"><option>Monthly</option><option>Premium Monthly</option><option>Annual</option></select></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Start Date</label><input id="ob_start" class="form-input" type="date"/></div></div>
</div></div>`;

else if(s===2) body=`
<div class="card"><div class="card-body">
<div class="onboarding-step-intro"><strong>Body Metrics</strong><span>Enter the member's baseline measurements. You can skip and add these later.</span></div>
<div class="form-row"><div class="form-group"><label class="form-label">Weight (kg)</label><input id="ob_weight" class="form-input" placeholder="e.g. 82"/></div><div class="form-group"><label class="form-label">Height (cm)</label><input id="ob_height" class="form-input" placeholder="e.g. 178"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Body Fat %</label><input id="ob_bf" class="form-input" placeholder="e.g. 18"/></div><div class="form-group"><label class="form-label">Muscle Mass (kg)</label><input id="ob_muscle" class="form-input" placeholder="e.g. 38"/></div></div>
<div style="margin-top:20px"><label class="form-label">InBody Report <span style="font-weight:400;color:var(--muted);text-transform:none;letter-spacing:0">(optional)</span></label>
<div class="onboarding-upload" onclick="this.querySelector('input').click()">
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
<div><strong>Drop file or click to upload</strong><div style="font-size:.76rem;margin-top:2px">PDF, JPG, or PNG — max 10 MB</div></div>
<input type="file" accept=".pdf,.jpg,.png" style="display:none"/>
</div></div>
</div></div>`;

else if(s===3){
const workoutOptions=WORKOUTS.map(w=>`<option>${w.name}</option>`).join('');
const nutritionOptions=NUTRITION_PLANS.map(n=>`<option>${n.name}</option>`).join('');
body=`
<div class="card"><div class="card-body">
<div class="onboarding-step-intro"><strong>Assign Plans</strong><span>Select a workout program and nutrition plan. Both can be changed anytime from the member's profile.</span></div>
<div class="form-row"><div class="form-group"><label class="form-label">Workout Program</label><select id="ob_workout" class="form-select">${workoutOptions}</select></div><div class="form-group"><label class="form-label">Nutrition Plan</label><select id="ob_nutrition" class="form-select">${nutritionOptions}</select></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Assign Coach</label><select id="ob_coach" class="form-select"><option>Omar Al-Rashid</option><option>Sara Hammoud</option></select></div><div class="form-group"><label class="form-label">Program Start Date</label><input id="ob_prog_start" class="form-input" type="date"/></div></div>
<div style="margin-top:20px;padding:12px 14px;background:rgba(12,84,247,.06);border:1px solid rgba(12,84,247,.14);border-radius:var(--radius-sm);font-size:.82rem;color:var(--muted)">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" style="vertical-align:middle;margin-right:6px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
You can skip plan assignment and complete it later from the member's profile.
</div>
</div></div>`;
}

else body=`
<div class="card">
<div class="onboarding-review-header">
<div class="avatar avatar-xl" style="background:linear-gradient(135deg,var(--primary),#2D6FFF)">AM</div>
<div>
<div style="font-size:1.25rem;font-weight:800;letter-spacing:-.02em">Ahmad Mansour</div>
<div style="font-size:.84rem;color:var(--muted);margin-top:4px">Premium Monthly · Login ID: <strong style="color:var(--text);letter-spacing:.08em">${onboardingLoginId}</strong></div>
<div style="margin-top:8px"><span class="badge badge-pending">Pending Setup</span></div>
</div>
</div>
<div class="onboarding-review-body">

<div class="onboarding-section">
<div class="onboarding-section-label">Member</div>
<div class="onboarding-review-row"><span>Full Name</span><strong>Ahmad Mansour</strong></div>
<div class="onboarding-review-row"><span>Phone</span><strong>+962 799 000 111</strong></div>
<div class="onboarding-review-row"><span>Email</span><strong>ahmad@example.com</strong></div>
<div class="onboarding-review-row"><span>Plan</span><strong>Premium Monthly</strong></div>
<div class="onboarding-review-row"><span>Start Date</span><strong>May 17, 2026</strong></div>
</div>

<div class="onboarding-section">
<div class="onboarding-section-label">Body Metrics</div>
<div class="onboarding-review-row"><span>Weight</span><strong>82 kg</strong></div>
<div class="onboarding-review-row"><span>Height</span><strong>178 cm</strong></div>
<div class="onboarding-review-row"><span>Body Fat</span><strong>18%</strong></div>
<div class="onboarding-review-row"><span>Muscle Mass</span><strong>38 kg</strong></div>
</div>

<div class="onboarding-section" style="border-bottom:none;padding-bottom:0">
<div class="onboarding-section-label">Assigned Plans</div>
<div class="onboarding-review-row"><span>Workout</span><strong>Push Pull Legs</strong></div>
<div class="onboarding-review-row"><span>Nutrition</span><strong>Protein Gain Plan</strong></div>
<div class="onboarding-review-row"><span>Coach</span><strong>Omar Al-Rashid</strong></div>
</div>

</div>
</div>`;

return `<div class="fade-in">
<div class="page-header"><div><h1>Member Onboarding</h1><p>Step ${s} of 4 — ${steps[s-1]}</p></div></div>
<div class="stepper">${stepperHtml}</div>
${body}
<div class="onboarding-footer">
<button class="btn btn-ghost" onclick="onboardingPrev()" ${s===1?'disabled style="opacity:.4;pointer-events:none"':''}>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
Back
</button>
<div style="display:flex;gap:8px">
${s===4?`<button class="btn btn-secondary" onclick="saveOnboardingDraft()">Save as Draft</button><button class="btn btn-primary" onclick="createOnboardingClient()">Create Member</button>`:`<button class="btn btn-ghost" onclick="saveOnboardingDraft()">Save as Draft</button><button class="btn btn-primary" onclick="onboardingNext()">Continue</button>`}
</div>
</div>
</div>`;
};

function onboardingNext(){if(onboardingStep<4)onboardingStep++;render()}
function onboardingPrev(){if(onboardingStep>1)onboardingStep--;render()}

function regenerateOnboardingLoginId(){
onboardingLoginId=generateFourDigitId();
const el=document.getElementById('ob_lid');
if(el)el.value=onboardingLoginId;
else render();
}

function saveOnboardingDraft(){
adminLaunchToast='Member saved as draft. Onboarding can be resumed anytime.';
onboardingStep=1;
onboardingLoginId=generateFourDigitId();
navigateTo('clients');
}

function createOnboardingClient(){
adminLaunchToast='Member created successfully. Workout and nutrition can now be assigned from their profile.';
onboardingStep=1;
onboardingLoginId=generateFourDigitId();
navigateTo('clients');
}
