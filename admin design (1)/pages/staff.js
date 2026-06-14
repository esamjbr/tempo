pages.staff=()=>{
const role=getUserRole();
if(role!=='owner') return `<div class="fade-in">
<div class="page-header"><div><h1>Staff</h1><p>Manage coaches, reception, and admin access</p></div></div>
<div class="card"><div class="card-body"><h3>Access restricted</h3><p style="margin-top:6px;color:var(--muted)">Only gym owners can manage staff accounts.</p></div></div>
</div>`;

const staff=gymSetupState.staff;
const roleColors={Owner:'badge-danger',Admin:'badge-pending',Coach:'badge-active',Reception:'badge-inactive'};

return `<div class="fade-in">
<div class="page-header"><div><h1>Staff</h1><p>${staff.length} staff member${staff.length!==1?'s':''} · coaches, reception, and admins</p></div></div>

<div class="card">
<div class="card-header"><h3>Staff Members</h3><span style="font-size:.75rem;color:var(--muted)">${staff.length} total</span></div>
${staff.length?`<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Name</th><th>Contact</th><th>Role</th><th style="width:60px"></th></tr></thead><tbody>
${staff.map((s,i)=>`<tr>
<td><div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm" style="background:linear-gradient(135deg,var(--primary),#2D6FFF)">${s.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div><strong style="font-weight:600">${s.name}</strong></div></td>
<td style="color:var(--muted);font-size:.82rem">${s.contact}</td>
<td><span class="badge ${roleColors[s.role]||'badge-inactive'}">${s.role}</span></td>
<td><button class="btn btn-ghost btn-sm" onclick="removeStaffMember(${i})">Remove</button></td>
</tr>`).join('')}
</tbody></table></div>`:`<div class="card-body"><div class="empty-state" style="padding:32px 20px"><h3>No staff yet</h3><p>Add coaches and reception staff below to give them access to Tempo.</p></div></div>`}
</div>

<div class="card" style="margin-top:20px">
<div class="card-header"><h3>Add Staff Member</h3></div>
<div class="card-body">
<div class="form-row">
<div class="form-group"><label class="form-label">Full Name</label><input id="staffName" class="form-input" placeholder="e.g. Sara Hammoud"/></div>
<div class="form-group"><label class="form-label">Email or Phone</label><input id="staffContact" class="form-input" placeholder="sara@gym.com"/></div>
<div class="form-group"><label class="form-label">Role</label><select id="staffRole" class="form-select"><option>Owner</option><option>Admin</option><option>Coach</option><option selected>Reception</option></select></div>
</div>
<button class="btn btn-primary" style="margin-top:16px" onclick="addStaffMember()">Add Staff Member</button>
<p style="margin-top:10px;font-size:.78rem;color:var(--muted)">Added staff members will appear in the member app and can log in to the admin panel with their assigned role.</p>
</div>
</div>
</div>`;
};
