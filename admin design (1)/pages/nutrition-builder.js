pages['nutrition-builder']=()=>{
const s=nutritionBuilderStep;
const steps=['Plan Setup','Meal Options','Review'];
const optionCount=nutritionBuilderCategories.reduce((sum,category)=>sum+category.options.length,0);
const stepperHtml=steps.map((label,i)=>{
const num=i+1;
const cls=num<s?'done':num===s?'active':'';
return `${i>0?`<div class="step-line"></div>`:''}<div class="step ${cls}"><div class="step-dot">${num<s?'&#10003;':num}</div><div class="step-label">${label}</div></div>`;
}).join('');

let body='';
if(s===1) body=`
<div class="card"><div class="card-body">
<h3 style="font-size:1rem;font-weight:700;margin-bottom:20px">Plan Setup</h3>
<div class="form-row"><div class="form-group"><label class="form-label">Plan Name</label><input id="nutritionPlanName" class="form-input" value="${nutritionBuilderPlanName}"/></div><div class="form-group"><label class="form-label">Goal</label><select id="nutritionGoal" class="form-select"><option>Muscle Gain</option><option selected>Lean Mass</option><option>Fat Loss</option><option>Maintenance</option><option>Performance</option></select></div></div>
<div class="form-row" style="margin-top:16px"><div class="form-group"><label class="form-label">Target Calories</label><input id="nutritionCalories" class="form-input" type="number" value="${nutritionBuilderTargets.calories}"/></div><div class="form-group"><label class="form-label">Protein Target</label><input id="nutritionProtein" class="form-input" type="number" value="${nutritionBuilderTargets.protein}"/></div><div class="form-group"><label class="form-label">Carbs Target</label><input id="nutritionCarbs" class="form-input" type="number" value="${nutritionBuilderTargets.carbs}"/></div><div class="form-group"><label class="form-label">Fats Target</label><input id="nutritionFats" class="form-input" type="number" value="${nutritionBuilderTargets.fats}"/></div></div>
<div class="form-group" style="margin-top:16px"><label class="form-label">Coach Notes</label><textarea class="form-textarea" placeholder="Add guidance for meal timing, substitutions, and check-in notes.">Client can choose one option from each meal category every day.</textarea></div>
</div></div>`;
else if(s===2) body=`
<div class="card"><div class="card-header"><h3>Meal Options</h3><span style="font-size:.75rem;color:var(--muted)">${optionCount} options</span></div><div class="card-body">
<div class="nutrition-meal-form">
<div class="form-group"><label class="form-label">Category</label><select id="nutritionMealCategory" class="form-select">${nutritionBuilderCategories.map((category,i)=>`<option value="${i}" ${category.options.length>=3?'disabled':''}>${category.name}${category.options.length>=3?' - full':''}</option>`).join('')}</select></div>
<div class="form-group"><label class="form-label">Option Name</label><input id="nutritionMealName" class="form-input" placeholder="e.g. Eggs & Oats"/></div>
<div class="form-group"><label class="form-label">Calories</label><input id="nutritionMealCalories" class="form-input" type="number" value="500"/></div>
<div class="form-group"><label class="form-label">Protein</label><input id="nutritionMealProtein" class="form-input" type="number" value="35"/></div>
<div class="form-group"><label class="form-label">Carbs</label><input id="nutritionMealCarbs" class="form-input" type="number" value="55"/></div>
<div class="form-group"><label class="form-label">Fats</label><input id="nutritionMealFats" class="form-input" type="number" value="15"/></div>
<div class="form-group nutrition-ingredients-field"><label class="form-label">Ingredients</label><textarea id="nutritionMealIngredients" class="form-textarea" placeholder="One ingredient per line"></textarea></div>
<button class="btn btn-primary" onclick="addNutritionMealOption()">Add Option</button>
</div>
<div class="nutrition-category-list">
${nutritionBuilderCategories.map((category,i)=>nutritionCategoryPanel(category,i)).join('')}
</div>
</div></div>`;
else body=`
<div class="card"><div class="card-body">
<h3 style="font-size:1rem;font-weight:700;margin-bottom:20px">Review Plan</h3>
<div class="summary-grid">
<div class="builder-stat"><div class="summary-val">${nutritionBuilderCategories.length}</div><div class="summary-label">Categories</div></div>
<div class="builder-stat"><div class="summary-val">${optionCount}</div><div class="summary-label">Options</div></div>
<div class="builder-stat"><div class="summary-val">${nutritionBuilderTargets.calories}</div><div class="summary-label">Target Kcal</div></div>
<div class="builder-stat"><div class="summary-val">${nutritionBuilderTargets.protein}g</div><div class="summary-label">Protein</div></div>
</div>
<div style="display:grid;gap:16px">
<div class="review-panel"><div>Plan</div><strong>${nutritionBuilderPlanName}</strong><span>Client sees meal categories and chooses one option from each category.</span></div>
${nutritionBuilderCategories.map(category=>nutritionCategoryReview(category)).join('')}
</div>
</div></div>`;

return `<div class="fade-in">
<div class="page-header"><div><h1>Create Nutrition Plan</h1><p>Step ${s} of 3 - ${steps[s-1]}</p></div></div>
<div class="stepper">${stepperHtml}</div>
${body}
<div style="display:flex;justify-content:space-between;margin-top:24px;gap:12px;flex-wrap:wrap">
<button class="btn btn-secondary" onclick="nutritionBuilderPrev()" ${s===1?'disabled style="opacity:.4;pointer-events:none"':''}>Back</button>
<div style="display:flex;gap:8px"><button class="btn btn-ghost" onclick="nutritionBuilderStep=1;navigateTo('nutrition')">Cancel</button>${s<3?`<button class="btn btn-primary" onclick="nutritionBuilderNext()">Continue</button>`:`<button class="btn btn-primary" onclick="createNutritionPlan()">Create Plan</button>`}</div>
</div></div>`;
};

