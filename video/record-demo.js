const {chromium}=require('playwright');
const U='http://localhost:8811/';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'raw',size:{width:1920,height:1080}}});
// Hide references to the swipe feature and add a caption bar. Runs on every page.
await ctx.addInitScript(()=>{
 const fix=()=>{
  document.querySelectorAll('button, p, small, h2, h3, li, span').forEach(el=>{
   if(el.id=='more')el.style.display='none';
   if(el.textContent=='You said yes')el.textContent='Your pick';
   if(el.textContent=='What you said yes to, plus what you usually order')el.textContent='What fits your mood, plus what you usually order';
   if(el.children.length==0||el.tagName=='BUTTON'||el.tagName=='P'){const t=el.textContent;
    if(/On a keyboard/.test(t)){el.style.display='none';return}
    if(t=='Start swiping'){el.textContent='Show my carts';return}
    if(/swip/i.test(t)&&el.children.length==0){const n=t.replace(/Then pick today's vibe and swipe through dishes\./,'Then pick today\'s vibe.')
      .replace(/Say how you feel or pick a vibe, then swipe through main dishes.*$/,'Say how you feel or pick a vibe, and get three ready-made carts that fit your mood and budget: Safe, Stretch and Wild.')
      .replace(/your yes swipes/,'your mood').replace(/swiping/gi,'picking').replace(/swipes?/gi,'pick');if(n!=t)el.textContent=n}}});
 };
 const fix2=()=>{document.querySelectorAll('#log dt').forEach(dt=>{if(/Said yes to|Passed on/.test(dt.textContent)){dt.style.display='none';if(dt.nextElementSibling)dt.nextElementSibling.style.display='none'}})};
 new MutationObserver(()=>{fix();fix2()}).observe(document,{subtree:true,childList:true,characterData:true});
 window.__cap=(txt)=>{let c=document.getElementById('__cap');if(!c){c=document.createElement('div');c.id='__cap';
  c.style.cssText='position:fixed;left:50%;bottom:44px;transform:translateX(-50%);max-width:1500px;background:rgba(20,20,20,.88);color:#fff;font:600 34px/1.35 system-ui,sans-serif;padding:18px 36px;border-radius:22px;text-align:center;z-index:99999;transition:opacity .35s;opacity:0;pointer-events:none';
  document.documentElement.appendChild(c)}
  if(!txt){c.style.opacity=0;return}c.textContent=txt;c.style.opacity=1};
 window.__cover=(on)=>{let c=document.getElementById('__cov');if(!c){c=document.createElement('div');c.id='__cov';c.style.cssText='position:fixed;inset:0;background:#fc5200;z-index:99998';document.documentElement.appendChild(c)}c.style.display=on?'block':'none'};
});
const p=await ctx.newPage();const t0=Date.now();const marks={};const mark=k=>marks[k]=(Date.now()-t0)/1000;
const w=ms=>p.waitForTimeout(ms);
const cap=async(t,ms=0)=>{await p.evaluate(t=>window.__cap(t),t);if(ms)await w(ms)};
const scroll=async(y,ms=1200)=>{await p.evaluate(y=>document.querySelector('#scr').scrollTo({top:y,behavior:'smooth'}),y);await w(ms)};
const click=async(sel,pause=900)=>{const el=p.locator(sel).first();await el.scrollIntoViewIfNeeded();await el.hover();await w(350);await el.click();await w(pause)};
const card=(h,s)=>`<!DOCTYPE html><html><body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fc5200;color:#fff;font-family:system-ui,sans-serif"><div style="font:800 120px/1 system-ui">${h}</div><div style="font:500 44px/1.4 system-ui;margin-top:28px;max-width:1300px;text-align:center;opacity:.95">${s}</div></body></html>`;

// Intro
await p.setContent(card('Vibe Cart','From “what do I eat?” to a full cart, for students.<br><span style="font-size:30px;opacity:.8">A student concept built on Swiggy MCP · not an official Swiggy product</span>'));await w(4200);

