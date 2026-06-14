pages.settings=()=>{
const role=getUserRole();
if(role!=='owner'){
return `<div class="fade-in">
<div class="page-header"><div><h1>Settings</h1><p>Manage gym profile, app preferences, and client broadcasts.</p></div></div>
<div class="card"><div class="card-body"><h3>Access restricted</h3><p>Only owners can change gym settings.</p></div></div>
</div>`;
}
const g=gymSetupState.gymProfile;
const currentPlan=getCurrentSubscriptionPlan();
return `
<div class="fade-in">
<div class="page-header"><div><h1>Settings</h1><p>Manage gym profile, app preferences, and client broadcasts.</p></div></div>
${settingsNotificationMessage?`<div class="action-toast">${settingsNotificationMessage}</div>`:''}
<div class="settings-section">
<h3>Subscription</h3>
${settingsUpgradeMode?`<div class="card"><div class="card-body">${renderSubscriptionPlans('settings')}</div></div>`:`<div class="settings-grid">
<div class="card"><div class="card-body">
<div class="subscription-summary">
<div><span class="account-kicker">Current plan</span><h2>${currentPlan.name}</h2><p>${currentPlan.description}</p></div>
<div class="subscription-price compact">${currentPlan.price}<small>/month</small></div>
</div>
<div class="subscription-feature-row">${currentPlan.features.map(f=>`<span>${f}</span>`).join('')}</div>
<button class="btn btn-primary" style="margin-top:18px" onclick="openSubscriptionUpgrade()">Upgrade Subscription</button>
</div></div>
<div class="card"><div class="card-body">
<div class="review-panel"><div>Status</div><strong>${gymSetupState.subscriptionStatus||'None'}</strong><span>Account: ${ownerAccountState.accountEmail}</span></div>
<div class="review-panel" style="margin-top:12px"><div>Billing</div><strong>Monthly</strong><span>Plan changes apply immediately in this demo.</span></div>
</div></div>
</div>`}
</div>
<div class="settings-section">
<h3>Gym Profile</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
<div class="form-row"><div class="form-group"><label class="form-label">Gym Name</label><input class="form-input" value="${g.name||'Your Gym'}" oninput="updateGymProfileField('name',this.value)"/></div><div class="form-group"><label class="form-label">Invite Code</label><input class="form-input" value="${gymSetupState.inviteCode||''}" readonly/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Phone</label><input class="form-input" value="${g.businessPhone||''}" oninput="updateGymProfileField('businessPhone',this.value)"/></div><div class="form-group"><label class="form-label">Email</label><input class="form-input" value="${g.businessEmail||''}" oninput="updateGymProfileField('businessEmail',this.value)"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Address</label><input class="form-input" value="${g.address||'Mecca Street'}" oninput="updateGymProfileField('address',this.value)"/></div><div class="form-group"><label class="form-label">City</label><input class="form-input" value="${g.city||'Amman'}" oninput="updateGymProfileField('city',this.value)"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Country</label><input class="form-input" value="${g.country||'Jordan'}" oninput="updateGymProfileField('country',this.value)"/></div><div class="form-group"><label class="form-label">Website</label><input class="form-input" value="${g.website||'https://gym.com'}" oninput="updateGymProfileField('website',this.value)"/></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Instagram</label><input class="form-input" value="${g.instagram||'@gymhandle'}" oninput="updateGymProfileField('instagram',this.value)"/></div></div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Member App Settings</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
<div class="settings-grid">${Object.entries(gymSetupState.appSettings).map(([key,val])=>`<label class="owner-toggle-row" style="margin-bottom:12px"><div><strong>${settingLabel(key)}</strong><span>Control this feature in the member app.</span></div><input type="checkbox" ${val?'checked':''} onchange="toggleAppSetting('${key}')"/></label>`).join('')}</div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Staff</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
<p style="color:var(--muted);font-size:.88rem;margin-bottom:14px">Staff accounts — coaches, reception, and admins — are managed on the dedicated Staff page.</p>
<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
<button class="btn btn-secondary" onclick="navigateTo('staff')">Manage Staff</button>
<span style="font-size:.82rem;color:var(--muted)">${gymSetupState.staff.length} staff member${gymSetupState.staff.length!==1?'s':''} added</span>
</div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Membership Plans</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
<div class="owner-list">${gymSetupState.membershipPlans.map((p,i)=>`<div class="owner-list-row"><div><strong>${p.name}</strong><span>${p.price} JOD · ${p.duration} · ${p.description}</span></div><button class="btn btn-ghost btn-sm" onclick="deleteMembershipPlan(${i})">Delete</button></div>`).join('')||'<div class="empty-state" style="padding:20px"><h3>No plans yet</h3><p>Create at least one membership plan.</p></div>'}</div>
<div class="owner-subform"><div class="form-row"><div class="form-group"><label class="form-label">Plan Name</label><input id="planName" class="form-input" placeholder="Monthly Membership"/></div><div class="form-group"><label class="form-label">Price</label><input id="planPrice" class="form-input" type="number" placeholder="35"/></div><div class="form-group"><label class="form-label">Duration</label><select id="planDuration" class="form-select"><option>Monthly</option><option>3 Months</option><option>6 Months</option><option>Annual</option><option>Personal Training</option><option>Nutrition Coaching</option></select></div></div><div class="form-group" style="margin-top:16px"><label class="form-label">Description</label><input id="planDescription" class="form-input" placeholder="Access to gym floor and member app"/></div><button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="addMembershipPlan()">Add Plan</button></div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Branding</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
<div class="form-row"><div class="form-group"><label class="form-label">Primary Color</label><input class="form-input" type="color" value="${gymSetupState.branding.primaryColor}" oninput="updateBrandingField('primaryColor',this.value)"/></div><div class="form-group"><label class="form-label">Secondary Color</label><input class="form-input" type="color" value="${gymSetupState.branding.secondaryColor}" oninput="updateBrandingField('secondaryColor',this.value)"/></div><div class="form-group"><label class="form-label">Accent Color</label><input class="form-input" type="color" value="${gymSetupState.branding.accentColor}" oninput="updateBrandingField('accentColor',this.value)"/></div></div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Client Check-in QR</h3>
<div class="settings-grid">
<div class="card"><div class="card-body">
${renderGymCheckInQrCard('settings')}
<div class="qr-actions">
<button class="btn btn-secondary" onclick="regenerateCheckInQr()">Generate New QR</button>
</div>
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Client Notifications</h3>
<div class="grid-2">
<div class="card"><div class="card-body">
<div class="form-group"><label class="form-label">Title</label><input id="settingsNotifTitle" class="form-input" value="Gym Announcement"/></div>
<div class="form-group" style="margin-top:16px"><label class="form-label">Message</label><textarea id="settingsNotifBody" class="form-textarea" placeholder="Write a message to all clients...">Remember to check your updated workout and nutrition plans before your next session.</textarea></div>
<button class="btn btn-primary" style="margin-top:16px" onclick="sendSettingsNotification()">Send to All Clients</button>
</div></div>
<div class="card"><div class="card-header"><h3>Recent Broadcasts</h3><span style="font-size:.75rem;color:var(--muted)">${settingsNotificationLog.length} sent</span></div><div class="card-body">
${settingsNotificationLog.length?settingsNotificationLog.map(n=>`<div style="padding:12px 0;border-bottom:1px solid var(--border)"><div style="display:flex;justify-content:space-between;gap:12px"><strong style="font-size:.88rem">${n.title}</strong><span class="badge badge-active">${n.recipients}</span></div><div style="font-size:.78rem;color:var(--muted);margin-top:4px">${n.time}</div><div style="font-size:.84rem;margin-top:6px">${n.body}</div></div>`).join(''):'<div class="empty-state" style="padding:32px 20px"><h3>No broadcasts yet</h3><p>Send a message to all clients to see it here.</p></div>'}
</div></div>
</div>
</div>
<div class="settings-section">
<h3>Preferences</h3>
<div class="settings-grid">
<div class="card"><div class="card-body"><div class="form-group"><label class="form-label">Default Language</label><select class="form-select"><option>English</option><option>Arabic</option></select></div><div class="form-group" style="margin-top:16px"><label class="form-label">Time Zone</label><input class="form-input" value="Asia/Amman" readonly/></div></div></div>
<div class="card"><div class="card-body"><div class="form-group"><label class="form-label">Membership Reminder</label><select class="form-select"><option>7 days before expiry</option><option>3 days before expiry</option><option>On expiry day</option></select></div></div></div>
</div>
</div>
</div>`;
};

