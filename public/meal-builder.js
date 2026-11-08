import {generatedIngredientIcon} from './bistro/generated-ingredient-icons.js';
import {fitPortions,energy} from './nutrition-plan.js';
import {bistroIcon,iconBody} from './bistro/icons.js';
const groups = [
  ['format', 'Wrap or bowl', [['Wrap',0],['Bowl',0]]],
  ['base', 'Choose one base', [['Jasmine Rice',0],['Rice Berry',0],['Mashed Potatoes',0],['Roasted Potatoes',0],['Pumpkin',0],['Quinoa · 100 g',50]]],
  ['protein', 'Choose one protein', [['Grilled Chicken · 200 g',0],['Tofu · 1 block',0],['Dolly Fish · 150 g',0],['Tempeh · 100 g',30],['Shrimp · 100 g',50],['Tuna · 80 g',50],['Tenderloin Beef · 200 g',150],['Grilled Seabass · 200 g',150],['Salmon · 150 g',200],['AU Beef Picanha · 200 g',200],['Eggs · 5',0]]],
  ['toppings', 'Choose five vegetables & toppings', [['Broccoli',0],['Carrot',0],['Zucchini',0],['Cherry tomatoes',0],['Japanese cucumber',0],['Bell pepper',0],['Red oak',0],['Green cos',0],['Edamame',0],['Corn',0],['Pumpkin',0],['Red radish',0],['Shallot',0],['Cheddar cheese',25],['Bacon',30],['Feta cheese',30],['Mango',30],['Blueberry',50],['Avocado',50],['Asparagus',50]]],
  ['cooking', 'Vegetable preparation', [['Grill with olive oil',0],['Boil in water',0]]],
  ['sauce', 'Choose one sauce', ['Thai Spicy Dipping','Seafood sauce','Teriyaki sauce','Demi-glace sauce','Japanese sesame','Garlic coriander','Spicy Aioli','Caesar sauce','Cashew Nut sauce','Balsamic','Pepper sauce','Gravy pepper sauce','Sriracha Mayo','BBQ sauce'].map(name=>[name,0])]
];

const standardPortions={base:150,protein:200,toppings:50,sauce:30,oil:0,sugar:0,salt:0};

