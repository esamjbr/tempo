function shouldShowGymOwnerOnboarding(){
return ownerAccountState.isAuthenticated===false||(gymSetupState.subscriptionStatus==='active'&&gymSetupState.onboardingCompleted===false);
}

function renderGymOwnerOnboarding(){
if(ownerAccountState.isAuthenticated===false)return renderOwnerAccountGate();
const steps=['Gym Profile','Branding','Staff','Membership Plans','App Settings','Review & Launch'];
return `<div class="owner-onboarding">
<div class="owner-shell">
<div class="owner-top">
<img src="assets/tempo-symbol-color-dark.svg" alt="Tempo" class="brand-symbol" style="width:46px;height:46px;flex-shrink:0">
<div><strong style="font-size:.78rem;color:var(--primary);text-transform:uppercase;letter-spacing:.08em">Tempo</strong><h1>Set up your gym</h1><p>Complete these steps to launch your gym dashboard and member app.</p></div>
</div>
${gymOnboardingMessage?`<div class="owner-alert">${gymOnboardingMessage}</div>`:''}
${renderOnboardingStepper()}
<div class="owner-card">
${gymSetupState.currentStep===1?renderGymProfileStep():''}
${gymSetupState.currentStep===2?renderBrandingStep():''}
${gymSetupState.currentStep===3?renderStaffSetupStep():''}
${gymSetupState.currentStep===4?renderMembershipPlansStep():''}
${gymSetupState.currentStep===5?renderAppSettingsStep():''}
${gymSetupState.currentStep===6?renderReviewLaunchStep():''}
</div>
<div class="owner-actions">
<button class="btn btn-secondary" onclick="goToPreviousOnboardingStep()" ${gymSetupState.currentStep===1?'disabled style="opacity:.4;pointer-events:none"':''}>Back</button>
<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
${[3,4].includes(gymSetupState.currentStep)?'<button class="btn btn-ghost" onclick="goToNextOnboardingStep(true)">Skip for now</button>':''}
${gymSetupState.currentStep<6?'<button class="btn btn-primary" onclick="goToNextOnboardingStep()">Continue</button>':'<button class="btn btn-primary" onclick="launchGym()">Launch Gym</button>'}
</div>
</div>
</div>
</div>`;
}

function renderOwnerAccountGate(){
if(ownerAccountState.stage==='landing')return renderPublicLanding();
return `<div class="owner-onboarding">
<div class="owner-shell account-shell">
<div class="owner-top account-top">
<img src="assets/tempo-symbol-color-dark.svg" alt="Tempo" class="brand-symbol" style="width:46px;height:46px;flex-shrink:0">
<div><strong style="font-size:.78rem;color:var(--primary);text-transform:uppercase;letter-spacing:.08em">Tempo</strong><h1>${accountGateTitle()}</h1><p>${accountGateSubtitle()}</p></div>
</div>
${ownerAccountState.message?`<div class="owner-alert">${ownerAccountState.message}</div>`:''}
${ownerAccountState.stage==='welcome'?renderAccountWelcome():''}
${ownerAccountState.stage==='signup'?renderAccountForm('signup'):''}
${ownerAccountState.stage==='login'?renderAccountForm('login'):''}
${ownerAccountState.stage==='plans'?renderSubscriptionPlans('signup'):''}
</div>
</div>`;
}

function accountGateTitle(){
return {welcome:'Start your admin account',signup:'Create your account',login:'Sign in to your account',plans:'Choose your subscription'}[ownerAccountState.stage]||'Start your admin account';
}

function accountGateSubtitle(){
return {welcome:'Create a new gym workspace or sign in to continue to your dashboard.',signup:'Add your owner details first. The next step is choosing a subscription.',login:'Use your owner account to open the dashboard and manage your gym.',plans:'Pick a plan and add your payment method to activate the subscription.'}[ownerAccountState.stage]||'Create a new gym workspace or sign in to continue.';
}