// 1. Student Pass
await p.goto(U+'login.html');await w(600);
await cap('Verify with your college email to get a Student Pass',1600);
await click('#em',300);await p.keyboard.type('asha@pilani.bits-pilani.ac.in',{delay:45});await w(500);
await click('#send',900);await click('#code',200);await p.keyboard.type('1234',{delay:180});await w(400);
await click('#verify',1200);
await cap('Student Pass: ₹0 platform fee and free delivery till 8 pm (proposed)',3200);
// 2. Coverage
await cap('Saved addresses come from Swiggy (get_addresses). Then we check coverage.',600);
await click('#l0',2200);await scroll(400,1500);
await cap('Pilani: search_restaurants finds 0 restaurants, so students join a waitlist',2000);
await click('#wl',1600);
await cap('Kota is a student cluster Swiggy already serves. Let\'s order there.',600);
await click('#kota',1800);await scroll(400,1200);await w(800);
await click('#cont',1200);
// 3. Mood
await cap('Just say how you feel',800);
await click('#feel',300);await p.keyboard.type('Exam tomorrow, it\'s pouring and I\'m almost broke',{delay:55});await w(900);
await cap('Vibe Cart reads the mood: late night, comfort, cheap',2600);
await scroll(500,1400);await cap('Set your diet and budget, delivery and fees included',2400);
await click('#go',250);
// --- hidden section: dishes are picked off camera (cut in editing) ---
await p.evaluate(()=>window.__cover(true));mark('cutA');
await p.waitForSelector('.topc',{timeout:15000});await w(500);await p.evaluate(()=>{S.t0-=41000});
for(const k of ['ArrowRight','ArrowRight']){await p.keyboard.press(k);await w(450)}
await p.evaluate(()=>document.getElementById('done').click());await w(800);await p.evaluate(()=>document.querySelector('#scr').scrollTo(0,0));
await p.evaluate(()=>window.__cap(''));await w(400);mark('cutB');await p.evaluate(()=>window.__cover(false));await w(300);
// 4. Carts
await cap('Three ready-made carts, each from one restaurant',2600);
await cap('Safe: dishes you like plus what you usually order',2200);
await scroll(700,1600);await cap('Stretch: part familiar, part new',2400);
await scroll(1450,1600);await cap('Wild: a surprise, still within your budget',2600);
await click('#reroll',1500);await cap('Not sure? Reshuffle Stretch and Wild',1800);
await scroll(0,1400);await click('#ck0',1800);
// 5. Checkout
await cap('Your cart goes into a real Swiggy cart (update_food_cart, get_food_cart)',2600);
await cap('“Also goes well” suggests sides and drinks from the same restaurant',1200);
await click('#scr [data-a="add"]',2000);
await scroll(520,1500);
await cap('Delivery is free till 8 pm. After 8 pm, orders share a ride, so it costs less.',2000);
await click('#sl2',2200);await click('#sl0',1800);
await scroll(900,1500);await cap('Offers for this cart (fetch_food_coupons)',800);
await click('#cp0',2000);
await scroll(99999,1600);await cap('Pay with the methods Swiggy offers for this cart',1200);
const pm=await p.$$('#scr [id^="pm"]');if(pm[1]){await pm[1].scrollIntoViewIfNeeded();await pm[1].hover();await w(300);await pm[1].click();await w(1500)}
await cap('',0);await click('#paybtn',2200);
// 6. Done
await cap('Order confirmed, with the time it took and the money saved',3200);
await click('#scr summary',900);await cap('What is real Swiggy MCP, and what is our proposal',1200);await scroll(450,2000);
await scroll(1200,2200);await scroll(99999,2400);await cap('',600);
// Outro
await p.setContent(card('Vibe Cart','Less deciding. Cheaper delivery. Built for students.'));await w(3800);
mark('end');
await ctx.close();require('fs').writeFileSync('marks.json',JSON.stringify(marks));console.log(marks);await b.close()})();
