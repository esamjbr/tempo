/* Core navigation */
let currentPage='overview';
const ownerAccountState={
stage:'landing',
isAuthenticated:false,
selectedPlan:'pro',
paymentMethod:'visa',
message:'',
accountEmail:'',
userRole:'owner'
};
const gymSetupState={
subscriptionStatus:'none',
subscriptionPlan:'',
gymStatus:'PendingOnboarding',
onboardingCompleted:false,
currentStep:1,
gymProfile:{
name:'',
businessPhone:'',
businessEmail:'',
address:'',
city:'',
country:'',
website:'',
instagram:''
},
branding:{
logoPreview:'',
primaryColor:'#ff7a1a',
secondaryColor:'#1f2937',
accentColor:'#22c55e'
},
staff:[],
membershipPlans:[],
appSettings:{
qrCheckInEnabled:true,
workoutTrackingEnabled:true,
nutritionEnabled:true,
leaderboardEnabled:true,
notificationsEnabled:true
},
inviteCode:'',
checkInToken:''
};
let gymOnboardingMessage='';
let adminLaunchToast='';
let onboardingStep=1;
let onboardingLoginId=generateFourDigitId();
let nutritionBuilderStep=1;
let nutritionBuilderPlanName='Custom Nutrition Plan';
let nutritionBuilderTargets={calories:2400,protein:180,carbs:260,fats:75};
let nutritionBuilderCategories=[
{name:'Breakfast',options:[]},
{name:'Lunch',options:[]},
{name:'Snack',options:[]},
{name:'Dinner',options:[]}
];
let workoutBuilderStep=1;
let workoutBuilderProgramName='Custom Workout Program';
let workoutBuilderDays=['Day 1'];
let workoutBuilderExercises=[];
let workoutBuilderActiveDay='Day 1';
let workoutAddExerciseModal=false;
let workoutsFilter='All';
let exerciseLibraryModal=false;
let exerciseLibrarySearch='';
let selectedClient=null;
let clientDetailTab='tab-overview';
let clientActionPanel=null;
let clientActionMessage='';
let clientNotesById={};
let settingsUpgradeMode=false;
let settingsNotificationLog=[];
let settingsNotificationMessage='';
let leaderboardType='lifters';
let leaderboardTime='month';
let leaderboardLiftFocus='total';
let nutritionFilter='All';
let reportsTab='performance';
const mc=document.getElementById('mainContent');
const preAdminRoot=document.getElementById('preAdminRoot');
const adminShell=document.getElementById('adminShell');
const sidebar=document.getElementById('sidebar');
const overlay=document.getElementById('sidebarOverlay');

document.getElementById('menuToggle').onclick=()=>{sidebar.classList.add('open');overlay.classList.add('show')};
document.getElementById('sidebarClose').onclick=closeSidebar;
overlay.onclick=closeSidebar;
function closeSidebar(){sidebar.classList.remove('open');overlay.classList.remove('show')}

document.querySelectorAll('.nav-link').forEach(l=>{
l.onclick=e=>{e.preventDefault();navigateTo(l.dataset.page)}
});

function navigateTo(page,data){
if(!canAccessPage(page)){
adminLaunchToast=`Access restricted for ${roleLabel(getUserRole())} accounts.`;
render();
return;
}
currentPage=page;
if(data){
selectedClient=data;
if(page==='client-detail'){
clientDetailTab='tab-overview';
clientActionPanel=null;
clientActionMessage='';
}
}
const navPage={ 'workout-builder':'workouts','nutrition-builder':'nutrition','client-detail':'clients' }[page]||page;
document.querySelectorAll('.nav-link').forEach(l=>{
const active=l.dataset.page===navPage;
l.classList.toggle('is-active',active);
if(active)l.setAttribute('aria-current','page');
else l.removeAttribute('aria-current');
});
closeSidebar();
render();
window.scrollTo(0,0);
mc.scrollTop=0;
}

function render(){
if(adminLaunchToast){showToast(adminLaunchToast);adminLaunchToast='';}
if(shouldShowGymOwnerOnboarding()){
adminShell.style.display='none';
preAdminRoot.style.display='block';
preAdminRoot.innerHTML=renderGymOwnerOnboarding();
return;
}
showAdminDashboard();
const p=pages[currentPage];
mc.innerHTML=p?p():'<div class="empty-state"><h3>Page not found</h3></div>';
}

function showToast(msg,type='success'){
const stack=document.getElementById('toastStack');
if(!stack||!msg)return;
const el=document.createElement('div');
el.className=`app-toast app-toast-${type}`;
el.setAttribute('role','status');
el.innerHTML=`<span>${msg}</span>`;
stack.appendChild(el);
requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('show')));
setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.remove(),300);},3500);
}

function statusBadge(s){
const m={Active:'badge-active','Pending Setup':'badge-pending',Inactive:'badge-inactive','Expiring Soon':'badge-danger'};
return `<span class="badge ${m[s]||'badge-inactive'}">${s}</span>`;
}

function generateFourDigitId(){
let id;
do{id=String(Math.floor(1000+Math.random()*9000))}
while(typeof CLIENTS!=='undefined'&&CLIENTS.some(c=>c.loginId===id||c.id===id));
return id;
}

function getUserRole(){
return ownerAccountState.userRole||'owner';
}

function roleLabel(role){
return {owner:'Owner',coach:'Coach',reception:'Reception',guest:'Guest'}[role]||'Owner';
}

function canAccessPage(page){
const role=getUserRole();
if(role==='owner')return true;
if(role==='coach')return !['settings','staff'].includes(page);
if(role==='reception')return ['clients','onboarding'].includes(page);
if(role==='guest')return ['overview','clients','client-detail','workouts','nutrition','reports','leaderboard'].includes(page);
return true;
}

function applyRoleAccess(){
const role=getUserRole();
const allowedByRole={
owner:null,
coach:['overview','clients','workouts','exercises','nutrition','reports','onboarding'],
reception:['clients','onboarding'],
guest:['overview','clients','workouts','nutrition','reports']
};
const allowed=allowedByRole[role];
document.querySelectorAll('.nav-link').forEach(link=>{
if(!allowed){
link.style.display='';
return;
}
link.style.display=allowed.includes(link.dataset.page)?'':'none';
});
const headerAdd=document.getElementById('headerAddClient');
if(headerAdd){
headerAdd.style.display=['owner','reception'].includes(role)?'':'none';
}
if(role==='reception'&&!allowed.includes(currentPage))currentPage='clients';
if(role==='guest'&&!allowed.includes(currentPage))currentPage='overview';
}

const pages={};