function renderAccountWelcome(){
return `<div class="account-grid">
<div class="account-panel account-primary-panel">
<span class="account-kicker">New gym</span>
<h2>Create an account</h2>
<p>Start with an owner account, choose a subscription, then set up your gym profile, staff, member plans, and app branding.</p>
<button class="btn btn-primary btn-lg" onclick="showOwnerAccountStage('signup')">Sign Up</button>
</div>
<div class="account-panel">
<span class="account-kicker">Existing owner</span>
<h2>Already signed up?</h2>
<p>Sign in to open your dashboard. Subscription upgrades are available in settings whenever your gym grows.</p>
<button class="btn btn-secondary btn-lg" onclick="showOwnerAccountStage('login')">Login</button>
</div>
</div>`;
}

function renderPublicLanding(){
const plans=getSubscriptionPlans();
return `<div class="public-site">
<header class="public-nav">
<a class="public-brand" href="#home"><img src="assets/tempo-symbol-color-dark.svg" alt="Tempo" class="brand-symbol" style="width:36px;height:36px"><span><strong>Tempo</strong><small>by Optech</small></span></a>
<nav>
<a href="#home">Home</a>
<a href="#about">About</a>
<a href="#team">Who We Are</a>
<a href="#pricing">Subscriptions</a>
</nav>
<div class="public-nav-actions">
<button class="btn btn-ghost btn-sm" onclick="enterGuestTour()">Guest Tour</button>
<button class="btn btn-ghost btn-sm" onclick="showOwnerAccountStage('login')">Sign In</button>
<button class="btn btn-primary btn-sm" onclick="showOwnerAccountStage('signup')">Sign Up</button>
</div>
</header>
<main>
<section id="home" class="public-hero">
<div class="public-hero-copy">
<span class="account-kicker">Built for modern gyms</span>
<h1>Run memberships, coaching, nutrition, and client progress from one dashboard.</h1>
<p>Tempo connects gym owners, coaches, reception, and members in one organized system. Manage members, build programs, assign nutrition, track progress, and launch your branded gym experience.</p>
<div class="public-hero-actions">
<button class="btn btn-primary btn-lg" onclick="showOwnerAccountStage('signup')">Start Your Gym</button>
<button class="btn btn-secondary btn-lg" onclick="document.getElementById('pricing').scrollIntoView({behavior:'smooth'})">View Subscriptions</button>
</div>
</div>
<div class="product-preview" aria-label="Tempo admin dashboard preview">
<div class="preview-topbar"><span></span><span></span><span></span></div>
<div class="preview-grid">
<div class="preview-metric"><small>Active clients</small><strong>248</strong></div>
<div class="preview-metric"><small>Monthly revenue</small><strong>$12.8k</strong></div>
<div class="preview-metric"><small>Check-ins</small><strong>1,924</strong></div>
</div>
<div class="preview-chart">${[52,78,46,88,64,96,72].map(h=>`<span style="height:${h}%"></span>`).join('')}</div>
<div class="preview-list"><div><b>Sarah M.</b><span>Workout updated</span></div><div><b>Ali K.</b><span>Membership active</span></div><div><b>Maya R.</b><span>Nutrition assigned</span></div></div>
</div>
</section>
<section id="guest" class="public-section">
<div class="public-section-head"><span class="account-kicker">Guest Preview</span><h2>See what you can do before subscribing.</h2><p>Explore the core workflows gym teams use daily, all in one dashboard.</p></div>
<div class="public-feature-grid">
<div><strong>Owner view</strong><span>Full control of settings, staff, plans, and app branding.</span></div>
<div><strong>Coach view</strong><span>Assign workouts and nutrition, track client progress, and review histories.</span></div>
<div><strong>Reception view</strong><span>Quickly add new clients and manage basic member details.</span></div>
<div><strong>Client management</strong><span>Track statuses, memberships, check-ins, and completion rates.</span></div>
<div><strong>Programs & nutrition</strong><span>Build plans and assign them to members in seconds.</span></div>
<div><strong>Performance insights</strong><span>Leaderboards and summaries to spotlight progress.</span></div>
</div>
</section>
<section id="about" class="public-section">
<div class="public-section-head"><span class="account-kicker">About</span><h2>A full operating system for gym owners.</h2><p>Real gyms need more than a dashboard. They need a flow that starts with subscription, moves into setup, and gives owners control after launch.</p></div>
<div class="public-feature-grid">
<div><strong>Owner admin</strong><span>Clients, plans, programs, staff, branding, and broadcasts in one place.</span></div>
<div><strong>Member experience</strong><span>Workout tracking, nutrition plans, check-ins, and leaderboards for engagement.</span></div>
<div><strong>Launch flow</strong><span>Subscribe first, configure your gym, then enter the dashboard ready to operate.</span></div>
</div>
</section>
<section id="team" class="public-section public-split">
<div><span class="account-kicker">Who We Are</span><h2>Made for owners who run busy fitness businesses.</h2></div>
<p>Tempo is built by Optech around real gym workflows: fast onboarding, clear subscriptions, staff-ready setup, and member tools that do not require complicated training.</p>
</section>
<section id="pricing" class="public-section">
<div class="public-section-head"><span class="account-kicker">Subscriptions</span><h2>Choose your plan before setup.</h2><p>Pick a subscription, create your account, then set up your gym profile and app settings.</p></div>
<div class="subscription-grid public-pricing">${plans.map(plan=>`<div class="subscription-card ${ownerAccountState.selectedPlan===plan.id?'selected':''}">
<div class="subscription-head"><span>${plan.name}</span>${plan.recommended?'<strong>Recommended</strong>':''}</div>
<div class="subscription-price">${plan.price}<small>/month</small></div>
<p>${plan.description}</p>
<ul>${plan.features.map(f=>`<li>${f}</li>`).join('')}</ul>
<button class="btn ${plan.recommended?'btn-primary':'btn-secondary'}" onclick="startSignupWithPlan('${plan.id}')">Start with ${plan.name}</button>
</div>`).join('')}</div>
</section>
</main>
</div>`;
}

