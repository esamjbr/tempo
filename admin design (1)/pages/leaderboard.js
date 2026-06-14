pages.reports=()=>{
const tabs=[{id:'performance',label:'Performance'},{id:'checkins',label:'Check-ins'}];
const tabBar=`<div class="tab-bar" style="margin-bottom:20px">${tabs.map(t=>`<button class="tab-btn${reportsTab===t.id?' active':''}" onclick="setReportsTab('${t.id}')">${t.label}</button>`).join('')}</div>`;

if(reportsTab==='checkins') return `<div class="fade-in">
<div class="page-header"><div><h1>Reports</h1><p>Member activity and attendance overview</p></div></div>
${tabBar}
${renderCheckinsReport()}
</div>`;

const baseBoard=LEADERBOARD[leaderboardType]||LEADERBOARD.lifters;
const isLifters=leaderboardType==='lifters';
const lifterMetricMeta={
total:{label:'Total',key:'score',unit:'kg total'},
squat:{label:'Squat',key:'squat',unit:'kg'},
bench:{label:'Bench Press',key:'bench',unit:'kg'},
deadlift:{label:'Deadlift',key:'deadlift',unit:'kg'}
};
const lifterMetric=lifterMetricMeta[leaderboardLiftFocus]||lifterMetricMeta.total;
const board=isLifters?{...baseBoard,label:`Top ${lifterMetric.label}`,unit:lifterMetric.unit}:baseBoard;
const rows=isLifters?[...baseBoard.rows].sort((a,b)=>b[lifterMetric.key]-a[lifterMetric.key]):baseBoard.rows;
const scoreForRow=row=>isLifters?row[lifterMetric.key]:row.score;
const top=rows.slice(0,3);
const avg=Math.round(rows.reduce((sum,row)=>sum+scoreForRow(row),0)/rows.length);
const gainers=rows.filter(row=>row.change.startsWith('+')).length;
const periods=[{id:'week',label:'This Week'},{id:'month',label:'This Month'},{id:'all',label:'All Time'}];
const categories=[{id:'lifters',label:'Top Lifters'},{id:'attendance',label:'Attendance'}];

return `<div class="fade-in">
<div class="page-header"><div><h1>Reports</h1><p>Leaderboard and member performance analytics</p></div></div>
${tabBar}
<div class="tab-bar leaderboard-tabs" style="margin-top:-8px">
${categories.map(c=>`<button class="tab-btn${leaderboardType===c.id?' active':''}" onclick="setLeaderboardType('${c.id}')">${c.label}</button>`).join('')}
</div>
<div class="filter-bar">
${periods.map(p=>`<button class="filter-chip${leaderboardTime===p.id?' active':''}" onclick="setLeaderboardTime('${p.id}')">${p.label}</button>`).join('')}
${isLifters?`<div style="margin-left:auto;min-width:200px"><select class="form-select" onchange="setLeaderboardLiftFocus(this.value)">
${Object.entries(lifterMetricMeta).map(([key,val])=>`<option value="${key}" ${leaderboardLiftFocus===key?'selected':''}>${val.label}</option>`).join('')}
</select></div>`:''}
</div>
<div class="kpi-grid">
<div class="card kpi-card fade-in"><div class="kpi-label">Current Board</div><div class="kpi-value" style="font-size:1.35rem">${board.label}</div><div class="kpi-sub">${leaderboardPeriodLabel()} ranking</div></div>
<div class="card kpi-card success fade-in fade-in-d1"><div class="kpi-label">Top Score</div><div class="kpi-value">${scoreForRow(rows[0])}</div><div class="kpi-sub">${board.unit}</div></div>
<div class="card kpi-card warning fade-in fade-in-d2"><div class="kpi-label">Average Score</div><div class="kpi-value">${avg}</div><div class="kpi-sub">${board.unit}</div></div>
<div class="card kpi-card fade-in fade-in-d3"><div class="kpi-label">Improving</div><div class="kpi-value">${gainers}</div><div class="kpi-sub">Members trending up</div></div>
</div>
<div class="grid-2">
<div class="card fade-in fade-in-d2">
<div class="card-header"><h3>Top Three</h3><span style="font-size:.75rem;color:var(--muted)">${board.unit}</span></div>
<div class="podium">
${top.map((row,i)=>`<div class="podium-item">
<div class="podium-avatar"><div class="avatar avatar-lg">${row.initials}</div><span class="podium-rank rank-${i+1}">${i+1}</span></div>
<div class="podium-name">${row.name}</div>
<div class="podium-score">${scoreForRow(row)} ${board.unit}</div>
<div class="podium-bar"></div>
</div>`).join('')}
</div>
</div>
<div class="card fade-in fade-in-d3">
<div class="card-header"><h3>Performance Snapshot</h3><span style="font-size:.75rem;color:var(--muted)">${leaderboardPeriodLabel()}</span></div>
<div class="card-body">
${rows.slice(0,5).map((row,i)=>`<div class="leaderboard-progress">
<div class="leaderboard-progress-head"><span>${i+1}. ${row.name}</span><strong>${scoreForRow(row)}</strong></div>
<div class="leaderboard-meter"><div style="width:${leaderboardBarWidth(scoreForRow(row),scoreForRow(rows[0]))}%"></div></div>
</div>`).join('')}
</div>
</div>
</div>
<div class="card fade-in fade-in-d4" style="margin-top:20px">
<div class="card-header"><h3>${board.label}</h3><span style="font-size:.75rem;color:var(--muted)">${rows.length} ranked members</span></div>
<div class="data-table-wrap"><table class="data-table"><thead><tr>${isLifters?'<th>Rank</th><th>Member</th><th>Squat</th><th>Bench Press</th><th>Deadlift</th><th>Total</th><th>Change</th><th>Status</th>':'<th>Rank</th><th>Member</th><th>Visits</th><th>Change</th><th>Status</th>'}</tr></thead><tbody>
${rows.map((row,i)=>isLifters?leaderboardLifterRow(row,i):leaderboardAttendanceRow(row,i)).join('')}
</tbody></table></div>
</div>
</div>`;
};