function nutritionBuilderNext(){
saveNutritionPlanSetup();
if(nutritionBuilderStep<3)nutritionBuilderStep++;
render();
}
function nutritionBuilderPrev(){if(nutritionBuilderStep>1)nutritionBuilderStep--;render()}
function saveNutritionPlanSetup(){
const input=document.getElementById('nutritionPlanName');
if(input&&input.value.trim())nutritionBuilderPlanName=input.value.trim();
const calories=document.getElementById('nutritionCalories');
const protein=document.getElementById('nutritionProtein');
const carbs=document.getElementById('nutritionCarbs');
const fats=document.getElementById('nutritionFats');
if(calories)nutritionBuilderTargets.calories=Number(calories.value)||0;
if(protein)nutritionBuilderTargets.protein=Number(protein.value)||0;
if(carbs)nutritionBuilderTargets.carbs=Number(carbs.value)||0;
if(fats)nutritionBuilderTargets.fats=Number(fats.value)||0;
}
function addNutritionMealOption(){
const categorySelect=document.getElementById('nutritionMealCategory');
const name=document.getElementById('nutritionMealName');
const calories=document.getElementById('nutritionMealCalories');
const protein=document.getElementById('nutritionMealProtein');
const carbs=document.getElementById('nutritionMealCarbs');
const fats=document.getElementById('nutritionMealFats');
const ingredients=document.getElementById('nutritionMealIngredients');
const category=nutritionBuilderCategories[Number(categorySelect&&categorySelect.value)];
if(!category||category.options.length>=3)return;
if(!name||!name.value.trim()){if(name)name.focus();return}
category.options.push({
name:name.value.trim(),
calories:Number(calories&&calories.value)||0,
protein:Number(protein&&protein.value)||0,
carbs:Number(carbs&&carbs.value)||0,
fats:Number(fats&&fats.value)||0,
ingredients:ingredients&&ingredients.value.trim()?ingredients.value.trim().split('\n').filter(Boolean):[]
});
render();
}
function removeNutritionMealOption(categoryIndex,optionIndex){
nutritionBuilderCategories[categoryIndex].options.splice(optionIndex,1);
render();
}
function nutritionBuilderTotals(){
return nutritionBuilderCategories.flatMap(category=>category.options).reduce((sum,meal)=>({
calories:sum.calories+meal.calories,
protein:sum.protein+meal.protein,
carbs:sum.carbs+meal.carbs,
fats:sum.fats+meal.fats
}),{calories:0,protein:0,carbs:0,fats:0});
}
function nutritionCategoryPanel(category,categoryIndex){
return `<div class="nutrition-category-panel"><div class="nutrition-category-head"><strong>${category.name}</strong><span>${category.options.length}/3 options</span></div>${category.options.length?category.options.map((meal,i)=>nutritionMealOptionRow(meal,categoryIndex,i)).join(''):`<div class="exercise-day-empty">No options added yet.</div>`}</div>`;
}
function nutritionMealOptionRow(meal,categoryIndex,optionIndex){
return `<div class="nutrition-meal-row"><div><strong>${meal.name}</strong><span>${meal.ingredients.length?meal.ingredients.join(', '):'No ingredients listed'}</span></div><div class="nutrition-macros"><b>${meal.calories}</b> kcal <span>P:${meal.protein} C:${meal.carbs} F:${meal.fats}</span><button class="icon-btn exercise-remove" aria-label="Remove meal option" onclick="removeNutritionMealOption(${categoryIndex},${optionIndex})"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div></div>`;
}
function nutritionCategoryReview(category){
return `<div class="review-panel"><div>${category.name}</div><strong>${category.options.length} options</strong><span>${category.options.length?category.options.map(meal=>meal.name).join(', '):'No options added yet.'}</span></div>`;
}
function createNutritionPlan(){
saveNutritionPlanSetup();
if(!NUTRITION_PLANS.some(plan=>plan.name===nutritionBuilderPlanName)){
NUTRITION_PLANS.unshift({name:nutritionBuilderPlanName,goal:'Lean Mass',calories:nutritionBuilderTargets.calories,protein:nutritionBuilderTargets.protein,carbs:nutritionBuilderTargets.carbs,fats:nutritionBuilderTargets.fats,clients:0,status:'Draft'});
}
nutritionBuilderStep=1;
navigateTo('nutrition');
}