function renderAccountForm(mode){
const isSignup=mode==='signup';
return `<div class="account-card">
<div class="owner-section-head"><h2>${isSignup?'Owner details':'Welcome back'}</h2><p>${isSignup?'These details create the main owner account.':'Enter your account details to continue.'}</p></div>
<div class="form-row">
${isSignup?'<div class="form-group"><label class="form-label">Full Name</label><input id="ownerName" class="form-input" placeholder="Omar Al-Rashid"/></div>':''}
<div class="form-group"><label class="form-label">Email</label><input id="ownerEmail" class="form-input" type="email" value="${ownerAccountState.accountEmail}" placeholder="owner@gym.com"/></div>
</div>
<div class="form-row" style="margin-top:16px">
${isSignup?'<div class="form-group"><label class="form-label">Phone</label><input id="ownerPhone" class="form-input" placeholder="+962 7XX XXX XXX"/></div>':''}
<div class="form-group"><label class="form-label">Password</label><input id="ownerPassword" class="form-input" type="password" placeholder="Enter password"/></div>
</div>
${isSignup?'':`<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Role</label><select id="ownerRole" class="form-select"><option value="owner" ${ownerAccountState.userRole==='owner'?'selected':''}>Owner</option><option value="coach" ${ownerAccountState.userRole==='coach'?'selected':''}>Coach</option><option value="reception" ${ownerAccountState.userRole==='reception'?'selected':''}>Reception</option></select></div></div>`}
<div class="account-actions">
<button class="btn btn-ghost" onclick="showOwnerAccountStage('landing')">Back</button>
<button class="btn btn-primary" onclick="${isSignup?'submitOwnerSignup()':'submitOwnerLogin()'}">${isSignup?'Continue to Plans':'Login'}</button>
</div>
</div>`;
}

function renderSubscriptionPlans(context){
const plans=getSubscriptionPlans();
const backAction=context==='settings'?'cancelSubscriptionUpgrade()':"showOwnerAccountStage('signup')";
const confirmAction=context==='settings'?'confirmSubscriptionUpgrade()':'completeSubscriptionCheckout()';
return `<div class="subscription-grid">${plans.map(plan=>`<button class="subscription-card ${ownerAccountState.selectedPlan===plan.id?'selected':''}" onclick="selectSubscriptionPlan('${plan.id}')">
<div class="subscription-head"><span>${plan.name}</span>${plan.recommended?'<strong>Recommended</strong>':''}</div>
<div class="subscription-price">${plan.price}<small>/month</small></div>
<p>${plan.description}</p>
<ul>${plan.features.map(f=>`<li>${f}</li>`).join('')}</ul>
</button>`).join('')}</div>
${renderPaymentMethodForm()}
<div class="owner-actions account-plan-actions">
<button class="btn btn-secondary" onclick="${backAction}">Back</button>
<button class="btn btn-primary" onclick="${confirmAction}">${context==='settings'?'Pay and Upgrade':'Pay and Set Up Gym'}</button>
</div>`;
}