pages.leaderboard=pages.reports;

function renderCheckinsReport(){
const todayCheckins=CHECKINS.filter(c=>c.time!=='Yesterday');
const activeMembers=CLIENTS.filter(c=>c.status==='Active');
const topByVisits=[...CLIENTS].sort((a,b)=>b.visits-a.visits).slice(0,5);
return `
<div class="kpi-grid">
<div class="card kpi-card"><div class="kpi-label">Today's Check-ins</div><div class="kpi-value">${todayCheckins.length}</div><div class="kpi-sub">${Math.round(todayCheckins.length/Math.max(activeMembers.length,1)*100)}% of active members</div></div>
<div class="card kpi-card success"><div class="kpi-label">Active Members</div><div class="kpi-value">${activeMembers.length}</div><div class="kpi-sub">Out of ${CLIENTS.length} total</div></div>
<div class="card kpi-card"><div class="kpi-label">Total Check-ins</div><div class="kpi-value">${CHECKINS.length}</div><div class="kpi-sub">This week (mock data)</div></div>
<div class="card kpi-card"><div class="kpi-label">Peak Avg Visits</div><div class="kpi-value">${topByVisits[0]?topByVisits[0].visits:0}</div><div class="kpi-sub">${topByVisits[0]?topByVisits[0].name.split(' ')[0]:'—'} leads this month</div></div>
</div>
<div class="grid-2" style="margin-top:20px">
<div class="card">
<div class="card-header"><h3>Today's Activity</h3><span style="font-size:.75rem;color:var(--muted)">${CHECKINS.length} entries</span></div>
<div style="padding:4px 0">
${CHECKINS.map(c=>`<div class="client-row"><div class="avatar avatar-sm" style="${c.time==='Yesterday'?'background:rgba(255,255,255,.05);color:var(--muted)':''}">${c.initials}</div><div class="client-info"><div class="client-name">${c.name}</div><div class="client-sub">${c.time}</div></div>${c.time!=='Yesterday'?'<span style="width:8px;height:8px;border-radius:99px;background:var(--success);flex-shrink:0;margin-left:auto"></span>':''}</div>`).join('')}
</div>
</div>
<div class="card">
<div class="card-header"><h3>Top Monthly Visits</h3><span style="font-size:.75rem;color:var(--muted)">By check-in count</span></div>
<div class="card-body">
${topByVisits.map((c,i)=>`<div class="leaderboard-progress">
<div class="leaderboard-progress-head"><span>${i+1}. ${c.name}</span><strong>${c.visits}</strong></div>
<div class="leaderboard-meter"><div style="width:${Math.round(c.visits/topByVisits[0].visits*100)}%"></div></div>
</div>`).join('')}
</div>
</div>
</div>
<div class="card" style="margin-top:20px">
<div class="card-header"><h3>All Members</h3><span style="font-size:.75rem;color:var(--muted)">Monthly visit summary</span></div>
<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Member</th><th>Status</th><th>Monthly Visits</th><th>Last Check-in</th><th>Completion</th></tr></thead><tbody>
${[...CLIENTS].sort((a,b)=>b.visits-a.visits).map(c=>`<tr>
<td><div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm">${c.initials}</div><strong style="font-weight:600">${c.name}</strong></div></td>
<td>${statusBadge(c.status)}</td>
<td><strong>${c.visits}</strong> <span style="color:var(--muted);font-size:.78rem">visits</span></td>
<td style="color:var(--muted);font-size:.82rem">${c.lastCheckin}</td>
<td><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:4px;background:var(--border);border-radius:2px;min-width:60px"><div style="height:100%;width:${c.completion}%;background:${c.completion>75?'var(--success)':c.completion>40?'var(--warning)':'var(--danger)'};border-radius:2px"></div></div><span style="font-size:.78rem;color:var(--muted)">${c.completion}%</span></div></td>
</tr>`).join('')}
</tbody></table></div>
</div>`;
}

