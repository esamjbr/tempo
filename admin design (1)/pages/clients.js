let memberSearchQuery='';

pages.clients=()=>{
const role=getUserRole();
const canAdd=['owner','reception'].includes(role);
const canViewDetails=role!=='reception';
return `<div class="fade-in">
<div class="page-header"><div><h1>Members</h1><p>Manage your gym members and assignments</p></div>${canAdd?`<button class="btn btn-primary" onclick="navigateTo('onboarding')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Add Member</button>`:''}</div>
<div class="member-search-row">
<div class="member-search-wrap">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="member-search-icon"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
<input id="memberSearch" class="member-search-input" type="text" placeholder="Search by name, ID, coach…" value="${memberSearchQuery}" oninput="handleMemberSearch(this.value)"/>
${memberSearchQuery?`<button class="member-search-clear" onclick="handleMemberSearch('')">&#x2715;</button>`:''}
</div>
<div class="filter-bar" style="margin-bottom:0">
${['All','Active','Inactive','Pending Setup','Expiring Soon'].map(f=>`<button class="filter-chip${f==='All'?' active':''}" onclick="filterClients('${f}')">${f}</button>`).join('')}
</div>
</div>
<div class="card"><div class="data-table-wrap"><table class="data-table"><thead><tr><th>Member</th><th>ID</th><th>Status</th><th>Coach</th><th>Workout</th><th>Nutrition</th><th>Last Check-in</th><th>Progress</th></tr></thead><tbody id="memberTableBody">
${renderMemberRows(CLIENTS,canViewDetails)}
</tbody></table></div></div></div>`;
};

function renderMemberRows(clients,canViewDetails){
return clients.map(c=>`<tr ${canViewDetails?`onclick="navigateTo('client-detail',${JSON.stringify(c).replace(/"/g,'&quot;')})" style="cursor:pointer"`:'style="cursor:default"'}>
<td><div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm">${c.initials}</div><strong style="font-weight:600">${c.name}</strong></div></td>
<td style="color:var(--muted);font-size:.8rem">${c.id}</td>
<td>${statusBadge(c.status)}</td>
<td style="font-size:.82rem;color:${c.coach==='—'?'var(--muted)':'var(--text)'}">${c.coach==='—'?'<span style="color:var(--muted)">—</span>':c.coach}</td>
<td style="font-size:.82rem;color:${c.workout==='Not Assigned'?'var(--danger)':'var(--text)'}">${c.workout==='Not Assigned'?'<span style="color:var(--danger);font-weight:600">Not assigned</span>':c.workout}</td>
<td style="font-size:.82rem;color:${c.nutrition==='Not Assigned'?'var(--danger)':'var(--text)'}">${c.nutrition==='Not Assigned'?'<span style="color:var(--danger);font-weight:600">Not assigned</span>':c.nutrition}</td>
<td style="font-size:.82rem;color:var(--muted)">${c.lastCheckin}</td>
<td><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:4px;background:var(--border);border-radius:2px;min-width:60px"><div style="height:100%;width:${c.completion}%;background:${c.completion>75?'var(--success)':c.completion>40?'var(--warning)':'var(--danger)'};border-radius:2px"></div></div><span style="font-size:.78rem;color:var(--muted)">${c.completion}%</span></div></td>
</tr>`).join('')||'<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--muted)">No members match your search.</td></tr>';
}

function handleMemberSearch(val){
memberSearchQuery=val;
const tbody=document.getElementById('memberTableBody');
if(!tbody)return;
const role=getUserRole();
const canViewDetails=role!=='reception';
const q=val.trim().toLowerCase();
let filtered=CLIENTS;
if(q)filtered=CLIENTS.filter(c=>
  c.name.toLowerCase().includes(q)||
  c.id.toLowerCase().includes(q)||
  (c.coach&&c.coach.toLowerCase().includes(q))||
  c.status.toLowerCase().includes(q)
);
const searchInput=document.getElementById('memberSearch');
const clearBtn=document.querySelector('.member-search-clear');
if(searchInput)searchInput.value=val;
if(clearBtn)clearBtn.style.display=val?'':'none';
document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('active',c.textContent==='All'));
tbody.innerHTML=renderMemberRows(filtered,canViewDetails);
}

function filterClients(type){
memberSearchQuery='';
const searchInput=document.getElementById('memberSearch');
if(searchInput)searchInput.value='';
document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('active',c.textContent===type));
const role=getUserRole();
const canViewDetails=role!=='reception';
const tbody=document.getElementById('memberTableBody');
if(!tbody)return;
const filtered=type==='All'?CLIENTS:CLIENTS.filter(c=>c.status===type);
tbody.innerHTML=renderMemberRows(filtered,canViewDetails);
}