function renderPaymentMethodForm(){
const methods=[
['visa','Visa'],
['mastercard','Mastercard'],
['paypal','PayPal']
];
const isPaypal=ownerAccountState.paymentMethod==='paypal';
return `<div class="payment-card">
<div class="owner-section-head"><h2>Payment Method</h2><p>Add billing details to activate your subscription. This demo does not process real payments.</p></div>
<div class="payment-methods">${methods.map(m=>`<button class="payment-method ${ownerAccountState.paymentMethod===m[0]?'selected':''}" onclick="selectPaymentMethod('${m[0]}')"><span>${m[1]}</span></button>`).join('')}</div>
${isPaypal?`<div class="form-row payment-fields">
<div class="form-group"><label class="form-label">PayPal Email</label><input id="paypalEmail" class="form-input" type="email" value="${ownerAccountState.accountEmail}" placeholder="billing@gym.com"/></div>
<div class="form-group"><label class="form-label">Billing Name</label><input id="billingName" class="form-input" placeholder="Omar Al-Rashid"/></div>
</div>`:`<div class="payment-fields">
<div class="form-group"><label class="form-label">Name on Card</label><input id="cardName" class="form-input" placeholder="Omar Al-Rashid"/></div>
<div class="form-group" style="margin-top:16px"><label class="form-label">Card Number</label><input id="cardNumber" class="form-input" inputmode="numeric" placeholder="${ownerAccountState.paymentMethod==='visa'?'4242 4242 4242 4242':'5555 5555 5555 4444'}"/></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Expiry Date</label><input id="cardExpiry" class="form-input" placeholder="MM / YY"/></div><div class="form-group"><label class="form-label">CVC</label><input id="cardCvc" class="form-input" inputmode="numeric" placeholder="123"/></div></div>
</div>`}
</div>`;
}

function getSubscriptionPlans(){
return [
{id:'starter',name:'Starter',price:'$29',description:'For small gyms getting their first admin system online.',features:['1 admin account','Up to 100 active clients','Workout and nutrition tools'],recommended:false},
{id:'pro',name:'Pro',price:'$79',description:'For growing gyms that need staff, plans, and member engagement.',features:['5 staff accounts','Up to 500 active clients','Leaderboard and broadcasts'],recommended:true},
{id:'scale',name:'Scale',price:'$149',description:'For busy gyms with multiple teams and higher client volume.',features:['Unlimited staff','Unlimited active clients','Priority onboarding support'],recommended:false}
];
}

function showOwnerAccountStage(stage){
ownerAccountState.stage=stage;
ownerAccountState.message='';
render();
}

function startSignupWithPlan(planId){
ownerAccountState.selectedPlan=planId;
showOwnerAccountStage('signup');
}

function submitOwnerSignup(){
const email=document.getElementById('ownerEmail');
const password=document.getElementById('ownerPassword');
if(!email.value.trim()||!password.value.trim()){ownerAccountState.message='Email and password are required to create your account.';render();return}
ownerAccountState.accountEmail=email.value.trim();
ownerAccountState.userRole='owner';
ownerAccountState.stage='plans';
ownerAccountState.message='';
render();
}

function submitOwnerLogin(){
const email=document.getElementById('ownerEmail');
const password=document.getElementById('ownerPassword');
const role=document.getElementById('ownerRole');
if(!email.value.trim()||!password.value.trim()){ownerAccountState.message='Email and password are required to login.';render();return}
ownerAccountState.accountEmail=email.value.trim();
ownerAccountState.userRole=role&&role.value?role.value:'owner';
ownerAccountState.isAuthenticated=true;
gymSetupState.subscriptionStatus='active';
gymSetupState.subscriptionPlan=gymSetupState.subscriptionPlan||'starter';
gymSetupState.gymStatus='Active';
gymSetupState.onboardingCompleted=true;
if(!gymSetupState.inviteCode)generateInviteCode();
adminLaunchToast='Welcome back. You are signed in.';
showAdminDashboard();
currentPage=ownerAccountState.userRole==='reception'?'clients':'overview';
render();
}

