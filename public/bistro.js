import {generatedIngredientIcon} from './bistro/generated-ingredient-icons.js';
// Standalone Bistro surface; reuses the same meal component and menu data.
import {bistroIcon} from './bistro/icons.js';
const builder=document.querySelector('success-meal-builder');
document.documentElement.classList.add('bistro-surface');
const organicTheme=document.createElement('link');organicTheme.rel='stylesheet';organicTheme.href='/bistro/organic.css';document.head.append(organicTheme);
builder.hidden=false;
document.title='Muscle Bistro — Made for you';
const style=document.createElement('style');
style.textContent=`
body{margin:0!important;background:#f8f8f3!important;color:#253b32!important;font-family:Inter,Arial,sans-serif!important}*{box-sizing:border-box}
.bistro{max-width:1060px;margin:auto;padding:28px 24px 60px}.bistro header{display:flex;justify-content:space-between;align-items:center;padding-bottom:24px;border-bottom:1px solid #dde3d9}.bistro-brand{font-size:21px;letter-spacing:-1px;font-weight:700}.bistro-brand span{font-weight:400}.bistro a{color:#526657;font-size:12px;text-decoration:none}.bistro h1{font-size:clamp(30px,5vw,48px);line-height:1.1;letter-spacing:-1.8px;margin:30px 0 12px;font-weight:550;text-transform:none}.bistro p{color:#738076;font-size:14px;line-height:1.6}.bistro .journey{display:flex;gap:8px;margin:28px 0;font-size:12px;color:#8a938b;flex-wrap:wrap}.journey span{padding:8px 12px;border-radius:30px}.journey .active{background:#e4ecdf;color:#294632}.bistro .question{max-width:570px;margin:36px auto}.bistro label{display:grid;gap:8px;font-size:13px;color:#536355}.bistro input,.bistro select,.bistro textarea{width:100%;padding:13px;border:1px solid #d6ded2;border-radius:10px;background:white;color:#283e32;font:inherit;min-height:46px}.bistro .fields{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:25px 0}.bistro .wide{grid-column:1/-1}.bistro button{padding:13px 22px;border:0;border-radius:24px;background:#284c39;color:white;font:inherit;cursor:pointer;min-height:44px}.bistro button.secondary{background:transparent;color:#657566}.bistro .actions{display:flex;justify-content:space-between;margin-top:28px}.bistro .quiet{font-size:11px;color:#869084}.bistro [hidden]{display:none!important}.bistro footer{margin-top:40px;font-size:11px;color:#8a938b;border:0;background:none;padding:0}.bistro .builder-heading{display:flex;justify-content:space-between;align-items:center;gap:20px}.bistro .builder-heading h1{font-size:32px}.bistro :focus-visible{outline:2px solid #62806a;outline-offset:3px}@media(max-width:550px){.bistro{padding:20px 16px}.bistro .fields{gap:14px}.bistro header a{max-width:100px;text-align:right}}
`;
document.head.append(style);
const app=document.createElement('main');app.className='bistro';
app.innerHTML=`<header><div class="bistro-brand">muscle <span>bistro.</span></div><a href="/#food">Back to Success Gym ↗</a></header><nav class="journey" aria-label="Your meal journey"><span>01 · You</span><span>02 · Routine</span><span>03 · Preferences</span><span>04 · Your meal</span></nav><form id="bistro-onboarding">
<section class="question" data-step="0"><h1>Food that fits you.</h1><p class="profile-note">Optional · Add your details for suggested meal portions.</p><div class="fields"><label>Age<input type="number" min="18" max="120" name="age" placeholder="Years"></label><label>Sex for nutrition estimates<select name="sex"><option value="">Prefer not to say</option><option>Female</option><option>Male</option></select></label><label>Height<input type="number" min="100" max="250" name="height" placeholder="cm"></label><label>Weight<input type="number" min="30" max="350" step="0.1" name="weight" placeholder="kg"></label><label class="wide">Your goal<select name="goal"><option>Lose weight</option><option>Build muscle</option><option>Lose fat &amp; build muscle</option><option selected>Maintain my weight</option><option>Get fitter</option></select></label></div><p class="quiet">Optional. These details stay in this page and are not sent or saved.</p></section>
<section class="question" data-step="1" hidden><h1>Your everyday rhythm.</h1><p>Tell us where these meals fit into your day.</p><div class="fields"><label>Meals per day<select name="meals"><option>3</option><option>2</option><option>4</option><option>5</option></select></label><label>Meals from us<select name="provided"><option>1</option><option>2</option><option>3</option></select></label><label class="wide">Activity<select name="activity"><option>Mostly seated</option><option>Some walking or light exercise</option><option>Regular training</option><option>Very active</option></select></label><label class="wide">Training days per week<input name="days" type="number" min="0" max="7" placeholder="0–7"></label></div></section>
<section class="question" data-step="2" hidden><h1>Make it yours.</h1><p>What do you enjoy? What should we avoid?</p><div class="fields"><label class="wide">Eating preference<select name="diet"><option>No preference</option><option>Vegetarian</option><option>Vegan</option><option>Pescatarian</option></select></label><label class="wide">Allergies and foods to avoid<textarea name="allergies" rows="3" placeholder="Tell us here"></textarea></label></div><p class="quiet">Demo only: preferences do not yet filter ingredients or guarantee allergen safety. Confirm allergies with the kitchen.</p></section><div class="question actions"><button type="button" class="secondary" id="bistro-back">Back</button><button type="button" class="secondary" id="bistro-skip">Skip · use standard portions</button><button type="submit" id="bistro-next">Continue →</button></div></form>
<section id="bistro-meal" hidden><div class="builder-heading"><div><h1>Your meal, your way.</h1><p id="bistro-context"></p></div><button class="secondary" id="bistro-edit">Edit details</button></div><p class="quiet">Calories and portions use illustrative nutrition estimates.</p></section><footer>Muscle Bistro · Success Gym, Koh Samui</footer>`;
document.body.replaceChildren(app);
app.querySelector('#bistro-meal').append(builder);
await customElements.whenDefined('success-meal-builder');
// Keep portion controls beside the top of the nutrition panel, before choices.
builder.shadowRoot.querySelectorAll('fieldset').forEach(field=>{
  const portion=field.querySelector('.portion');
  const options=field.querySelector('.options');
  if(portion&&options)options.before(portion);
});
const nutritionChart=builder.shadowRoot.querySelector('.macro-chart');
const calorieTotal=builder.shadowRoot.querySelector('.demo-note');
if(nutritionChart&&calorieTotal)nutritionChart.after(calorieTotal);
const toppingsField=builder.shadowRoot.querySelector('[data-stage="toppings"]');
const toppingTiles=[...toppingsField.querySelectorAll('.option')];
toppingsField.querySelectorAll('.options,.extras-options,.extras-title').forEach(el=>el.remove());
[
  ['Vegetables',[0,1,2,3,4,5,6,7,8,9,10,11,12,19]],
  ['Fruit',[16,17,18]],
  ['Extras',[13,15,14]],
].forEach(([name,indices])=>{
  const group=document.createElement('section');group.className='ingredient-group';
  group.setAttribute('aria-label',name);
  const heading=document.createElement('h3');heading.className='ingredient-group-heading';heading.textContent=name;
  const grid=document.createElement('div');grid.className='options';
  indices.forEach(index=>grid.append(toppingTiles.find(tile=>Number(tile.querySelector('input').value)===index)));
  group.append(heading,grid);toppingsField.append(group);
});
const light=document.createElement('style');light.textContent=`
:host{color:#283d31}fieldset,fieldset[data-stage="base"],fieldset[data-stage="toppings"]{--accent:#68836c;--wash:#edf2e8;border-color:#dce3d7}legend{color:#354b3a}.tile{background:#fff;border-color:#dce3d7}.ingredient-name{color:#536054}.option:hover .tile{background:#f0f4eb;border-color:#a9bca0}.option input:checked+.tile{background:#e7efdf;border-color:#739066}.option input:checked+.tile .ingredient-name{color:#294230}.portion output{color:#526c49}.portion input::-webkit-slider-thumb{border-color:#f8f8f3}.extras-title{color:#74806f}.demo-note,.demo-note strong{color:#354b3a}.macro-chart .slice{stroke:#f8f8f3}.macro-chart>svg>circle{fill:#edf0e7}#reset{color:#71816e}aside{background:none}.layout{margin-top:28px}.option input:focus-visible+.tile{outline-color:#375c3f}
`;builder.shadowRoot.append(light);
const organicBuilderTheme=document.createElement('link');organicBuilderTheme.rel='stylesheet';organicBuilderTheme.href='/bistro/organic-builder.css';builder.shadowRoot.append(organicBuilderTheme);
let step=0;const form=app.querySelector('form');
form.querySelector('[data-step="2"]').remove();
function show(){app.querySelectorAll('[data-step]').forEach(el=>el.hidden=Number(el.dataset.step)!==step);app.querySelectorAll('.journey span').forEach((el,i)=>{el.classList.toggle('active',i===step);if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});form.hidden=step===3;app.querySelector('#bistro-meal').hidden=step!==3;app.querySelector('#bistro-back').style.visibility=step?'visible':'hidden';app.querySelector('#bistro-next').textContent='→';}
form.elements.provided.addEventListener('change',()=>form.elements.provided.setCustomValidity(''));form.elements.meals.addEventListener('change',()=>form.elements.provided.setCustomValidity(''));
app.querySelector('#bistro-back').onclick=()=>{step=Math.max(0,step-1);show();};app.querySelector('#bistro-edit').onclick=()=>{step=0;show();};
// Visual-only UI, with full names retained for assistive technology.
const glyphs={age:'◷',sex:'⚥',height:'↕',weight:'⚖',goal:'◎',meals:'◷',provided:'◉',activity:'↗',days:'▦',diet:'♧',allergies:'⚠'};
app.querySelectorAll('label').forEach(label=>{
  const input=label.querySelector('input,select,textarea');
  input.setAttribute('aria-label',label.firstChild.textContent.trim());
  label.firstChild.textContent='';
  const symbol=document.createElement('span');symbol.className='field-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=glyphs[input.name];label.prepend(symbol);
  input.removeAttribute('placeholder');
});
const optionSymbols={sex:['—','♀','♂'],activity:['▁','▂','▅','█']};
Object.entries(optionSymbols).forEach(([name,symbols])=>[...form.elements[name].options].forEach((option,i)=>{option.value=option.value||option.textContent;option.setAttribute('aria-label',option.textContent);option.textContent=symbols[i];}));
app.querySelector('.bistro-brand').textContent='◉';app.querySelector('.bistro-brand').setAttribute('aria-label','Muscle Bistro');
const backLink=app.querySelector('header a');backLink.setAttribute('aria-label','Back to Success Gym');backLink.textContent='↗';
app.querySelectorAll('.journey span').forEach((el,i)=>{el.setAttribute('aria-label',el.textContent);el.textContent=['◯','◷','♧','◉'][i];});
[['bistro-back','←','Back'],['bistro-next','→','Continue'],['bistro-edit','⚙','Edit details']].forEach(([id,symbol,label])=>{const button=app.querySelector('#'+id);button.textContent=symbol;button.setAttribute('aria-label',label);});
style.textContent+=`.bistro h1,.bistro p,.bistro footer{display:none}.bistro .question{margin:28px auto}.bistro .journey{justify-content:center}.journey span{font-size:22px;width:54px;text-align:center}.field-symbol{font-size:26px;color:#607c66}.bistro label{text-align:center}.bistro input,.bistro select{text-align:center;font-size:20px}.bistro header{border:0}.bistro header a{font-size:24px}.bistro .actions button{font-size:26px;min-width:56px}.bistro .builder-heading{justify-content:flex-end}.bistro .builder-heading button{font-size:24px}`;
light.textContent+=`.extras-title,legend{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)}.tile{justify-content:flex-start;min-height:58px;gap:12px;padding-right:28px}.ingredient-name{color:#34483b}.option input:checked+.tile .ingredient-name{color:#2f593b}.ingredient-icon{flex:0 0 28px}.ingredient-icon svg{width:28px;height:28px}.selection-mark{position:absolute;right:10px;width:12px}.options,.extras-options{grid-template-columns:repeat(3,minmax(0,1fr))}.extras-options{margin-top:14px;padding-top:14px;border-top:1px solid #dde3d9}@media(max-width:600px){.options,.extras-options{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
builder.shadowRoot.querySelectorAll('[title]').forEach(el=>el.removeAttribute('title'));
style.textContent+=`
html,body{background:#fff!important;color:#222!important;min-height:100vh}
.bistro{background:#fff}.bistro input,.bistro select,.bistro textarea{background:#fff;border-color:#e5e7eb;color:#25282b;border-radius:8px;box-shadow:none}
.bistro .journey{color:#9ca3af}.journey .active{background:#f3f4f6;color:#30363b}
.field-symbol{color:#737b83}.bistro a{color:#737b83}.bistro button{background:#30383e}.bistro button.secondary{background:transparent;color:#737b83}
`;
light.textContent+=`
:host{color:#25282b}fieldset,fieldset[data-stage="base"],fieldset[data-stage="toppings"]{--accent:#77838c;--wash:#f7f8f9;border-color:#e9ebed;background:#fff}
.tile{background:#fff;border-color:#e5e7eb;box-shadow:none}.option:hover .tile{background:#fafafa;border-color:#cdd2d6}.option input:checked+.tile{background:#f7f8f9;border-color:#89959e}
aside{background:#fff}.demo-note,.demo-note strong{color:#30363b}.macro-chart .slice{stroke:#fff}.macro-chart>svg>circle{fill:#f5f6f7}.portion input::-webkit-slider-thumb{border-color:#fff}.portion output{color:#66717a}
`;
const questions=['height','weight','age','sex','goal','meals','provided','activity','days','diet','allergies'];
let question=0;
let skippedProfile=false;
form.noValidate=true;
const skipProfile=app.querySelector('#bistro-skip');

const {estimatePlan}=await import('/nutrition-plan.js');
function estimateMealCalories(){
 if(skippedProfile)return null;
 return estimatePlan(Object.fromEntries(['age','height','weight','sex','activity','days','goal','meals'].map(name=>[name,name==='activity'?form.elements[name].selectedIndex:form.elements[name].value])));
}
const metricLabels={height:'Height',weight:'Weight',age:'Age',sex:'Sex',goal:'Goal',meals:'Bistro meals / day',provided:'Bistro meals',activity:'Activity',days:'Training days / week',diet:'Diet',allergies:'Allergies'};
form.querySelectorAll('label').forEach(label=>{const name=label.querySelector('input,select,textarea').name;const caption=document.createElement('span');caption.className='metric-label';caption.textContent=metricLabels[name];label.prepend(caption);});
const illustrations={
 height:'<circle cx="42" cy="18" r="9"/><path d="M30 83V43c0-15 24-15 24 0v40M30 48h24M42 48v35M69 9v74m0-69h9m-9 14h6m-6 14h9m-9 14h6m-6 14h9"/>',
 weight:'<rect x="16" y="12" width="64" height="72" rx="14"/><path d="M29 39a20 20 0 0 1 38 0Z M48 37l8-10"/><circle cx="48" cy="65" r="2"/>',
 age:'<path d="M18 52h60v29H18Z M18 60c5 10 10-7 15 0s10 7 15 0 10 7 15 0 10 7 15 0M28 52V35m20 17V35m20 17V35M28 29c-8-3-2-10 0-13 3 4 8 10 0 13Zm20 0c-8-3-2-10 0-13 3 4 8 10 0 13Zm20 0c-8-3-2-10 0-13 3 4 8 10 0 13Z"/>'
};
Object.entries(illustrations).forEach(([name,paths])=>{form.elements[name].closest('label').querySelector('.field-symbol').innerHTML=`<svg viewBox="0 0 96 96" aria-hidden="true">${paths}</svg>`;});
['height','weight'].forEach(name=>{const unit=document.createElement('span');unit.className='measurement-unit';unit.textContent=name==='height'?'cm':'kg';form.elements[name].after(unit);});
// Explicit choices instead of a concealed sex dropdown.
const sex=form.elements.sex;sex.hidden=true;
const choices=document.createElement('div');choices.className='sex-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','Sex for nutrition estimates');
['♀','♂','—'].forEach((symbol,i)=>{const optionIndex=[1,2,0][i];const button=document.createElement('button');button.type='button';button.textContent=symbol;button.setAttribute('aria-label',['Female','Male','Prefer not to say'][i]);button.setAttribute('aria-pressed',String(optionIndex===sex.selectedIndex));button.onclick=()=>{sex.selectedIndex=optionIndex;choices.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));};choices.append(button);});sex.after(choices);
function showQuestion(){
 step=question<5?0:question<9?1:3;show();
 skipProfile.hidden=step!==0;
 if(step===3){
   const target=estimateMealCalories();
   builder.setNutritionPlan(target);
   app.querySelector('#bistro-context').textContent=target===null
     ? 'Standard starting portions'
     : `Estimated target · ~${Math.round(target.mealKcal)} kcal per meal`;
 }
 app.querySelector('#bistro-back').style.visibility=step?'visible':'hidden';
 app.querySelector('.journey').setAttribute('aria-label',`Step ${step+1} of 4`);
 updateCornerProgress();
}
form.addEventListener('submit',e=>{
 e.preventDefault();e.stopImmediatePropagation();
 const currentFields=[...app.querySelector(`[data-step="${step}"]`).querySelectorAll('input,select,textarea')];
 for(const current of currentFields){if(!current.checkValidity()){current.reportValidity();return;}}
 if(step===1&&Number(form.elements.provided.value)>Number(form.elements.meals.value)){form.elements.provided.setCustomValidity('Choose no more than your total meals per day.');form.elements.provided.reportValidity();return;}
 if(step===0)skippedProfile=false;
 question=step===0?5:11;showQuestion();
},true);
skipProfile.onclick=()=>{skippedProfile=true;question=5;showQuestion();};
app.querySelector('#bistro-back').onclick=()=>{question=[0,0,5,9][step];showQuestion();};
app.querySelector('#bistro-edit').onclick=()=>{question=0;showQuestion();};
style.textContent+=`.bistro .fields{display:block;margin:0}.bistro .question{max-width:360px;margin:32px auto}.bistro label{position:relative;gap:24px}.field-symbol{display:flex;justify-content:center;align-items:center;min-height:110px;font-size:64px}.field-symbol svg{width:112px;height:112px;fill:none;stroke:#657582;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.bistro input{font-size:32px;height:68px;padding-right:58px}.measurement-unit{position:absolute;right:20px;bottom:23px;font-size:17px;color:#8a939b}.sex-choices{display:flex;gap:12px;justify-content:center}.sex-choices button{width:84px;font-size:32px;background:white;color:#74808a;border:1px solid #e3e7ea;border-radius:12px}.sex-choices button[aria-pressed=true]{background:#f1f5f7;border-color:#728692;color:#273f4e}.bistro .actions{margin-top:32px}.bistro .journey span{width:10px;height:10px;padding:0;font-size:0;background:#edf0f2}.bistro .journey .active{background:#7c8f9b}.bistro .journey{gap:12px}`;
// Keep each group of metrics visible and editable together.
const firstFields=app.querySelector('[data-step="0"] .fields');
['height','weight','age','sex','goal'].forEach(name=>firstFields.append(form.elements[name].closest('label')));
style.textContent+=`.bistro .question{max-width:570px;margin:24px auto}.bistro .fields{display:grid;grid-template-columns:1fr 1fr;gap:20px}.bistro label{gap:10px;text-align:left}.metric-label{font-size:13px;font-weight:500;color:#626d75}.field-symbol{display:none}.bistro input,.bistro select{height:58px;font-size:22px;text-align:left;padding-left:16px}.measurement-unit{bottom:19px;font-size:14px}.sex-choices{gap:8px;justify-content:flex-start}.sex-choices button{height:58px;min-height:58px;width:60px;padding:8px;font-size:26px}.bistro .actions{margin-top:24px}@media(max-width:450px){.bistro .fields{gap:16px 12px}.sex-choices button{width:48px}.sex-choices{gap:5px}}`;
showQuestion();
const goal=form.elements.goal;
goal.hidden=true;
const goalLabel=goal.closest('label');
const goalField=document.createElement('div');
goalField.className='wide goal-field';
goalField.append(...goalLabel.childNodes);
goalLabel.replaceWith(goalField);

const goalCards=document.createElement('div');
goalCards.className='goal-pictures';
goalCards.setAttribute('role','group');
goalCards.setAttribute('aria-label','Your goal');
[...goal.options].forEach((option,i)=>{
  const card=document.createElement('button');
  card.type='button';
  card.setAttribute('aria-pressed',String(i===goal.selectedIndex));
  card.innerHTML=`
    <span class="goal-art" aria-hidden="true"><span>→</span></span>
    <span class="goal-timing" aria-hidden="true"><span>Before</span><span>After</span></span>
    <span class="goal-title"></span>
    <span class="goal-check" aria-hidden="true">✓</span>
  `;
  card.querySelector('.goal-art').style.backgroundPosition=`${i%2*100}% ${Math.floor(i/2)*50}%`;
  card.querySelector('.goal-title').textContent=option.textContent;
  card.setAttribute('aria-label',option.getAttribute('aria-label')||option.textContent);
  card.onclick=()=>{
    goal.selectedIndex=i;
    goalCards.querySelectorAll('button').forEach(button=>{
      button.setAttribute('aria-pressed',String(button===card));
    });
  };
  goalCards.append(card);
});
goal.after(goalCards);

style.textContent+=`
.goal-field{display:grid;gap:10px}
.goal-pictures{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.bistro .goal-pictures button{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:0;padding:7px 7px 10px;background:#fff;border:1px solid #dce2e6;border-radius:12px;color:#293b44}
.bistro .goal-pictures button:hover{border-color:#819ba9}
.bistro .goal-pictures button[aria-pressed=true]{background:#f1f6f8;border-color:#526f7e;box-shadow:inset 0 0 0 1px #526f7e}
.goal-art{display:grid;place-items:center;aspect-ratio:623/421;border-radius:7px;background:#fff url('/bistro/goal-comparisons.jpg') no-repeat;background-size:200% 300%}
.goal-art span{color:#536c78;font-size:18px;font-weight:700}
.goal-timing{display:grid;grid-template-columns:1fr 1fr;color:#52616a;font-size:10px}
.goal-title{display:grid;place-items:center;flex:1;min-height:2.4em;font-size:13px;font-weight:650;line-height:1.2}
.goal-check{display:none;position:absolute;top:7px;right:7px;border-radius:50%;width:18px;height:18px;background:#3e5d6c;color:#fff;font-size:11px;line-height:18px}
.goal-pictures [aria-pressed=true] .goal-check{display:block}
@media(max-width:520px){.goal-pictures{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

style.textContent+=`
.bistro #bistro-context,.bistro .profile-note{display:block;margin:0}
.bistro .builder-heading{justify-content:space-between;align-items:center;margin-bottom:16px}
.bistro #bistro-skip{margin-left:auto;margin-right:8px;padding:8px 10px;font-size:13px}
`;

const corner=document.createElement('nav');corner.className='corner-progress';corner.setAttribute('aria-label','Meal plan stages');
const stageNames=['Personal measurements (optional)','Routine','Preferences','Build meal'];
stageNames.forEach((name,i)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',name);button.innerHTML=`<span>${i+1}</span>`;button.onclick=()=>{question=[0,5,9,11][i];showQuestion();};corner.append(button);});
const profileStatus=document.createElement('button');profileStatus.type='button';profileStatus.className='profile-status';profileStatus.onclick=()=>{question=0;showQuestion();};corner.append(profileStatus);
app.querySelector('header').after(corner);
function updateCornerProgress(){
 const indicator=app.querySelector('.corner-progress');if(!indicator)return;
 indicator.style.setProperty('--progress',`${(step+1)*25}%`);
 indicator.setAttribute('role','progressbar');indicator.setAttribute('aria-valuemin','1');indicator.setAttribute('aria-valuemax','4');indicator.setAttribute('aria-valuenow',String(step+1));
 const complete=!skippedProfile&&['height','weight','age'].every(name=>form.elements[name].value!==''&&form.elements[name].validity.valid);
 indicator.querySelectorAll('button:not(.profile-status)').forEach((button,i)=>{button.classList.toggle('current',i===step);if(i===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
 const status=indicator.querySelector('.profile-status');
 status.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="3"/><path d="M3 20v-4a6 6 0 0 1 12 0v4M19 3v17m-2-13h2m-2 5h2m-2 5h2"/></svg><span aria-hidden="true">${complete?'✓':skippedProfile?'↷':'—'}</span>`;
 status.classList.toggle('complete',complete);status.setAttribute('aria-label',complete?'Personal measurements completed':skippedProfile?'Personal measurements skipped — optional':'Personal measurements not completed — optional');
}
form.addEventListener('input',()=>{skippedProfile=false;updateCornerProgress();});
style.textContent+=`.bistro .journey{display:none}.corner-progress{display:flex;justify-content:flex-end;align-items:center;gap:7px;margin:0 0 24px;position:sticky;top:8px;z-index:5;pointer-events:none}.bistro .corner-progress button{pointer-events:auto;padding:0;min-height:32px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:1px solid #e6eaed;background:#fff;color:#98a2aa;border-radius:50%;font-size:11px}.bistro .corner-progress .current{background:#edf3f6;border-color:#93a7b4;color:#405d6d}.bistro .corner-progress .profile-status{width:62px;border-radius:18px;margin-left:5px;gap:5px}.profile-status svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round}.bistro .corner-progress .complete{color:#5d8071;border-color:#b5cec1}.bistro header{padding-bottom:12px}`;
updateCornerProgress();

// Only metric captions are visible; supporting descriptions stay accessible.
skipProfile.setAttribute('aria-label','Skip optional measurements');
skipProfile.textContent='↷';
style.textContent+=`
.bistro .profile-note,.bistro #bistro-context,.bistro .quiet,.goal-title,.goal-timing{display:none!important}
.bistro #bistro-skip{font-size:26px;width:48px;padding:8px;color:#8c9c92}
.bistro{--bistro-green:#345e4d;--bistro-mint:#edf6ef;--bistro-peach:#f9ece5}
.bistro .metric-label{color:#647a6d;font-size:12px;letter-spacing:.02em}
.bistro input,.bistro select,.bistro textarea{border-color:#e2ebe5;border-radius:12px;transition:border-color .2s,box-shadow .2s}
.bistro input:focus,.bistro select:focus,.bistro textarea:focus{border-color:#8bb49b;outline:none;box-shadow:0 0 0 3px #edf6ef}
.bistro .actions button:not(.secondary){background:var(--bistro-green);box-shadow:0 5px 14px #345e4d15}
.bistro .corner-progress .current{background:var(--bistro-mint);border-color:#a2c4ad;color:var(--bistro-green)}
.bistro .sex-choices button[aria-pressed=true]{background:#f1f6f3;border-color:#9db6a8;color:var(--bistro-green)}
.bistro .goal-pictures button{border-color:#e8ece8;border-radius:16px;padding:8px;background:#fff;transition:transform .2s,border-color .2s,box-shadow .2s}
.bistro .goal-pictures button:hover{transform:translateY(-2px);border-color:#b6ccbc;box-shadow:0 6px 18px #315b4510}
.bistro .goal-pictures button[aria-pressed=true]{background:#f4f9f4;border-color:#87ab92;box-shadow:0 0 0 1px #87ab92}
.goal-check{background:var(--bistro-green)}.goal-art{border-radius:10px}
.bistro :focus-visible{outline-color:#789c84}
`;

// A single quiet progress rail, with the form and goal imagery as the focus.
style.textContent+=`
.bistro{max-width:960px;padding:40px 28px 48px;background:#fff}
.bistro>header{display:none}
.bistro .corner-progress{display:block;position:relative;top:auto;width:112px;height:3px;margin:0 auto 40px;background:#edf1ed;border-radius:4px;overflow:hidden;pointer-events:none}
.bistro .corner-progress button{display:none}
.corner-progress::after{content:'';display:block;height:100%;width:var(--progress,25%);background:#739b7c;border-radius:4px;transition:width .3s ease}
.bistro .question{max-width:640px;margin:0 auto 24px}
.bistro .fields{gap:24px 20px}
.bistro .metric-label{color:#68756b;font-size:12px;letter-spacing:.01em}
.bistro input,.bistro select,.bistro textarea{background:#fafcf9;border:1px solid #e8eee6;border-radius:14px;height:62px;color:#34463a}
.bistro .sex-choices button{height:62px;min-height:62px;border-radius:14px;border-color:#e8eee6;background:#fafcf9}
.bistro .sex-choices button[aria-pressed=true]{background:#ecf3e9;border-color:#b2c8aa;color:#45683f}
.goal-field{margin-top:8px}
.goal-pictures{gap:14px}
.bistro .goal-pictures button{padding:7px;border-radius:18px;border-color:#edf0ea;background:#fff}
.bistro .goal-pictures button[aria-pressed=true]{background:#f5f9f2;border-color:#9ab98b;box-shadow:0 0 0 1px #9ab98b}
.goal-art{border-radius:12px}
.bistro .actions{max-width:640px;margin:28px auto 0;align-items:center}
.bistro #bistro-skip{display:none!important}
.bistro #bistro-next{margin-left:auto;width:64px;height:52px;border-radius:26px;background:#416a49;box-shadow:none;font-size:28px}
.bistro #bistro-back{font-size:24px;color:#93a18f;padding-left:0}
@media(max-width:550px){.bistro{padding:24px 20px 32px}.bistro .corner-progress{margin-bottom:30px;width:88px}.bistro .fields{gap:20px 14px}.goal-pictures{gap:10px}.bistro input,.bistro select{font-size:24px}.bistro .actions{margin-top:24px}}
`;

// Meal building is the primary surface; personalisation is optional and reversible.
Object.entries({height:'175',weight:'75',age:'30'}).forEach(([name,value])=>{
 form.elements[name].placeholder=value;
 form.elements[name].setAttribute('aria-description','Example only. Leave empty to use standard portions.');
});
const builderNav=document.createElement('nav');builderNav.className='builder-navigation';builderNav.setAttribute('aria-label','Meal builder navigation');
let mealStep=0;
['Protein','Base','Vegetables and extras'].forEach((name,i)=>{const button=document.createElement('button');button.type='button';button.innerHTML=`<span class="meal-step-artwork" style="--art-position:${i*50}%" aria-hidden="true"></span>`;button.setAttribute('aria-label',`Step ${i+1} of 3: Choose ${name}`);button.onclick=()=>{question=11;showQuestion();mealStep=i;showMealStep();};builderNav.append(button);});
const profileToggle=document.createElement('button');profileToggle.type='button';profileToggle.className='personalise-toggle';profileToggle.setAttribute('aria-label','Optional personal measurements');profileToggle.innerHTML=bistroIcon('profile');
profileToggle.onclick=()=>{question=step===3?0:11;showQuestion();profileToggle.setAttribute('aria-pressed',String(step!==3));};builderNav.append(profileToggle);app.prepend(builderNav);
const mealActions=document.createElement('div');mealActions.className='meal-step-actions';
mealActions.innerHTML=`<button type="button" aria-label="Previous ingredient step">${bistroIcon('arrow-left')}</button><button type="button" aria-label="Next ingredient step">${bistroIcon('arrow-right')}</button>`;
builder.shadowRoot.querySelector('form').append(mealActions);
let displayedMealStep=null;
function showMealStep(){
 builderNav.dataset.stepLabel=`Choose ${['Protein','Base','Vegetables'][mealStep]}`;
 const previous=displayedMealStep;
 const fields=['protein','base','toppings'].map(name=>builder.shadowRoot.querySelector(`[data-stage="${name}"]`));
 fields.forEach((field,i)=>{field.getAnimations?.().forEach(animation=>animation.cancel());field.hidden=i!==mealStep;const button=builderNav.children[i];button.setAttribute('aria-current',i===mealStep?'step':'false');});
 if(previous!==null&&previous!==mealStep&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const direction=mealStep>previous?1:-1;
   fields[mealStep].animate?.([
     {opacity:0,transform:`translateX(${direction*24}px)`},
     {opacity:1,transform:'translateX(0)'},
   ],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
 }
 displayedMealStep=mealStep;
 mealActions.children[0].disabled=mealStep===0;mealActions.children[1].disabled=mealStep===2;
}
mealActions.children[0].onclick=()=>{mealStep=Math.max(0,mealStep-1);showMealStep();};
mealActions.children[1].onclick=()=>{mealStep=Math.min(2,mealStep+1);showMealStep();};
style.textContent+=`
.bistro .corner-progress,.bistro .builder-heading{display:none!important}
.builder-navigation{display:flex;align-items:center;gap:10px;max-width:640px;margin:0 auto 28px}
.bistro .builder-navigation button{display:grid;place-items:center;width:46px;height:46px;min-height:46px;padding:10px;border:1px solid #e7ede5;background:white;color:#a0aea0;border-radius:14px}
.builder-navigation svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.bistro .builder-navigation [aria-current=step]{background:#edf5e9;border-color:#a4be98;color:#4d7042}
.bistro .builder-navigation .personalise-toggle{margin-left:auto;border-style:dashed;color:#83937d}
.bistro input::placeholder{color:#c6cdc3;opacity:1}
`;
light.textContent+=`.meal-step-actions{display:flex;justify-content:space-between;margin-top:24px}.meal-step-actions button{width:48px;height:44px;padding:0;background:#416a49;color:white;border:0;border-radius:24px;font-size:24px}.meal-step-actions button:disabled{opacity:.2}.layout{margin-top:0}`;
question=11;showQuestion();showMealStep();

// One meal count: all selected daily meals are Bistro meals.
const meals=form.elements.meals,provided=form.elements.provided;
provided.closest('label').hidden=true;
provided.innerHTML=meals.innerHTML;
provided.value=meals.value;
meals.addEventListener('change',()=>{provided.value=meals.value;provided.setCustomValidity('');});
meals.closest('label').classList.add('wide');
const activity=form.elements.activity;activity.hidden=true;
const activityCards=document.createElement('div');activityCards.className='activity-cards';activityCards.setAttribute('role','group');activityCards.setAttribute('aria-label','Activity level');
const activityPaths=[
 '<circle cx="27" cy="11" r="5"/><path d="M22 20c0-5 9-5 10 0l2 10h11a3 3 0 0 1 0 6H31c-2 0-3-1-4-3v5h13c2 0 3 1 4 3l4 13a3 3 0 0 1-6 2l-4-12H25c-3 0-5-2-5-5Z"/><path class="equipment" d="M13 22v25h21M15 47v10m18-10v10M39 26h17m-4 0v30"/>',
 '<circle cx="35" cy="10" r="5"/><path d="M29 19c2-3 8-2 9 2l4 8 8 4a3 3 0 0 1-3 5l-9-5-3-5-3 12 8 13a3.5 3.5 0 0 1-6 4l-9-15c-1-2-1-4 0-7l3-10-7 7-6 3a3 3 0 0 1-3-5l6-4Z M24 41l6 6-9 12a3.5 3.5 0 0 1-6-4Z"/>',
 '<circle cx="32" cy="11" r="5"/><path d="M25 20h14l7 8 4-9a3 3 0 0 1 6 2l-5 13c-1 3-4 4-6 2l-7-7v11l5 15a3.5 3.5 0 0 1-7 2l-4-13-4 13a3.5 3.5 0 0 1-7-2l5-15V29l-7 7c-2 2-5 1-6-2L8 21a3 3 0 0 1 6-2l4 9Z"/><path class="equipment" d="M5 15h12m-10-4v8m8-8v8m32-4h12m-10-4v8m8-8v8"/>',
 '<circle cx="42" cy="10" r="5"/><path d="M31 18c3-3 7-2 9 1l6 9 9 1a3 3 0 0 1 0 6l-11-1c-1 0-2-1-3-2l-4-5-8 11 10 6c2 1 3 3 1 5l-8 11a3.5 3.5 0 0 1-6-4l6-8-13-8c-3-2-3-5-1-8l7-9-6 1-5 7a3 3 0 0 1-5-3l6-9c1-1 2-2 4-2Z M17 40l6 4-7 9H5a3 3 0 0 1 0-6h8Z"/>'
];
[...activity.options].forEach((option,i)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',option.getAttribute('aria-label')||option.value);button.setAttribute('aria-pressed',String(i===activity.selectedIndex));button.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${activityPaths[i]}</svg>`;button.onclick=()=>{activity.selectedIndex=i;activityCards.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));};activityCards.append(button);});
/* Lucide Icons, Copyright (c) 2026 Lucide Icons and Contributors.
Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE. */
const activityArtwork=[
 'M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3|M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z|M5 18v2|M19 18v2',
 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z|M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z|M16 17h4|M4 13h4',
 'M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z|m2.5 21.5 1.4-1.4|m20.1 3.9 1.4-1.4|M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z|m9.6 14.4 4.8-4.8',
 'M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4'
];
activityCards.querySelectorAll('button').forEach((button,i)=>{button.innerHTML=bistroIcon(['armchair','footprints','dumbbell','flame'][i]);});
activityCards.querySelectorAll('button').forEach((button,i)=>{
 const label=document.createElement('span');label.className='activity-label';
 label.textContent=['Mostly seated','Light activity','Regular training','Very active'][i];
 button.append(label);
});
activity.after(activityCards);
// Keep personal inputs across reloads; never store placeholder/example values.
const {readProfile,saveProfile,PROFILE_FIELDS}=await import('/bistro-profile.js');
let profileStorage;
try{profileStorage=window.localStorage;}catch{}
const savedProfile=readProfile(profileStorage);
if(savedProfile){
 PROFILE_FIELDS.forEach(name=>{
  const field=form.elements[name],value=savedProfile[name];
  if(value===undefined)return;
  if(field.tagName==='SELECT'&&![...field.options].some(option=>option.value===value))return;
  field.value=value;
  if(!field.validity.valid)field.value='';
 });
 provided.value=meals.value;
 choices.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String([1,2,0][i]===sex.selectedIndex)));
 goalCards.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===goal.selectedIndex)));
 activityCards.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===activity.selectedIndex)));
 showQuestion();
}
const persistProfile=()=>saveProfile(profileStorage,Object.fromEntries(PROFILE_FIELDS.map(name=>[name,form.elements[name].value])));
form.addEventListener('input',persistProfile);
form.addEventListener('change',persistProfile);
form.addEventListener('click',persistProfile);
// Visible Bistro UI: icons, quantities and units only.
style.textContent+=`.bistro .metric-label{display:block!important}.bistro .field-symbol{display:none!important}.bistro .activity-cards button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.activity-label{font-size:12px;font-weight:500;line-height:1.35;text-align:center}.activity-cards{align-items:stretch}@media(max-width:420px){.activity-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
builder.shadowRoot.querySelector('.recipe-oil').insertAdjacentHTML('afterbegin',bistroIcon('bottle-wine'));
builder.shadowRoot.querySelector('#reset').innerHTML=bistroIcon('reset');
light.textContent+=`.meal-step-actions svg,#reset svg{width:24px;height:24px;display:block;margin:auto}.ingredient-icon svg{width:30px;height:30px;stroke-width:1.75}.stage-heading,.stage-title{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)}.tile{justify-content:flex-start!important}.ingredient-name{position:static;width:auto;height:auto;overflow:visible;clip-path:none;min-width:0;overflow-wrap:anywhere}.ingredient-icon{flex:0 0 30px}`;
light.textContent+=`.food-weight,.recipe-weights,.recipe-oil>span,#macro-labels text[y="27"]{display:none!important}.nutrition-target svg,.recipe-oil>svg{display:block;width:23px;height:23px;margin:0 0 8px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.nutrition-target b{display:block}`;
const activityIconStyle=document.createElement('style');activityIconStyle.textContent='.bistro .activity-cards svg{width:36px!important;height:36px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.bistro .activity-cards button{min-height:96px!important}.bistro .activity-cards button[aria-pressed=true]:after{display:none!important}';document.head.append(activityIconStyle);
style.textContent+=`.activity-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.bistro .activity-cards button{padding:12px 6px;background:white;color:#91a194;border:1px solid #e2eae1;border-radius:14px}.activity-cards svg{width:54px;max-width:100%;height:60px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.bistro .activity-cards button[aria-pressed=true]{background:#edf5e9;border-color:#9bb48d;color:#476b3d}`;
style.textContent+=`.bistro .activity-cards button{position:relative;min-height:112px;border-radius:18px;color:#82958a;transition:background .2s,border-color .2s,transform .2s}.activity-cards svg{width:48px;height:56px;fill:currentColor;stroke:none}.activity-cards .equipment{fill:none;stroke:currentColor;stroke-width:2.5}.bistro .activity-cards button:hover{background:#f7faf8;border-color:#a8bbae;transform:translateY(-2px)}.bistro .activity-cards button[aria-pressed=true]{background:#eef5f0;color:#365e48;border-color:#6e927b}.bistro .activity-cards button[aria-pressed=true]:after{content:'';position:absolute;bottom:12px;left:calc(50% - 3px);width:6px;height:6px;border-radius:50%;background:currentColor}.bistro .activity-cards button:focus-visible{outline:2px solid #365e48;outline-offset:3px}`;

// Personal targets are separate from ingredient navigation.
profileToggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>';
profileToggle.setAttribute('aria-label','Personal nutrition targets');profileToggle.title='Personal nutrition targets';
const targetControls=document.createElement('div');targetControls.className='personal-target-controls';targetControls.append(profileToggle);app.querySelector('#bistro-meal').prepend(targetControls);
const additions=document.createElement('div');additions.className='meal-additions';
const oilControl=builder.shadowRoot.querySelector('.recipe-oil');
const oilName=document.createElement('span');oilName.className='addition-name';oilName.innerHTML=generatedIngredientIcon('oil')+'<span>Olive oil</span>';oilControl.prepend(oilName);oilControl.querySelector('svg')?.remove();additions.append(oilControl);
for(const [key,label,max,stepSize] of [['sugar','Sugar',30,1],['salt','Salt',5,0.1]]){
 const row=document.createElement('div');row.className='addition-row';
 row.innerHTML=`<span class="addition-name">${generatedIngredientIcon(key)}<span>${label}</span></span><label class="portion"><input type="range" aria-label="${label} in grams" data-portion="${key}" min="0" max="${max}" step="${stepSize}" value="0"><output>0 g</output></label>`;additions.append(row);
}
builder.shadowRoot.querySelector('.demo-note').after(additions);
builder.shadowRoot.querySelector('#reset').addEventListener('click',()=>{additions.querySelectorAll('input').forEach(input=>input.value='0');builder.updateMacros();});
