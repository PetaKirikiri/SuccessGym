// Bistro is an independent visual surface, sharing the root menu and builder.
// No duplicate menu, nutrition or profile data is maintained here.
import {bistroIcon} from './icons.js';
const source=document.querySelector('#food').cloneNode(true);
// Capture the authoritative gym contact section before the builder mounts.
const gymLocation=document.querySelector('#location').cloneNode(true);
const gymMap=gymLocation.querySelector('.map iframe');
const gymMapUrl=new URL(gymMap.getAttribute('src'));
const gymDirections=new URL('https://maps.google.com/maps');
gymDirections.searchParams.set('q',gymMapUrl.searchParams.get('q'));
const gymAddress=gymLocation.querySelector('.map-note').innerText||gymLocation.querySelector('.map-note').textContent;
const gymLinks=[
  ['phone','Phone','a[href^="tel:"]'],
  ['chat','WhatsApp','a[href^="https://wa.me/"]'],
  ['chat','LINE','a[href^="https://line.me/ti/p/"]'],
  ['instagram','Instagram','a[href*="instagram.com"]'],
  ['chat','Facebook','a[href*="facebook.com"]'],
  ['mail','Email','a[href^="mailto:"]'],
].map(([symbol,label,selector])=>({symbol,label,href:gymLocation.querySelector(selector)?.getAttribute('href')})).filter(link=>link.href);

const {readMeals,menuMeals}=await import('/meals.js');
const parsed=readMeals(source);
const meals=parsed.length?parsed:menuMeals;
await import('/bistro.js');
const builder=document.querySelector('main.bistro');
const css=document.createElement('link');css.rel='stylesheet';css.href='/bistro/site.css';document.head.append(css);
document.documentElement.classList.add('mb-standalone');
document.querySelector('meta[name="theme-color"]').content='#ffffff';