function selectSubscriptionPlan(planId){
ownerAccountState.selectedPlan=planId;
render();
}

function selectPaymentMethod(method){
ownerAccountState.paymentMethod=method;
ownerAccountState.message='';
render();
}

function completeSubscriptionCheckout(){
if(!validatePaymentMethod())return;
subscribeAndStartSetup();
}

function validatePaymentMethod(){
if(ownerAccountState.paymentMethod==='paypal'){
const email=document.getElementById('paypalEmail');
const billingName=document.getElementById('billingName');
if(!email.value.trim()||!billingName.value.trim()){ownerAccountState.message='PayPal email and billing name are required.';render();return false}
return true;
}
const required=['cardName','cardNumber','cardExpiry','cardCvc'].map(id=>document.getElementById(id));
if(required.some(field=>!field||!field.value.trim())){ownerAccountState.message='Please enter the card name, card number, expiry date, and CVC.';render();return false}
return true;
}

function subscribeAndStartSetup(){
ownerAccountState.isAuthenticated=true;
gymSetupState.subscriptionStatus='active';
gymSetupState.subscriptionPlan=ownerAccountState.selectedPlan;
gymSetupState.gymStatus='PendingOnboarding';
gymSetupState.onboardingCompleted=false;
gymSetupState.currentStep=1;
gymOnboardingMessage='';
render();
}

function renderOnboardingStepper(){
const steps=['Gym Profile','Branding','Staff','Membership Plans','App Settings','Review & Launch'];
return `<div class="owner-stepper">${steps.map((label,i)=>{
const n=i+1;
const cls=n<gymSetupState.currentStep?'done':n===gymSetupState.currentStep?'active':'';
return `<div class="owner-step ${cls}"><div class="owner-step-dot">${n<gymSetupState.currentStep?'&#10003;':n}</div><span>${label}</span></div>`;
}).join('')}</div>`;
}

function renderGymProfileStep(){
const g=gymSetupState.gymProfile;
return `<div><div class="owner-section-head"><h2>Gym Profile</h2><p>Tell us the basic identity of your gym.</p></div>
<div class="form-row"><div class="form-group"><label class="form-label">Gym Name</label><input class="form-input" value="${g.name}" oninput="updateGymProfileField('name',this.value)" placeholder="Your Gym Name"/></div><div class="form-group"><label class="form-label">Business Phone</label><input class="form-input" value="${g.businessPhone}" oninput="updateGymProfileField('businessPhone',this.value)" placeholder="+962 7XX XXX XXX"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Business Email</label><input class="form-input" value="${g.businessEmail}" oninput="updateGymProfileField('businessEmail',this.value)" placeholder="owner@gym.com"/></div><div class="form-group"><label class="form-label">Address</label><input class="form-input" value="${g.address}" oninput="updateGymProfileField('address',this.value)" placeholder="Street and building"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">City</label><input class="form-input" value="${g.city}" oninput="updateGymProfileField('city',this.value)" placeholder="Amman"/></div><div class="form-group"><label class="form-label">Country</label><input class="form-input" value="${g.country}" oninput="updateGymProfileField('country',this.value)" placeholder="Jordan"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Website optional</label><input class="form-input" value="${g.website}" oninput="updateGymProfileField('website',this.value)" placeholder="https://gym.com"/></div><div class="form-group"><label class="form-label">Instagram optional</label><input class="form-input" value="${g.instagram}" oninput="updateGymProfileField('instagram',this.value)" placeholder="@gymhandle"/></div></div>
</div>`;
}

function renderBrandingStep(){
const b=gymSetupState.branding;
return `<div class="owner-two-col"><div><div class="owner-section-head"><h2>Branding</h2><p>Customize how the member app looks.</p></div>
<div class="form-group"><label class="form-label">Logo</label><label class="owner-upload"><input type="file" accept="image/*" onchange="updateBrandingLogo(this)"/><span>${b.logoPreview?'Logo selected':'Choose logo placeholder'}</span></label></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Primary Color</label><input class="form-input" type="color" value="${b.primaryColor}" oninput="updateBrandingField('primaryColor',this.value)"/></div><div class="form-group"><label class="form-label">Secondary Color</label><input class="form-input" type="color" value="${b.secondaryColor}" oninput="updateBrandingField('secondaryColor',this.value)"/></div><div class="form-group"><label class="form-label">Accent Color</label><input class="form-input" type="color" value="${b.accentColor}" oninput="updateBrandingField('accentColor',this.value)"/></div></div>
</div>${renderBrandingPreview()}</div>`;
}

