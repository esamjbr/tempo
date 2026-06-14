pages.nutrition=()=>{
const activePlans=NUTRITION_PLANS.filter(p=>p.status==='Active');
const totalAssigned=NUTRITION_PLANS.reduce((s,p)=>s+p.clients,0);
const filtered=nutritionFilter==='All'?NUTRITION_PLANS:NUTRITION_PLANS.filter(p=>
  nutritionFilter==='Active'?p.status==='Active':p.status==='Draft'
);

return `<div class="fade-in">
<div class="page-header"><div><h1>Nutrition</h1><p>${NUTRITION_PLANS.length} plans · ${activePlans.length} active · ${totalAssigned} members assigned</p></div><button class="btn btn-primary" onclick="nutritionBuilderStep=1;navigateTo('nutrition-builder')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>New Plan</button></div>
<div class="filter-bar">
${['All','Active','Draft'].map(f=>`<button class="filter-chip${f===nutritionFilter?' active':''}" onclick="filterNutrition('${f}')">${f}</button>`).join('')}
</div>
<div class="grid-2">
${filtered.length?filtered.map(p=>{
const totalCal=p.protein*4+p.carbs*4+p.fats*9;
const proteinPct=Math.round(p.protein*4/totalCal*100);
const carbsPct=Math.round(p.carbs*4/totalCal*100);
const fatsPct=100-proteinPct-carbsPct;
const published=p.status==='Active';
return `<div class="card nutrition-plan-card">
<div class="program-card-head">
<h3>${p.name}</h3>
<span class="badge ${published?'badge-active':'badge-inactive'}">${published?'Published':'Draft'}</span>
</div>
<div class="program-meta">${p.goal} · <strong style="color:var(--text)">${p.calories.toLocaleString()} kcal</strong> / day</div>
<div class="macro-numbers">
<div><strong style="color:var(--primary)">${p.protein}g</strong><span>protein</span></div>
<div><strong style="color:var(--success)">${p.carbs}g</strong><span>carbs</span></div>
<div><strong style="color:var(--warning)">${p.fats}g</strong><span>fats</span></div>
</div>
<div class="macro-stack-wrap">
<div class="macro-stack">
<div style="width:${proteinPct}%;background:var(--primary)" title="Protein ${proteinPct}%"></div>
<div style="width:${carbsPct}%;background:var(--success)" title="Carbs ${carbsPct}%"></div>
<div style="width:${fatsPct}%;background:var(--warning)" title="Fats ${fatsPct}%"></div>
</div>
<div class="macro-stack-legend">
<span><i style="background:var(--primary)"></i>P ${proteinPct}%</span>
<span><i style="background:var(--success)"></i>C ${carbsPct}%</span>
<span><i style="background:var(--warning)"></i>F ${fatsPct}%</span>
</div>
</div>
<div class="program-stats"><span>${p.clients} member${p.clients!==1?'s':''} assigned</span></div>
<div class="program-card-foot">
<button class="btn btn-ghost btn-sm" onclick="nutritionBuilderStep=1;navigateTo('nutrition-builder')">Edit</button>
<button class="btn btn-secondary btn-sm" onclick="navigateTo('clients')">Assign</button>
</div>
</div>`;
}).join(''):`<div class="card"><div class="card-body"><div class="empty-state" style="padding:32px 20px"><h3>No ${nutritionFilter.toLowerCase()} plans</h3><p>Try a different filter or create a new plan.</p></div></div></div>`}
</div>
</div>`;
};

function filterNutrition(type){
nutritionFilter=type;
render();
}