const paths={
  strength:'M2 9v6m3-9v12h3V6Zm3 6h8m0-6v12h3V6Zm6 3v6',
  leaf:'M20 3C8 2 2 7 4 16c5 8 18 3 16-13ZM4 20 16 8',
  home:'m3 10 9-7 9 7v11h-7v-7h-4v7H3Z',
  bowl:'M3 12h18c-1 6-4 9-9 9s-8-3-9-9ZM7 8V5m5 3V3m5 5V5',
  build:'M3 12h14c-1 6-3 9-7 9s-6-3-7-9Zm15-9v6m-3-3h6M7 8V4m5 4V2',
  grid:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  close:'m6 6 12 12M6 18 18 6',
  chat:'M21 11a9 9 0 0 1-13 8l-5 2 1-6A9 9 0 1 1 21 11Z',
  phone:'M7 3 3 5c-1 7 9 17 16 16l2-4-5-3-2 2c-3-1-5-3-6-6l2-2Z',
  mail:'M3 5h18v14H3Zm0 0 9 8 9-8',
  instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1-5h.01',
  sun:'M12 3V1m0 22v-2M3 12H1m22 0h-2M5 5 3 3m18 18-2-2M5 19l-2 2M21 3l-2 2M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  fish:'M3 12c5-8 13-8 18 0-5 8-13 8-18 0Zm0 0L1 7v10Zm11-6c3 4 3 8 0 12m3-9h.01',
  grain:'M12 22V3m0 7c-6 0-8-3-8-7 6 0 8 3 8 7Zm0 7c6 0 8-3 8-7-6 0-8 3-8 7Z',
  wrap:'m4 7 6 15h5l6-15M4 7c0-6 17-6 17 0s-17 6-17 0Zm3 6 10 4',
  fire:'M12 2c2 6 7 7 7 13a7 7 0 1 1-14 0c0-3 1-6 4-8 0 4 2 5 3 5 2-2 1-6 0-10Z',
};
const iconAliases={strength:'dumbbell',home:'house',bowl:'soup',build:'cooking-pot',grid:'layout-grid',pin:'map-pin',arrow:'arrow-right',close:'x',chat:'message-circle',grain:'wheat',wrap:'sandwich',fire:'flame'};
const icon=(key)=>key==='instagram'?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths.instagram}"/></svg>`:bistroIcon(iconAliases[key]||key);
const esc=(value)=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageMap={B1:'granola-cup',B3:'steak-eggs',B4:'protein-pancake',TH1:'cashew-chicken',TH2:'chicken-teriyaki',TH3:'green-curry',TH9:'tom-yum',A1:'pad-kra-pow',S1:'tofu-salad',S2:'quinoa-salad',S8:'salmon-salad',P2:'carbonara',M1:'m1-chicken-salad',M5:'m5-rice-beef',M8:'m8-shrimp-chili',PO1:'po1-tofu-poke',PO4:'po4-salmon-poke',BU1:'bu1-tofu-burrito'};
Object.assign(imageMap,{B2:'b2',B5:'b5',B7:'b7',B6:'b6',B9:'b9',B8:'b8',B10:'b10',TH5:'th5',TH4:'th4',TH6:'th6',TH10:'th10',TH7:'th7',TH8:'th8',TH11:'th11',A2:'a2',TH12:'th12',A3:'a3',A4:'a4',A5:'a5',A9:'a9',A6:'a6',A7:'a7',A10:'a10',A11:'a11',A12:'a12',S5:'s5',S4:'s4',S3:'s3',S9:'s9',S6:'s6',S7:'s7',P3:'p3',S10:'s10',P1:'p1',P4:'p4',P6:'p6',P5:'p5',M3:'m3',M2:'m2',M4:'m4',M6:'m6',M7:'m7',M9:'m9',M11:'m11',M10:'m10',M12:'m12',PO2:'po2',PO3:'po3',PO5:'po5',BU2:'bu2',BU3:'bu3',BU4:'bu4',BU6:'bu6',BU5:'bu5'});
const refinedAliases={M1:'m1-chicken',M5:'m5-beef',PO4:'po4-salmon'};
const photo=(meal)=>imageMap[meal.code]?`/bistro/refined-dishes/${refinedAliases[meal.code]||imageMap[meal.code]}.png`:null;
const categories=[...new Set(meals.map(m=>m.category))];
const categoryIcon=(name)=>({'Breakfast':'sun','Thai Food':'cooking-pot','Cooked to Order':'flame','Salads':'salad','Spaghetti':'utensils','Muscle Dishes':'dumbbell','Poke Bowls':'soup','Burritos':'sandwich','Add-ons':'plus','Extra Sauces':'bottle-wine'}[name]||'utensils');
function mealCard(meal){return `<button class="mb-dish" type="button" data-meal="${esc(meal.id)}" aria-label="${esc(meal.name)}, ฿${meal.price}"><span class="mb-dish-image">${photo(meal)?`<img src="${photo(meal)}" alt="" loading="lazy" width="320" height="300">`:icon(categoryIcon(meal.category))}</span><span class="mb-dish-bottom"><span class="mb-dish-title"><small>${esc(meal.code)}</small><span>${esc(meal.name)}</span></span><strong>฿${meal.price}</strong><span class="mb-dish-arrow">${icon('arrow')}</span></span></button>`;}
const shell=document.createElement('div');shell.className='mb-site';
shell.innerHTML=`
<header class="mb-header"><a class="mb-symbol" href="#home" aria-label="Muscle Bistro home">${icon('strength')}</a><a href="#home" class="mb-wordmark" aria-label="Muscle Bistro home">muscle<span>bistro.</span></a><nav class="mb-nav" aria-label="Muscle Bistro"><a href="#home" aria-label="Home">${icon('home')}</a><a href="#menu" aria-label="Menu">${icon('grid')}</a><a href="#build" aria-label="Build your meal">${icon('build')}</a><a href="#contact" aria-label="Contact and location">${icon('pin')}</a></nav></header>
<main class="mb-home" data-mb-page="home"><section class="mb-hero" aria-label="Muscle Bistro"><div class="mb-hero-brand"><span class="mb-home-kicker">AT SUCCESS GYM · KOH SAMUI</span><h1>Your meal.<br><em>Your way.</em></h1><p class="mb-home-intro">Choose from the Muscle Bistro menu or build a meal around your appetite and goals. Pick your ingredients, adjust your portions and see the estimated nutrition as you go.</p><div class="mb-home-actions"><a class="mb-home-primary" href="#build">Build your meal ${icon('arrow')}</a><a class="mb-home-secondary" href="#menu">View menu ${icon('arrow')}</a></div></div><figure class="mb-hero-photo"><img src="/bistro/refined-dishes/m2.png" alt="Illustrative chicken, rice and vegetables" fetchpriority="high" width="1254" height="1254"></figure></section><section class="mb-how" aria-labelledby="mb-how-title"><div class="mb-how-heading"><h2 id="mb-how-title">A meal that fits you.</h2><p>You choose what goes on your plate.</p></div><div class="mb-how-grid"><article><span class="mb-how-number">01</span><h3>Choose your ingredients</h3><p>Start with a protein, add a base, then choose vegetables, fruit and extras.</p></article><article><span class="mb-how-number">02</span><h3>Make it your portion</h3><p>Adjust the amounts and additions. Calories and macros update with your choices.</p></article><article><span class="mb-how-number">03</span><h3>Bring in your goals</h3><p>Add your measurements and routine for optional personal nutrition estimates.</p></article></div></section><a class="mb-home-location" href="#contact"><span>${icon('pin')} Find us at Success Gym, Chaweng Lake</span>${icon('arrow')}</a></main>
<main class="mb-menu" data-mb-page="menu"><div class="mb-menu-heading"><h1>Menu</h1><output class="mb-count" aria-label="Number of meals">${meals.length}</output></div><nav class="mb-categories" aria-label="Menu categories"><button type="button" data-category="all" aria-label="All meals" aria-pressed="true">${icon('grid')}<span>All</span></button>${categories.map((name,i)=>`<button type="button" data-category="${i}" aria-label="${esc(name)}" aria-pressed="false">${icon(categoryIcon(name))}<span>${esc(name)}</span></button>`).join('')}</nav><div class="mb-menu-sections"></div></main>
<main class="mb-contact" data-mb-page="contact" hidden><div class="mb-location-map"><iframe src="${esc(gymMap.getAttribute('src'))}" title="${esc(gymMap.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div><div class="mb-location-details"><h1>Find us at Success Gym</h1><address>${esc(gymAddress)}</address><div class="mb-contact-links"><a href="${esc(gymDirections.href)}" target="_blank" rel="noopener noreferrer" aria-label="Directions to Muscle Bistro at Success Gym">${icon('pin')}<span>Directions</span>${icon('arrow')}</a>${gymLinks.map(link=>`<a href="${esc(link.href)}" ${link.href.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''} aria-label="${esc(link.label)} — Success Gym">${icon(link.symbol)}<span>${esc(link.label)}</span>${icon('arrow')}</a>`).join('')}</div></div></main>
<footer class="mb-footer"><a href="#home" class="mb-wordmark" aria-label="Muscle Bistro home">muscle<span>bistro.</span></a><span class="mb-footer-mark" aria-hidden="true">${icon('strength')}</span><a href="/#food" aria-label="Return to Success Gym">${icon('arrow')}</a></footer>
<dialog class="mb-dialog" aria-label="Meal details"><button class="mb-dialog-close" type="button" aria-label="Close meal details">${icon('close')}</button><div class="mb-dialog-body"></div></dialog>`;
builder.dataset.mbPage='build';builder.hidden=true;
shell.querySelector('.mb-footer').before(builder);
const mealNavigation=builder.querySelector('.builder-navigation');
if(mealNavigation){mealNavigation.setAttribute('aria-label','Build your meal in three steps');shell.querySelector('.mb-header').insertBefore(mealNavigation,shell.querySelector('.mb-nav'));}
const personalTargets=builder.querySelector('.personal-target-controls');
if(personalTargets){const button=personalTargets.querySelector('button');button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';shell.querySelector('.mb-header').append(personalTargets);}
const menuTitle=shell.querySelector('.mb-menu-heading h1');menuTitle.className='mb-header-title';shell.querySelector('.mb-header').append(menuTitle);
document.body.replaceChildren(shell);
let category='all';
function renderMenu(){const selected=category==='all'?categories:[categories[Number(category)]];shell.querySelector('.mb-menu-sections').innerHTML=selected.map(name=>{const items=meals.filter(m=>m.category===name);return `<section class="mb-menu-category" aria-label="${esc(name)}"><header><h2>${esc(name)}</h2><span>${items.length}</span></header><div class="mb-menu-grid">${items.map(mealCard).join('')}</div></section>`;}).join('');shell.querySelector('.mb-count').value=selected.reduce((sum,name)=>sum+meals.filter(m=>m.category===name).length,0);}
shell.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;shell.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderMenu();}));
renderMenu();
const dialog=shell.querySelector('dialog');
shell.addEventListener('click',event=>{const button=event.target.closest('[data-meal]');if(!button)return;const meal=meals.find(m=>m.id===button.dataset.meal);if(!meal)return;const inquiry=`Hello, I would like to ask about ${meal.code}: ${meal.name} at Muscle Bistro. Is it available?`;
dialog.setAttribute('aria-label',`${meal.name}, ${meal.description}`);
dialog.querySelector('.mb-dialog-body').innerHTML=`<div class="mb-dialog-photo">${photo(meal)?`<img src="${photo(meal)}" alt="${esc(meal.name)}">`:icon(categoryIcon(meal.category))}</div><div class="mb-dialog-values"><span class="mb-dish-title"><small>${esc(meal.code)}</small><span>${esc(meal.name)}</span></span><strong>฿${meal.price}</strong>${meal.calories?`<span>${meal.calories} kcal</span>`:''}<a class="mb-inquiry" href="https://wa.me/66654020088?text=${encodeURIComponent(inquiry)}" target="_blank" rel="noopener noreferrer" aria-label="Ask the team about ${esc(meal.name)} on WhatsApp; no order is placed">${icon('chat')}${icon('arrow')}</a></div>`;
dialog.showModal();});
dialog.querySelector('.mb-dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
function route(){let page=location.hash.slice(1);if(!['home','menu','build','contact'].includes(page))page=new URLSearchParams(location.search).get('menu')==='builder'?'build':'home';shell.querySelectorAll('[data-mb-page]').forEach(el=>el.hidden=el.dataset.mbPage!==page);shell.querySelectorAll('.mb-nav a').forEach(a=>{if(a.hash===`#${page}`)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});shell.dataset.page=page;document.title='Muscle Bistro';if(dialog.open)dialog.close();window.scrollTo({top:0,behavior:'instant'});}
window.addEventListener('hashchange',route);route();