function renderBrandingPreview(){
const b=gymSetupState.branding;
const g=gymSetupState.gymProfile;
const initials=gymInitials();
return `<div class="mobile-preview" style="--preview-primary:${b.primaryColor};--preview-secondary:${b.secondaryColor};--preview-accent:${b.accentColor}">
<div class="mobile-preview-top"><div class="mobile-logo">${b.logoPreview||initials}</div><div><strong>${g.name||'Your Gym'}</strong><span>Member App</span></div></div>
<button class="mobile-login">Login</button>
<div class="mobile-home-card"><strong>Today</strong><span>Workout and meal plan ready</span></div>
<div class="mobile-bottom"><span class="active">Home</span><span>Train</span><span>Meals</span></div>
</div>`;
}

function renderStaffSetupStep(){
ensureDefaultStaff();
return `<div><div class="owner-section-head"><h2>Staff Setup</h2><p>Add initial staff accounts. This step is optional.</p></div>
<div class="owner-list">${gymSetupState.staff.map((s,i)=>`<div class="owner-list-row"><div><strong>${s.name}</strong><span>${s.contact} · ${s.role}</span></div><button class="btn btn-ghost btn-sm" onclick="removeStaffMember(${i})">Remove</button></div>`).join('')}</div>
<div class="owner-subform"><div class="form-row"><div class="form-group"><label class="form-label">Full Name</label><input id="staffName" class="form-input" placeholder="Coach name"/></div><div class="form-group"><label class="form-label">Email or Phone</label><input id="staffContact" class="form-input" placeholder="coach@gym.com"/></div><div class="form-group"><label class="form-label">Role</label><select id="staffRole" class="form-select"><option>Owner</option><option>Admin</option><option>Coach</option><option>Reception</option></select></div></div><button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="addStaffMember()">Add Staff</button></div>
</div>`;
}

function renderMembershipPlansStep(){
ensureDefaultMembershipPlans();
return `<div><div class="owner-section-head"><h2>Membership Plans</h2><p>Define plans sold to gym members. At least one is recommended.</p></div>
<div class="owner-list">${gymSetupState.membershipPlans.map((p,i)=>`<div class="owner-list-row"><div><strong>${p.name}</strong><span>${p.price} JOD · ${p.duration} · ${p.description}</span></div><button class="btn btn-ghost btn-sm" onclick="deleteMembershipPlan(${i})">Delete</button></div>`).join('')}</div>
<div class="owner-subform"><div class="form-row"><div class="form-group"><label class="form-label">Plan Name</label><input id="planName" class="form-input" placeholder="Monthly Membership"/></div><div class="form-group"><label class="form-label">Price</label><input id="planPrice" class="form-input" type="number" placeholder="35"/></div><div class="form-group"><label class="form-label">Duration</label><select id="planDuration" class="form-select"><option>Monthly</option><option>3 Months</option><option>6 Months</option><option>Annual</option><option>Personal Training</option><option>Nutrition Coaching</option></select></div></div><div class="form-group" style="margin-top:16px"><label class="form-label">Description</label><input id="planDescription" class="form-input" placeholder="Access to gym floor and member app"/></div><button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="addMembershipPlan()">Add Plan</button></div>
</div>`;
}

function renderAppSettingsStep(){
const settings=[
['qrCheckInEnabled','QR Check-in','Members can check in using a QR code.'],
['workoutTrackingEnabled','Workout Tracking','Members can log sets, reps, and weights.'],
['nutritionEnabled','Nutrition Tracking','Members can track assigned meal plans.'],
['leaderboardEnabled','Leaderboard','Show top lifters and attendance rankings.'],
['notificationsEnabled','Notifications','Send workout, nutrition, and gym updates.']
];
return `<div><div class="owner-section-head"><h2>App Settings</h2><p>Choose enabled member app features.</p></div><div class="settings-grid">${settings.map(s=>`<label class="owner-toggle-row"><div><strong>${s[1]}</strong><span>${s[2]}</span></div><input type="checkbox" ${gymSetupState.appSettings[s[0]]?'checked':''} onchange="toggleAppSetting('${s[0]}')"/></label>`).join('')}</div></div>`;
}