function setReportsTab(tab){
reportsTab=tab;
render();
}

function setLeaderboardType(type){
if(!LEADERBOARD[type])type='lifters';
leaderboardType=type;
render();
}

function setLeaderboardTime(time){
leaderboardTime=time;
render();
}

function setLeaderboardLiftFocus(focus){
leaderboardLiftFocus=focus;
render();
}

function leaderboardPeriodLabel(){
const labels={week:'This week',month:'This month',all:'All time'};
return labels[leaderboardTime]||labels.month;
}

function leaderboardBarWidth(score,max){
return Math.max(8,Math.round((score/max)*100));
}

function leaderboardStatus(index){
if(index===0)return '<span class="badge badge-active">Leader</span>';
if(index<3)return '<span class="badge badge-pending">Podium</span>';
return '<span class="badge badge-inactive">Ranked</span>';
}

function leaderboardMemberCell(row){
return `<div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm">${row.initials}</div><strong style="font-weight:600">${row.name}</strong></div>`;
}

function leaderboardChangeCell(row){
return `<span class="rank-change ${row.change.startsWith('-')?'down':row.change==='0'?'flat':'up'}">${row.change}</span>`;
}

function leaderboardLifterRow(row,index){
return `<tr>
<td><span class="leaderboard-rank">${index+1}</span></td>
<td>${leaderboardMemberCell(row)}</td>
<td><strong>${row.squat}</strong> <span style="color:var(--muted);font-size:.78rem">kg</span></td>
<td><strong>${row.bench}</strong> <span style="color:var(--muted);font-size:.78rem">kg</span></td>
<td><strong>${row.deadlift}</strong> <span style="color:var(--muted);font-size:.78rem">kg</span></td>
<td><strong>${row.score}</strong> <span style="color:var(--muted);font-size:.78rem">kg</span></td>
<td>${leaderboardChangeCell(row)}</td>
<td>${leaderboardStatus(index)}</td>
</tr>`;
}

function leaderboardAttendanceRow(row,index){
return `<tr>
<td><span class="leaderboard-rank">${index+1}</span></td>
<td>${leaderboardMemberCell(row)}</td>
<td><strong>${row.score}</strong> <span style="color:var(--muted);font-size:.78rem">visits</span></td>
<td>${leaderboardChangeCell(row)}</td>
<td>${leaderboardStatus(index)}</td>
</tr>`;
}