function getCurrentSubscriptionPlan(){
const planId=gymSetupState.subscriptionPlan||'starter';
return getSubscriptionPlans().find(p=>p.id===planId)||getSubscriptionPlans()[0];
}

function openSubscriptionUpgrade(){
settingsUpgradeMode=true;
ownerAccountState.selectedPlan=gymSetupState.subscriptionPlan||'pro';
settingsNotificationMessage='';
render();
}

function cancelSubscriptionUpgrade(){
settingsUpgradeMode=false;
render();
}

function confirmSubscriptionUpgrade(){
if(!validatePaymentMethod())return;
gymSetupState.subscriptionPlan=ownerAccountState.selectedPlan;
settingsUpgradeMode=false;
settingsNotificationMessage=`Subscription upgraded to ${getCurrentSubscriptionPlan().name}.`;
render();
}

function sendSettingsNotification(){
const title=document.getElementById('settingsNotifTitle');
const body=document.getElementById('settingsNotifBody');
const notification={
title:title&&title.value.trim()?title.value.trim():'Gym Announcement',
body:body&&body.value.trim()?body.value.trim():'Dummy notification sent to all clients.',
recipients:`${CLIENTS.length} clients`,
time:'May 17, 2026'
};
settingsNotificationLog.unshift(notification);
settingsNotificationMessage=`Notification sent to all ${CLIENTS.length} clients.`;
render();
}