function renderReviewLaunchStep(){
const g=gymSetupState.gymProfile;
const enabled=Object.entries(gymSetupState.appSettings).filter(i=>i[1]).map(i=>settingLabel(i[0]));
return `<div class="owner-two-col"><div><div class="owner-section-head"><h2>Review & Launch</h2><p>Review your setup before activating your gym.</p></div>
<div class="review-panel"><div>Gym Profile</div><strong>${g.name||'Unnamed Gym'}</strong><span>${g.businessEmail||'No email'} · ${g.city||'No city'}, ${g.country||'No country'}</span></div>
<div class="review-panel"><div>Client Invite Code</div><strong>${gymSetupState.inviteCode||generateInviteCode()}</strong><span>Share this code with new clients to join.</span></div>
<div class="review-panel"><div>Staff Accounts</div><strong>${gymSetupState.staff.length} staff</strong><span>${gymSetupState.staff.map(s=>s.name).join(', ')||'No staff added'}</span></div>
<div class="review-panel"><div>Membership Plans</div><strong>${gymSetupState.membershipPlans.length} plans</strong><span>${gymSetupState.membershipPlans.map(p=>p.name).join(', ')||'No plans added'}</span></div>
<div class="review-panel"><div>Enabled Features</div><strong>${enabled.length} enabled</strong><span>${enabled.join(', ')}</span></div>
</div><div class="launch-card">${renderBrandingPreview()}${renderGymCheckInQrCard('setup')}<div class="review-panel"><div>Subscription</div><strong>${gymSetupState.subscriptionStatus}</strong><span>Status: ${gymSetupState.gymStatus}</span></div></div></div>`;
}

function goToNextOnboardingStep(skip){
gymOnboardingMessage='';
if(!skip&&gymSetupState.currentStep===1&&!validateGymProfile())return;
if(gymSetupState.currentStep<6)gymSetupState.currentStep++;
if(gymSetupState.currentStep===6&&!gymSetupState.inviteCode)generateInviteCode();
render();
}

function goToPreviousOnboardingStep(){
gymOnboardingMessage='';
if(gymSetupState.currentStep>1)gymSetupState.currentStep--;
render();
}

function updateGymProfileField(field,value){
gymSetupState.gymProfile[field]=value;
}

function updateBrandingField(field,value){
gymSetupState.branding[field]=value;
render();
}

function updateBrandingLogo(input){
gymSetupState.branding.logoPreview=input.files&&input.files[0]?gymInitials():'';
render();
}

function addStaffMember(){
const name=document.getElementById('staffName');
const contact=document.getElementById('staffContact');
const role=document.getElementById('staffRole');
if(!name.value.trim()||!contact.value.trim()||!role.value){gymOnboardingMessage='Staff name, contact, and role are required when adding staff.';render();return}
gymSetupState.staff.push({name:name.value.trim(),contact:contact.value.trim(),role:role.value});
gymOnboardingMessage='';
render();
}

function removeStaffMember(index){
gymSetupState.staff.splice(index,1);
render();
}

function addMembershipPlan(){
const name=document.getElementById('planName');
const price=document.getElementById('planPrice');
const duration=document.getElementById('planDuration');
const description=document.getElementById('planDescription');
if(!name.value.trim()){gymOnboardingMessage='Plan name is required when adding a plan.';render();return}
gymSetupState.membershipPlans.push({name:name.value.trim(),price:price.value||0,duration:duration.value,description:description.value||'Member plan'});
gymOnboardingMessage='';
render();
}

function deleteMembershipPlan(index){
gymSetupState.membershipPlans.splice(index,1);
render();
}

function toggleAppSetting(key){
gymSetupState.appSettings[key]=!gymSetupState.appSettings[key];
}

function generateInviteCode(){
const prefix=gymInitials();
const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let code='';
for(let i=0;i<4;i++)code+=chars[Math.floor(Math.random()*chars.length)];
gymSetupState.inviteCode=`${prefix}-${code}`;
return gymSetupState.inviteCode;
}