class SuccessMealBuilder extends HTMLElement {
  connectedCallback() {
    if(this.shadowRoot) return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:block;color:#fff;font-family:Inter,Arial,sans-serif}*{box-sizing:border-box}
      .intro{display:flex;justify-content:space-between;gap:20px;align-items:center;margin:12px 0 28px}.eyebrow{color:#ef4444;font-size:11px;letter-spacing:.16em;font-weight:800;text-transform:uppercase}h2{font-size:clamp(28px,5vw,48px);letter-spacing:-.045em;margin:8px 0;text-transform:uppercase}.start{white-space:nowrap;color:#aaa}.start strong{display:block;color:#fff;font-size:30px}
      .layout{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:28px;align-items:start}fieldset{border:0;padding:0;margin:0 0 30px;min-width:0}legend{font-size:18px;font-weight:800;margin-bottom:14px}.number{display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;background:#ef4444;border-radius:50%;font-size:13px;margin-right:9px}.options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.option{position:relative;cursor:pointer}.option input{position:absolute;opacity:0;width:1px;height:1px}.tile{height:100%;min-height:66px;display:flex;flex-direction:column;justify-content:center;gap:6px;border:1px solid #333;border-radius:10px;padding:12px;background:#111;font-size:13px;line-height:1.35}.tile small{color:#aaa}.option input:checked+.tile{border-color:#ef4444;background:#321313;box-shadow:inset 0 0 0 1px #ef4444}.option input:checked+.tile small{color:#ff9a9a}.option input:focus-visible+.tile{outline:2px solid white;outline-offset:3px}.option input:disabled+.tile{opacity:.4;cursor:not-allowed}.hint{color:#aaa;font-size:12px;margin:0 0 12px}
      aside{position:sticky;top:95px;background:#111;border:1px solid #333;border-radius:16px;padding:22px}h3{font-size:21px;margin:0 0 20px}dl{margin:0}dt{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#999;margin-top:17px}dd{margin:6px 0 0;font-size:14px;line-height:1.6}.total{border-top:1px solid #333;margin-top:22px;padding-top:20px;display:flex;justify-content:space-between;align-items:center}.total strong{font-size:30px}.progress{font-size:12px;color:#aaa;line-height:1.6}button{font:inherit;cursor:pointer;border-radius:8px;min-height:44px;padding:12px;border:1px solid #444;color:white;background:#222;width:100%;margin-top:10px}button.primary{background:#dc2626;border-color:#dc2626;font-weight:800}button:disabled{opacity:.4;cursor:not-allowed}button:focus-visible{outline:2px solid white;outline-offset:3px}.receipt{border-top:1px solid #444;margin-top:20px;padding-top:14px;white-space:pre-line;font-size:14px;line-height:1.7}[hidden]{display:none!important}
      @media(max-width:850px){.layout{grid-template-columns:1fr}aside{position:static}.options{grid-template-columns:repeat(2,minmax(0,1fr))}.intro{align-items:start}.start strong{font-size:25px}}
    </style><div class="intro"><div><div class="eyebrow">Muscle Bistro</div><h2>Build your own meal.</h2></div><div class="start">Starting at<strong>฿180</strong></div></div>
    <div class="layout"><form>${groups.map(([key,title,items],i)=>`<fieldset><legend><span class="number">${i+1}</span>${title}</legend>${key==='base'?'<p class="hint">150 g per serve · Quinoa 100 g</p>':''}${key==='toppings'?'<p class="hint" id="count">0 of 5 selected · Premium toppings carry the listed surcharge.</p>':''}<div class="options">${items.map(([name,price],j)=>`<label class="option"><input type="${key==='toppings'?'checkbox':'radio'}" name="${key}" value="${j}"><span class="tile">${name}<small>${price?`+฿${price}`:'Included'}</small></span></label>`).join('')}</div></fieldset>`).join('')}</form><aside><h3>Your meal</h3><dl id="summary"></dl><div class="total"><span>Total</span><strong id="total">฿180</strong></div><p class="progress" id="progress" aria-live="polite"></p><button class="primary" id="review" disabled>Review your meal</button><button id="reset">Start again</button><div class="receipt" id="receipt" hidden></div></aside></div>`;
    root.querySelector('form').addEventListener('submit',e=>e.preventDefault());
    root.addEventListener('change',()=>this.update());
    root.querySelector('#reset').addEventListener('click',()=>{root.querySelector('form').reset();this.manualPortions=false;this.update();});
    root.querySelector('#review').addEventListener('click',()=>{const receipt=root.querySelector('#receipt');receipt.textContent=`Your custom meal\n\n${this.lines.join('\n')}\n\nTotal: ฿${this.total}\n\nShow this summary to café staff. No order has been sent.`;receipt.hidden=false;receipt.scrollIntoView({behavior:'smooth',block:'nearest'});});
    this.installMacros();
    const form=root.querySelector('form');
    ['protein','base','toppings','cooking','sauce','format'].forEach((key,i)=>{
      const field=form.querySelector(`input[name="${key}"]`).closest('fieldset');
      form.append(field);
      field.dataset.stage=key;
      if(i>2)field.hidden=true;
      field.querySelector('legend').innerHTML=`<span class="number">${i+1}</span>${{protein:'Protein',base:'Carbs',toppings:'Vegetables & extras',cooking:'Preparation',sauce:'Sauce',format:'Serve as'}[key]}`;
    });
    root.querySelector('.intro').remove();
    root.querySelectorAll('.tile small').forEach(label=>{if(label.textContent==='Included')label.remove();});
    root.querySelector('style').textContent+=`
      fieldset{margin-bottom:22px}legend{font-size:16px;margin-bottom:10px}.number{width:22px;height:22px;font-size:11px;background:#ffffff10;color:#aaa}.options{gap:7px}.tile{min-height:66px;padding:10px;gap:4px;font-size:12px}.ingredient-icon{font-size:18px}.portion{margin:12px 0 0}.hint{font-size:11px}.layout{gap:24px}aside{border:0;background:transparent;padding:0 12px}.macro-chart{max-width:280px}.demo-note{font-size:12px}.demo-note strong{font-size:22px;color:#fff}.summary-details{margin-top:12px}@media(max-width:850px){aside{padding:0;width:100%}.macro-chart{max-width:220px}}
    `;
    root.querySelectorAll('.option').forEach(label=>{
      const input=label.querySelector('input');
      const name=groups.find(group=>group[0]===input.name)[2][Number(input.value)][0];
      input.setAttribute('aria-label',name);
      label.title=name;
      const tile=label.querySelector('.tile');
      const icon=tile.querySelector('.ingredient-icon');
      const title=document.createElement('span');title.className='ingredient-name';title.textContent=name.split(' · ')[0];
      const check=document.createElement('span');check.className='selection-mark';check.setAttribute('aria-hidden','true');check.innerHTML='<svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7"/></svg>';
      tile.replaceChildren(icon,title,check);
    });
    // Keep the menu's shared five-topping allowance while visually separating extras.
    const toppingOptions=root.querySelector('[data-stage="toppings"] .options');
    const extras=document.createElement('div');extras.className='extras-options';extras.setAttribute('role','group');extras.setAttribute('aria-label','Optional extras');
    toppingOptions.after(extras);
    const extrasTitle=document.createElement('p');extrasTitle.className='extras-title';extrasTitle.textContent='Extras';extras.before(extrasTitle);
    [...toppingOptions.children].forEach(label=>{const i=Number(label.querySelector('input').value);if(i>=13&&i<=18)extras.append(label);});
    root.querySelectorAll('.portion').forEach(label=>{
      [...label.childNodes].filter(node=>node.nodeType===3).forEach(node=>node.remove());
    });
    root.querySelector('.demo-note').innerHTML='<strong id="kcal">0</strong> kcal';
    root.querySelector('.demo-note').title='Illustrative demo estimates — not verified nutrition';
    const reset=root.querySelector('#reset');
    reset.textContent='↺';reset.title='Start again';reset.setAttribute('aria-label','Start again');
    root.querySelector('style').textContent+=`
      legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
      .hint,.summary-details,.total,.progress,#review,.receipt{display:none!important}
      .layout{grid-template-columns:minmax(0,560px) minmax(260px,1fr);gap:clamp(24px,6vw,90px)}
      fieldset{margin:0 0 28px}.tile{min-height:64px;align-items:center;padding:12px}.ingredient-icon{font-size:30px}
      .options{grid-template-columns:repeat(3,minmax(0,1fr))}.portion{margin:12px 0 0}
      aside{top:32px;padding:16px 0;display:flex;flex-direction:column;align-items:center}
      .macro-chart{max-width:400px}.demo-note strong{font-size:32px}.demo-note{margin-bottom:16px}
      #macro-labels text[y="27"]{display:none}
      #reset{width:44px;border:0;background:transparent;color:#888;font-size:28px;padding:0;margin-top:16px}
      @media(max-width:850px){.layout{gap:24px}.macro-chart{max-width:240px}aside{padding:0;position:static}.demo-note strong{font-size:26px}fieldset{margin-bottom:24px}.tile{min-height:58px}#reset{position:absolute;right:4px;top:4px;margin:0}:host{position:relative}}
    `;
    root.querySelector('style').textContent+=`
      fieldset{--accent:#ff9585;--wash:#ff958510;border:1px solid #ff958526;border-left:3px solid var(--accent);border-radius:18px;padding:14px 16px 8px;background:var(--wash);margin-bottom:18px}
      fieldset[data-stage="base"]{--accent:#ead6a1;--wash:#ead6a10a;border-color:#ead6a126;border-left-color:var(--accent)}
      fieldset[data-stage="toppings"]{--accent:#b7bcc8;--wash:#b7bcc80a;border-color:#b7bcc826;border-left-color:var(--accent)}
      .extras-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;border-top:1px solid #ffffff18;padding-top:12px;margin-top:12px}
      .tile{background:transparent;border-color:transparent;border-radius:12px;min-height:60px}
      .ingredient-icon{color:var(--accent);opacity:.65}
      .option input:checked+.tile{background:var(--wash);border-color:var(--accent);box-shadow:none}
      .option input:checked+.tile .ingredient-icon{color:var(--accent);opacity:1}
      .option:hover .ingredient-icon{opacity:1}
      .portion{gap:18px;margin:8px 4px 0;min-height:36px}
      .portion output{font-size:13px;color:var(--accent);min-width:48px;text-align:right}
      .portion input{appearance:none;-webkit-appearance:none;height:28px;background:transparent;cursor:pointer;margin:0;accent-color:var(--accent)}
      .portion input::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:var(--accent);opacity:.65}
      .portion input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:var(--accent);border:2px solid #171717;margin-top:-5px;box-shadow:0 0 0 1px var(--accent)}
      .portion input::-moz-range-track{height:3px;border-radius:3px;background:var(--accent)}
      .portion input::-moz-range-thumb{width:10px;height:10px;border-radius:50%;background:var(--accent);border:2px solid #171717}
      .portion input:focus-visible{outline:1px solid var(--accent);outline-offset:4px;border-radius:8px}
      @media(max-width:850px){fieldset{padding:10px 12px 6px;margin-bottom:14px}.portion{gap:12px}}
    `;
    root.querySelector('style').textContent+=`
      fieldset{border:0;border-top:1px solid #ffffff16;border-radius:0;background:none;padding:20px 0 0;margin-bottom:28px}
      fieldset[data-stage="base"],fieldset[data-stage="toppings"]{border-color:#ffffff16}
      legend{position:static;width:auto;height:auto;overflow:visible;clip-path:none;padding:0 12px 0 0;margin:0 0 14px;font-size:15px;letter-spacing:-.02em;font-weight:600;color:#eee}
      .number{background:none;color:var(--accent);font-size:11px;width:auto;height:auto;margin-right:10px;font-weight:500}
      .options,.extras-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .tile{flex-direction:row;justify-content:space-between;align-items:center;min-height:48px;padding:12px 14px;border:1px solid #ffffff14;border-radius:8px;background:#ffffff03;gap:8px}
      .ingredient-name{font-size:13px;font-weight:500;color:#c6c6c9;line-height:1.35;flex:1}
      .ingredient-icon{flex:0 0 20px;opacity:.65;color:color-mix(in srgb,var(--accent) 55%,#aaa);font-size:0}
      .ingredient-icon svg{width:20px;height:20px;stroke-width:1.4}
      .selection-mark{width:16px;height:16px;flex:0 0 16px;opacity:0;color:var(--accent)}
      .selection-mark svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
      .option input:checked+.tile{border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:var(--wash)}
      .option input:checked+.tile .ingredient-name{color:#fff}.option input:checked+.tile .selection-mark{opacity:1}
      .option:hover .tile{background:#ffffff08;border-color:#ffffff35}
      .extras-title{font-size:12px;color:#999;margin:18px 0 9px}.extras-options{border:0;padding:0;margin:0}
      .portion{margin:14px 2px 0}.portion output{font-size:12px}.layout{gap:48px}
      @media(max-width:850px){fieldset{padding-top:16px;margin-bottom:22px}.layout{gap:18px}.tile{padding:11px 12px}.ingredient-name{font-size:12px}}
    `;
    root.querySelector('.demo-note').innerHTML='≈ <strong id="kcal">0</strong> kcal';
    root.querySelector('.demo-note').insertAdjacentHTML('beforebegin','<div class="nutrition-target" aria-live="polite"></div>');
    root.querySelector('.macro-chart').insertAdjacentHTML('afterend','<div class="nutrition-status" aria-live="polite"></div><details class="nutrition-method"><summary>ⓘ</summary><p>Adult planning estimate, not a prescribed diet. Daily energy uses Mifflin–St Jeor and a coarse activity factor. Training frequency sets a minimum activity band; it is not added again as exercise calories. Muscle gain uses a 5% surplus and 1.6 g protein/kg/day. Meal targets divide the daily estimate equally across Bistro meals, assuming these cover the day. Ingredient nutrition is illustrative, not kitchen-verified; preparation, oil and sauces can change it. Review targets with a qualified dietitian.</p></details>');
    root.querySelector('style').textContent+=`.nutrition-target{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 20px;font-size:12px}.nutrition-target span,.meal-caption{display:block;font-size:11px;opacity:.7;margin-bottom:5px}.nutrition-target b{font-size:19px;font-weight:600}.nutrition-target small{display:block;margin-top:5px}.meal-caption{margin-bottom:4px}.nutrition-status{font-size:12px;line-height:1.7;text-align:center;max-width:100%;margin-top:12px}.nutrition-method{font-size:11px;line-height:1.6;max-width:350px;opacity:.75;margin-top:10px}.nutrition-method summary{cursor:pointer;list-style:none;text-align:center}.nutrition-method p{margin:10px 0}#macro-labels text[y="27"]{display:block}.food-weight{display:block;font-size:12px;margin:12px 0 0;opacity:.75}.nutrition-target,.nutrition-status,.nutrition-method{grid-column:1/-1}`;
    root.querySelectorAll('[data-portion]').forEach(input=>{input.closest('.portion').insertAdjacentHTML('beforebegin','<span class="food-weight"></span>');});
    // Recipe quantities are editable demo amounts, not confirmed kitchen limits.
    root.querySelector('[data-portion="base"]').max='800';
    root.querySelector('[data-portion="protein"]').max='400';
    root.querySelector('.nutrition-status').insertAdjacentHTML('afterend','<div class="recipe-weights"></div><div class="recipe-oil"><span>Olive oil · added fat</span><label class="portion"><input aria-label="Olive oil in grams" data-portion="oil" type="range" min="0" max="40" step="0.5" value="0"><output>0 g</output></label></div><button class="fit-meal" type="button">Fit meal to target</button>');
    root.querySelector('.fit-meal').onclick=()=>{this.manualPortions=false;this.update();};
    root.querySelector('.fit-meal').setAttribute('aria-label','Fit meal to target');
    root.querySelector('.fit-meal').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5M6.1 7a7 7 0 0 1 11.55-2.6L20 7M4 17l2.35 2.6A7 7 0 0 0 17.9 17"/></svg>';
    root.querySelector('.recipe-oil>span').textContent='Olive oil';
    root.querySelector('.nutrition-method').hidden=true;
    root.querySelector('style').textContent+=`.nutrition-status{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:0!important;overflow:hidden!important;clip-path:inset(50%)!important}.fit-meal svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}`;
    root.querySelector('.nutrition-method p').append(' Recipe fitting uses a 30% energy-from-fat planning split, with carbohydrates filling the remaining energy. Added olive oil is shown and editable. Food weights use the demo nutrition table and are not confirmed kitchen serving sizes.');
    root.querySelector('style').textContent+=`.recipe-weights{font-size:12px;line-height:1.8;width:100%;margin:12px 0}.recipe-weights div{display:flex;justify-content:space-between;gap:10px}.recipe-oil{width:100%;font-size:12px;margin-top:8px}.recipe-oil .portion{margin:8px 0}.recipe-oil output{color:inherit}.fit-meal{width:auto;background:#416a49;color:#fff;border:0;font-size:12px}.recipe-weights,.recipe-oil,.fit-meal{grid-column:1/-1}`;
    this.update();
  }
  installMacros(){
    const root=this.shadowRoot;
    const icons=['🍗','🌾','🥑'];
    root.querySelector('style').textContent+=`
      .layout{grid-template-columns:minmax(0,1fr) 370px}aside{background:radial-gradient(ellipse at top,#252022,#111 65%);max-height:calc(100vh - 110px);overflow:auto;scrollbar-width:thin}.macro-chart{position:relative;width:min(100%,290px);margin:12px auto 22px;aspect-ratio:1}.macro-chart svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 9px 18px #0006)}.macro-chart path{stroke:#171518;stroke-width:3;stroke-linejoin:round}.chart-center{position:absolute;inset:28%;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}.chart-center strong{font-size:42px;letter-spacing:-.06em;font-variant-numeric:tabular-nums}.chart-center span{font-size:10px;letter-spacing:.15em;color:#aaa;text-transform:uppercase}.macro-legend{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.macro-stat{text-align:center;background:#ffffff06;border:1px solid #ffffff0b;border-radius:12px;padding:12px 3px}.macro-stat b{display:block;font-size:21px;margin-top:8px;font-variant-numeric:tabular-nums}.macro-stat small{font-size:11px;color:#bbb}.macro-icon{font-size:22px}.demo-note{font-size:11px;color:#a6a0a3;text-align:center;margin:14px 0 20px;line-height:1.5}.portion{display:flex;align-items:center;gap:12px;margin:12px 0 18px;font-size:12px;color:#bbb}.portion input{flex:1;min-width:0;accent-color:#f87171}.portion output{color:white;min-width:42px;font-variant-numeric:tabular-nums}.ingredient-icon{font-size:24px}.tile{min-height:98px}.macro-title{display:flex;justify-content:space-between;align-items:center}.macro-title span{font-size:10px;letter-spacing:.1em;color:#ffb3a5;border:1px solid #ffb3a533;border-radius:30px;padding:5px 8px}.summary-details{margin-top:20px}.summary-details summary{cursor:pointer;font-size:13px;color:#aaa} @media(max-width:850px){.layout{display:flex;flex-direction:column}.layout form{width:100%}aside{order:-1;position:static;width:100%;max-height:none}.macro-chart{width:230px}.chart-center strong{font-size:35px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
    `;
    const shapes={
      chicken:'M5 11L2 7V14C2 18 6 20 11 20C16 20 19 17 19 13V8C19 5 15 4 13 7L12 11Z M14 5V3L16 4L18 2L19 6 M19 8L23 10L19 11 M16 8H16.1 M7 13C7 16 11 17 13 14 M8 20V23 M14 20V23',
      pig:'M5 9L5 3L10 6C13 5 17 6 19 9L22 10V15L19 16L18 21H15L14 18H9L8 21H5L4 16C1 13 2 10 5 9Z M17 10H17.1 M20 12V13 M3 11C0 11 0 7 2 7',
      egg:'M12 2C7 2 3 12 3 16A9 7 0 0 0 21 16C21 12 17 2 12 2Z',
      tofu:'M3 7L12 2L21 7V18L12 23L3 18Z M3 7L12 12L21 7 M12 12V23',
      shrimp:'M20 4C14 0 5 3 3 10C0 19 10 24 16 19L12 16C8 19 5 15 7 12C9 9 14 10 17 7Z M5 7L9 10 M3 12L7 13 M4 17L8 16 M15 4H15.1 M19 5L23 2 M18 7L23 8',
      cow:'M5 7L2 3V9L6 11 M19 7L22 3V9L18 11 M6 7L12 5L18 7L17 19L12 22L7 19Z M8 16H16 M9 10V11 M15 10V11 M10 19H10.1 M14 19H14.1',
      meat:'M3 11C3 5 8 2 14 3C20 4 23 9 20 14C18 17 14 16 12 19C8 24 2 19 3 11Z M7 11C7 7 12 6 15 8C18 10 14 12 11 12C9 12 10 17 7 15Z',
      fish:'M3 12C8 4 16 4 20 12C16 20 8 20 3 12Z M3 12L1 7V17Z M15 9V9.1 M11 7C14 10 14 14 11 17',
      rice:'M3 12H21C20 18 17 21 12 21C7 21 4 18 3 12Z M6 9L8 7 M10 8L12 6 M14 8L16 6 M18 9L20 7',
      potato:'M5 7C9 2 17 3 20 8C23 14 17 21 10 21C3 21 1 13 5 7Z M8 9L9 8 M14 14L15 13 M8 16L9 15',
      pumpkin:'M12 6C3 2 0 11 4 18C7 23 10 20 12 21C14 20 17 23 20 18C24 11 21 2 12 6Z M12 6V2 M12 6C7 10 7 17 12 21 M12 6C17 10 17 17 12 21',
      grain:'M12 22V4 M12 10C6 10 4 6 4 3C9 3 12 6 12 10Z M12 16C18 16 20 12 20 9C15 9 12 12 12 16Z M12 19C6 19 4 15 4 12C9 12 12 15 12 19Z',
      leaf:'M4 20C0 9 8 3 21 3C21 16 15 23 4 20Z M4 20L16 8',
      broccoli:'M9 15H15L16 22H8Z M7 15C1 16 0 8 5 7C4 1 12 0 14 4C20 1 24 9 20 12C19 16 15 17 12 14C10 16 8 16 7 15Z',
      corn:'M8 4C8 0 16 0 16 4V15C16 20 8 20 8 15Z M8 6H16 M8 10H16 M8 14H16 M12 2V18 M3 10C3 18 7 22 12 22C17 22 21 18 21 10C16 12 16 19 12 22C8 19 8 12 3 10Z',
      carrot:'M6 10L2 22L16 15C21 11 11 4 6 10Z M14 7L17 2 M17 9L22 6 M6 13L9 15',
      round:'M12 5C2 2 0 16 7 21C10 23 14 23 17 21C24 16 22 2 12 5Z M8 3L12 6L16 3 M12 6V1',
      cheese:'M3 10L17 3L22 10V21H3Z M3 10H22 M7 15H7.1 M16 17H16.1',
      avocado:'M12 2C8 2 8 8 4 13C0 19 6 23 12 23C18 23 24 19 20 13C16 8 16 2 12 2Z M16 16A4 4 0 1 1 8 16A4 4 0 1 1 16 16',
      bowl:'M2 10H22C21 18 17 22 12 22C7 22 3 18 2 10Z M16 10L21 2',
      wrap:'M4 8L10 22L15 22L21 7 M4 8C4 2 21 2 21 7C21 12 4 13 4 8Z M7 13L17 17',
      drop:'M12 2C10 7 4 11 4 16A8 8 0 0 0 20 16C20 11 14 7 12 2Z M8 16C8 19 10 20 12 20',
      oil:'M9 2H15V6L18 10V22H6V10L9 6Z M6 13H18 M9 2V6H15'
    };
    const ingredientIcons={format:['wrap','bowl'],base:['rice','riceberry','mash','potatoes','pumpkin','quinoa'],protein:['chicken','tofu','pangasius','tempeh','shrimp','tuna','tenderloin','seabass','salmon','picanha','egg'],toppings:['broccoli','carrot','zucchini','tomatoes','cucumber','pepper','oak','cos','edamame','corn','pumpkin','radish','shallot','cheddar','bacon','feta','mango','blueberries','avocado','asparagus'],sauce:['sauce-thai','sauce-seafood','sauce-teriyaki','sauce-demi','sauce-sesame','sauce-garlic','sauce-aioli','sauce-caesar','sauce-cashew','sauce-balsamic','sauce-pepper','sauce-gravy','sauce-sriracha','sauce-bbq'],cooking:['grill','boil']};
    root.querySelector('style').textContent+=`.ingredient-icon{display:flex;align-items:center;justify-content:center;color:#c7c7c7}.ingredient-icon svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.option input:checked+.tile .ingredient-icon{color:#fff}`;
    root.querySelectorAll('.option').forEach(label=>{const input=label.querySelector('input');const icon=document.createElement('span');icon.className='ingredient-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=generatedIngredientIcon(ingredientIcons[input.name]?.[Number(input.value)]);label.querySelector('.tile').prepend(icon);});
    root.querySelectorAll('fieldset').forEach(field=>{const key=field.querySelector('input').name;if(!['base','protein','toppings','sauce'].includes(key))return;const grams=standardPortions[key];field.insertAdjacentHTML('beforeend',`<label class="portion">${key==='toppings'?'Each topping':'Portion'} <input aria-label="${key} portion in grams" data-portion="${key}" type="range" min="${key==='sauce'?10:25}" max="${key==='sauce'?80:300}" step="5" value="${grams}"><output>${grams} g</output></label>`);});
    root.querySelector('style').textContent+=`
      aside{max-height:none;overflow:visible}.macro-title h3{font-size:18px;margin:0}.macro-chart{width:240px;margin:14px auto}.demo-note{margin:10px 0;font-size:10px}
      @media(max-width:850px){aside{padding:16px;display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,.8fr);gap:10px 12px}.macro-title{grid-column:1/-1}.macro-title span{font-size:8px}.macro-chart{width:100%;max-width:190px;margin:0 auto;align-self:center}.chart-center strong{font-size:30px}.chart-center span{font-size:8px}.macro-legend{grid-template-columns:1fr;gap:5px;align-self:center}.macro-stat{display:grid;grid-template-columns:25px 1fr;text-align:left;padding:7px;align-items:center}.macro-stat b{grid-column:2;margin:0;font-size:18px}.macro-icon{grid-row:1/3;font-size:19px}.macro-stat small{font-size:10px}.demo-note,.summary-details,.total,.progress,aside>button,.receipt{grid-column:1/-1}.summary-details{margin:0}.total{margin:0;padding-top:10px}.total strong{font-size:24px}.progress{margin:0}aside>button{margin:0}.intro{gap:10px}h2{font-size:26px}.start{font-size:11px}.start strong{font-size:22px}}
    `;
    const summary=root.querySelector('#summary');const details=document.createElement('details');details.className='summary-details';details.innerHTML='<summary>Meal ingredients</summary>';summary.before(details);details.append(summary);
    root.querySelector('h3').outerHTML=`<div class="macro-title"><h3>Your meal, balanced.</h3><span>LIVE PREVIEW</span></div><div class="macro-chart" role="img" aria-label="Macro calorie distribution"><svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="110" fill="none" stroke="#ffffff09" stroke-width="43"/><g id="macro-arcs"></g></svg><div class="chart-center"><strong id="kcal">0</strong><span>kcal / meal</span></div></div><div class="macro-legend">${['Protein','Carbs','Fat'].map((name,i)=>`<div class="macro-stat" style="border-top:2px solid ${['#ff806c','#eacb79','#85cdb3'][i]}"><span class="macro-icon" aria-hidden="true">${icons[i]}</span> <small>${name}</small><b id="macro-${i}">0 g</b></div>`).join('')}</div><p class="demo-note">Demo estimates · illustrative nutrition, not verified.<br>Chart segments show share of calories.</p>`;
    this.toppingPortions={};
    const toppingSlider=root.querySelector('[data-portion="toppings"]');
    const toppingIdentity=document.createElement('span');toppingIdentity.className='topping-slider-identity';
    toppingSlider.before(toppingIdentity);
    const syncTopping=()=>{
      const selected=[...root.querySelectorAll('input[name="toppings"]:checked')];
      if(!selected.some(input=>input.value===this.activeTopping))this.activeTopping=selected.at(-1)?.value;
      const index=this.activeTopping;
      toppingSlider.disabled=index===undefined;
      toppingIdentity.innerHTML=index===undefined?'':`${bistroIcon(ingredientIcons.toppings[Number(index)])}<span>${groups.find(g=>g[0]==='toppings')[2][Number(index)][0]}</span>`;
      toppingSlider.value=index===undefined?standardPortions.toppings:(this.toppingPortions[index]??standardPortions.toppings);
      toppingSlider.setAttribute('aria-label',index===undefined?'Select a vegetable to adjust its weight':`${groups.find(g=>g[0]==='toppings')[2][Number(index)][0]} in grams`);
      toppingSlider.nextElementSibling.textContent=`${toppingSlider.value} g`;
    };
    root.addEventListener('change',e=>{if(e.target.name==='toppings'){if(e.target.checked)this.activeTopping=e.target.value;syncTopping();}},true);
    root.querySelector('#reset').addEventListener('click',()=>{this.toppingPortions={};this.activeTopping=undefined;syncTopping();this.updateMacros();});
    syncTopping();
    root.querySelector('style').textContent+=`.topping-slider-identity{display:flex;align-items:center;gap:8px;flex:0 0 130px;font-size:12px;line-height:1.2}.topping-slider-identity svg{width:28px;height:28px;flex:0 0 28px}.topping-slider-identity:empty{display:none}.portion input:disabled{opacity:.3}@media(max-width:500px){.topping-slider-identity{flex-basis:100px;font-size:11px}}`;
    root.addEventListener('input',e=>{if(e.target.matches('[data-portion]')){if(e.target===toppingSlider&&this.activeTopping!==undefined)this.toppingPortions[this.activeTopping]=Number(e.target.value);this.manualPortions=true;this.updateMacros();}});
    root.querySelector('.macro-title').remove();
    root.querySelector('.macro-legend').remove();
    root.querySelector('.chart-center').remove();
    root.querySelector('.macro-chart svg').innerHTML='<circle cx="150" cy="150" r="128" fill="#ffffff08"/><g id="macro-arcs"></g><g id="macro-labels"></g>';
    root.querySelector('.demo-note').innerHTML='<strong id="kcal">0</strong> kcal · Demo estimates';
    root.querySelector('.macro-chart').before(root.querySelector('.demo-note'));
    root.querySelector('style').textContent+=`.macro-chart{grid-column:1/-1;width:100%;max-width:300px;margin:0 auto}.macro-chart svg{filter:none}.macro-chart .slice{stroke:#151515;stroke-width:2}.macro-chart .watermark path{stroke:#181818;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}.macro-chart text{fill:#181818;text-anchor:middle;font-family:Inter,Arial,sans-serif}.demo-note{margin:0 0 12px}aside{background:#111}@media(max-width:850px){.macro-chart{max-width:270px}}`;
  }
  setNutritionPlan(plan){
    if(JSON.stringify(this.nutritionPlan??null)===JSON.stringify(plan))return;
    this.nutritionPlan=plan;
    this.manualPortions=false;
    if(plan===null){
      this.shadowRoot.querySelectorAll('[data-portion]').forEach(input=>{
        input.value=input.dataset.portion==='protein'&&this.usesEggCount()?5:standardPortions[input.dataset.portion];
      });
    }
    this.update();
  }

  usesEggCount(){
    return this.shadowRoot.querySelector('input[name="protein"]:checked')?.value==='10';
  }

  syncProteinUnit(){
    const slider=this.shadowRoot.querySelector('[data-portion="protein"]');
    const eggs=this.usesEggCount();
    if(eggs&&slider.dataset.unit!=='eggs'){
      this.lastProteinGrams=Number(slider.value);
      slider.min='1';slider.max='8';slider.step='1';slider.value=String(this.lastEggCount||5);
    }else if(!eggs&&slider.dataset.unit==='eggs'){
      this.lastEggCount=Number(slider.value);
      slider.min='25';slider.max='400';slider.step='5';slider.value=String(this.lastProteinGrams||200);
    }
    slider.dataset.unit=eggs?'eggs':'g';
    slider.setAttribute('aria-label',eggs?'Number of eggs':'Protein portion in grams');
  }

  portionText(key,value){
    return key==='protein'&&this.usesEggCount()?`${value} ${Number(value)===1?'egg':'eggs'}`:`${value} g`;
  }

  mealMacros(portions){
    const macros=[0,0,0];
    // Illustrative nutrition per 100 g (protein, carbohydrate, fat).
    const refs={base:[[3,28,0.3],[3,26,1],[2,18,4],[2,22,3],[1,7,0.2],[4,21,2]],protein:[[13,1,11],[31,0,4],[8,2,5],[18,0,3],[20,8,11],[24,0,1],[25,0,1],[28,0,10],[24,0,3],[25,0,13],[26,0,16]],toppings:[[3,7,.4],[1,10,.2],[1,3,.3],[1,4,.2],[1,4,.1],[1,6,.3],[1,3,.2],[1,3,.2],[12,9,5],[3,19,1],[1,7,.2],[1,3,.1],[3,17,.1],[25,1,33],[37,1,42],[14,4,21],[1,15,.4],[1,14,.3],[2,9,15],[2,4,.1]]};
    refs.protein.push(refs.protein.shift()); // Match the displayed protein order.
    const root=this.shadowRoot;
    const selected=[...root.querySelectorAll('input[name]:checked')];
    const ingredients=selected.map(input=>[input.name,Number(input.value)]);
    for(const [key,index] of ingredients){
      let ref=refs[key]?.[index];
      let grams=portions[key];
      if(key==='toppings')grams=this.toppingPortions?.[index]??standardPortions.toppings;
      // Approximate edible weight of one egg; the control itself uses whole eggs.
      if(key==='protein'&&index===10)grams*=50;
      if(key==='format'){
        ref=index===0?[8,50,7]:[0,0,0];
        grams=60;
      }
      if(key==='cooking'){
        ref=index===0?[0,0,100]:[0,0,0];
        grams=8;
      }
      if(key==='sauce')ref=[1,12,10];
      ref.forEach((value,i)=>macros[i]+=value*grams/100);
    }
    macros[2]+=Number(portions.oil||0);
    macros[1]+=Number(portions.sugar||0); // Added sugar contributes carbohydrate; salt has no calories.
    return macros;
  }

  sizePortions(){
    if(!this.nutritionPlan || this.manualPortions)return;
    if(!['protein','base'].every(name=>this.shadowRoot.querySelector(`input[name="${name}"]:checked`)))return;
    const sliders=[...this.shadowRoot.querySelectorAll('[data-portion]')];
    const current=Object.fromEntries(sliders.map(input=>[input.dataset.portion,Number(input.value)]));
    const bounds=Object.fromEntries(sliders.map(input=>[input.dataset.portion,{min:Number(input.min),max:Number(input.max),step:Number(input.step)}]));
    const portions=fitPortions({target:this.nutritionPlan,current,bounds,macros:p=>this.mealMacros(p)});
    sliders.forEach(input=>{
      const step=Number(input.step);
      input.value=Math.round(portions[input.dataset.portion]/step)*step;
    });
  }

  updateMacros(){
    const root=this.shadowRoot;
    const portions=Object.fromEntries([...root.querySelectorAll('[data-portion]')]
      .map(input=>[input.dataset.portion,Number(input.value)]));
    const macros=this.mealMacros(portions);
    const plan=this.nutritionPlan;
    const target=root.querySelector('.nutrition-target');
    if(target){
      target.innerHTML=plan?`<div aria-label="Estimated daily target"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><b>≈ ${plan.dailyKcal} kcal</b></div><div aria-label="Estimated target per meal"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4"/><path d="M2 3v18M22 3v18"/></svg><b>≈ ${Math.round(plan.mealKcal)} kcal</b><small>1 / ${plan.meals}</small></div>`:'';
      target.hidden=!plan;
      const gap=Math.round(plan?plan.mealKcal-energy(macros):0),proteinGap=Math.round(plan?plan.mealProtein-macros[0]:0);
      const limited=plan&&!this.manualPortions&&['protein','base'].some(key=>{
        const slider=root.querySelector(`[data-portion="${key}"]`);
        return Number(slider.value)>=Number(slider.max);
      })&&gap>50;
      const matched=plan&&Math.abs(gap)<=Math.max(10,plan.mealKcal*.01)&&Math.abs(proteinGap)<=2&&Math.abs(macros[2]-(plan.mealFat??plan.mealKcal*.30/9))<=3;
      root.querySelector('.nutrition-status').textContent=matched?'✓ Target matched · within rounding':plan?`${Math.abs(gap)} kcal ${gap>=0?'below':'above'} target · ${Math.abs(proteinGap)} g protein ${proteinGap>=0?'below':'above'} target${limited?' · Change ingredients to fit target':''}`:'';
      root.querySelectorAll('fieldset [data-portion]').forEach(input=>{
        const key=input.dataset.portion;
        const checked=root.querySelector(`input[name="${key}"]:checked`);
        const name=checked?groups.find(g=>g[0]===key)[2][Number(checked.value)][0].split(' · ')[0]:'';
        input.closest('fieldset').querySelector('.food-weight').textContent=key==='toppings'?'':name;
      });
      const recipe=root.querySelector('.recipe-weights');
      if(recipe){
        const items=[...root.querySelectorAll('input[name]:checked')].filter(input=>['protein','base','toppings'].includes(input.name));
        recipe.replaceChildren(...items.map(input=>{
          const row=document.createElement('div');
          const name=document.createElement('span');name.textContent=groups.find(g=>g[0]===input.name)[2][Number(input.value)][0].split(' · ')[0];
          const weight=document.createElement('b');weight.textContent=this.portionText(input.name,input.name==='toppings'?(this.toppingPortions?.[input.value]??standardPortions.toppings):portions[input.name]);row.append(name,weight);return row;
        }));
        root.querySelector('.fit-meal').hidden=!plan;
        root.querySelector('.fit-meal').disabled=!['protein','base'].every(name=>root.querySelector(`input[name="${name}"]:checked`));
      }
    }
    root.querySelectorAll('[data-portion]').forEach(input=>input.nextElementSibling.textContent=this.portionText(input.dataset.portion,input.value));
    cancelAnimationFrame(this.macroFrame);const start=this.drawnMacros||[0,0,0],begin=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startSpans=this.drawnSpans||[0,0,0];
    const targetEnergy=macros.map((v,i)=>v*(i===2?9:4));
    const targetTotal=targetEnergy.reduce((a,b)=>a+b,0);
    const targetSpans=targetEnergy.map(v=>targetTotal?v/targetTotal*Math.PI*2:0);
    const symbols=[
      'M3 11C3 5 8 2 14 3C20 4 23 9 20 14C18 17 14 16 12 19C8 24 2 19 3 11Z M6 11C6 7 9 5 13 6C17 6 20 10 17 12C14 14 12 12 10 16C7 19 5 15 6 11Z M10 8L12 10 M8 11L10 13 M14 7L16 9',
      'M12 22V4 M12 9C5 9 5 3 5 3C12 3 12 9 12 9Z M12 15C5 15 5 9 5 9C12 9 12 15 12 15Z M12 12C19 12 19 6 19 6C12 6 12 12 12 12Z M12 18C19 18 19 12 19 12C12 12 12 18 12 18Z',
      'M12 2C11 7 5 10 5 15C5 24 19 24 19 15C19 10 13 7 12 2Z M8 15C8 18 10 19 12 19 M18 3C18 3 21 6 21 8C21 11 17 11 17 8'
    ];
    const draw=now=>{
      const t=reduced?1:Math.min(1,(now-begin)/1100),ease=t*t*(3-2*t);
      const spans=startSpans.map((v,i)=>v+(targetSpans[i]-v)*ease);
      this.drawnSpans=spans;
      const values=start.map((v,i)=>v+(macros[i]-v)*ease);this.drawnMacros=values;
      const energy=values.map((v,i)=>v*(i===2?9:4)),sum=energy.reduce((a,b)=>a+b,0);
      root.querySelector('#kcal').textContent=Math.round(sum);
      let angle=-Math.PI/2;const radius=128,labels=[];
      const point=(r,a)=>`${150+r*Math.cos(a)},${150+r*Math.sin(a)}`;
      root.querySelector('#macro-arcs').innerHTML=energy.map((e,i)=>{
        if(e<0.001)return '';
        const span=Math.min(Math.PI*2-0.001,spans[i]),end=angle+span,mid=angle+span/2;
        const d=`M150,150 L${point(radius,angle)} A${radius},${radius} 0 ${span>Math.PI?1:0} 1 ${point(radius,end)} Z`;
        const x=150+radius*.62*Math.cos(mid),y=150+radius*.62*Math.sin(mid),small=span<.55;
        labels.push(`<g transform="translate(${x},${y})"><title>${['Protein','Carbs','Fat'][i]} ${values[i].toFixed(1)} g</title>${small?'':`<g class="watermark" fill="none" stroke="#181818" stroke-width="1.75" opacity=".5" transform="translate(-14,-29) scale(1.16)">${iconBody(['beef','wheat','droplet'][i])}</g>`}<text y="${small?3:13}" font-size="${small?10:17}" font-weight="750">${values[i].toFixed(1)} g</text></g>`);
        angle=end;return `<path class="slice" fill="${['#ff5260','#65a4ff','#ffdc32'][i]}" d="${d}"/>`;
      }).join('');
      root.querySelector('#macro-labels').innerHTML=labels.join('');
      root.querySelector('#macro-labels').style.opacity=String(Math.min(1,spans.reduce((a,b)=>a+b,0)/(Math.PI*2)));
      root.querySelector('.macro-chart').setAttribute('aria-label',`Demo nutrition: ${Math.round(sum)} calories. Protein ${values[0].toFixed(1)} grams, carbs ${values[1].toFixed(1)} grams, fat ${values[2].toFixed(1)} grams.`);
      if(t<1)this.macroFrame=requestAnimationFrame(draw);
    };this.macroFrame=requestAnimationFrame(draw);
  }
  update(){
    const root=this.shadowRoot;let total=180,complete=0;const lines=[];
    this.syncProteinUnit();
    this.sizePortions();
    root.querySelector('#receipt').hidden=true;
    root.querySelector('#summary').innerHTML=groups.map(([key,title,items])=>{
      const selected=Array.from(root.querySelectorAll(`input[name="${key}"]:checked`)).map(input=>items[Number(input.value)]);
      total+=selected.reduce((sum,item)=>sum+item[1],0);
      if(selected.length===(key==='toppings'?5:1))complete++;
      if(key==='toppings'){root.querySelector('#count').textContent=`${selected.length} of 5 selected · Premium toppings carry the listed surcharge.`;root.querySelectorAll('input[name="toppings"]').forEach(input=>{input.disabled=selected.length>=5&&!input.checked;});}
      const grams=root.querySelector(`[data-portion="${key}"]`)?.value;
      const text=selected.map(([name,price])=>(grams?`${name.split(' · ')[0]} · ${this.portionText(key,grams)}`:name)+(price?` (+฿${price})`:'')).join(', ');
      if(text)lines.push(`${title}: ${text}`);
      return `<dt>${title}</dt><dd>${text||'Not selected'}</dd>`;
    }).join('');
    this.total=total;this.lines=lines;
    root.querySelector('#total').textContent=`฿${total}`;
    root.querySelector('#progress').textContent=complete===6?'Your meal is ready to review.':`${complete} of 6 steps complete`;
    root.querySelector('#review').disabled=complete!==6;
    this.updateMacros();
  }
}
customElements.define('success-meal-builder',SuccessMealBuilder);