function generateCheckInToken(){
const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let code='';
for(let i=0;i<6;i++)code+=chars[Math.floor(Math.random()*chars.length)];
gymSetupState.checkInToken=code;
return gymSetupState.checkInToken;
}

function regenerateCheckInQr(){
generateCheckInToken();
render();
}

function getGymCheckInPayload(){
const g=gymSetupState.gymProfile;
if(!gymSetupState.checkInToken)generateCheckInToken();
return JSON.stringify({
app:'Tempo',
type:'member-checkin',
gym:g.name||'Your Gym',
city:g.city||'Amman',
token:gymSetupState.checkInToken
});
}

function getGymCheckInQrUrl(){
return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(getGymCheckInPayload())}`;
}

function renderGymCheckInQrCard(context){
const g=gymSetupState.gymProfile;
const qrUrl=getGymCheckInQrUrl();
const title='Client Check-in QR';
const text=context==='overview'
?'Print this QR and place it at reception. Members scan it to check in via the Tempo app.'
:'This QR is for member check-in (not the invite code). It will also appear on your dashboard home after launch.';
return `<div class="invite-qr-card">
<div class="invite-qr-head"><div><span>${title}</span><strong>${g.name||'Your Gym'}</strong></div><small>Scan to check in</small></div>
<div class="invite-qr-wrap"><img src="${qrUrl}" alt="QR code for member check-in at ${g.name||'your gym'}"/></div>
<p>${text}</p>
<div class="owner-actions" style="justify-content:flex-start">
<a class="btn btn-secondary" href="${qrUrl}" download="${(g.name||'gym').replace(/\s+/g,'-').toLowerCase()}-checkin-qr.png">Download QR</a>
</div>
</div>`;
}

function launchGym(){
if(!gymSetupState.inviteCode)generateInviteCode();
gymSetupState.gymStatus='Active';
gymSetupState.onboardingCompleted=true;
gymSetupState.currentStep=1;
adminLaunchToast='Your gym is live.';
showAdminDashboard();
currentPage='overview';
render();
}

function showAdminDashboard(){
preAdminRoot.style.display='none';
adminShell.style.display='flex';
applyGymBrandingToAdmin();
applyRoleAccess();
}

function enterGuestTour(){
ownerAccountState.isAuthenticated=true;
ownerAccountState.userRole='guest';
gymSetupState.subscriptionStatus='active';
gymSetupState.subscriptionPlan=gymSetupState.subscriptionPlan||'starter';
gymSetupState.gymStatus='Active';
gymSetupState.onboardingCompleted=true;
adminLaunchToast='Welcome to the guest tour.';
showAdminDashboard();
currentPage='overview';
render();
}

function validateGymProfile(){
const g=gymSetupState.gymProfile;
const missing=['name','businessPhone','businessEmail','city','country'].filter(k=>!g[k].trim());
if(missing.length){gymOnboardingMessage='Please fill gym name, business phone, business email, city, and country.';render();return false}
return true;
}

function ensureDefaultStaff(){
if(!gymSetupState.staff.length)gymSetupState.staff.push({name:'Ahmad Owner',contact:'owner@yourgym.com',role:'Owner'});
}

function ensureDefaultMembershipPlans(){
if(!gymSetupState.membershipPlans.length){
gymSetupState.membershipPlans.push(
{name:'Monthly Membership',price:35,duration:'Monthly',description:'Standard monthly gym access'},
{name:'3 Month Membership',price:90,duration:'3 Months',description:'Quarterly membership package'},
{name:'Annual Membership',price:300,duration:'Annual',description:'Full year membership'}
);
}
}

function gymInitials(){
const name=gymSetupState.gymProfile.name||'Your Gym';
return name.split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase()||'GY';
}

function settingLabel(key){
return {qrCheckInEnabled:'QR Check-in',workoutTrackingEnabled:'Workout Tracking',nutritionEnabled:'Nutrition Tracking',leaderboardEnabled:'Leaderboard',notificationsEnabled:'Notifications'}[key]||key;
}

function applyGymBrandingToAdmin(){
if(gymSetupState.onboardingCompleted){
const name=gymSetupState.gymProfile.name;
if(name){
document.querySelectorAll('.header-gym-name').forEach(e=>e.textContent=name);
}
}
}
