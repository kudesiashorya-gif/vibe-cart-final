// Vibe Cart: code shared by every page (login, index, checkout, done).
// State is kept in localStorage, so it carries from one page to the next. Live mode talks to server/server.js.
const $=s=>document.querySelector(s),GST=.05,DECK=8;
// Survey results: add [number, what it means] pairs here and they show in the side column.
const SURVEY=[/* ['68%','of students said too many choices slow them down'] */];
// Delivery slots: [time, free delivery?, orders already in the slot (sample)]. Till 8 pm delivery is free (proposed).
// The orders already in each slot are shown under it as the size of that delivery pool.
// Later slots are priced by the pricing model in assets/pricing.js (the server's /api/delivery in live mode).
const SLOTS=[['7:30 pm',true,12],['8 pm',true,7],['9 pm',false,4],['10 pm',false,1]];
const poolLine=i=>`${SLOTS[i][2]+1} in pool`; // orders sharing that ride, yours included
const slotOrders=i=>Math.min(VCPricing.DEF.cap,SLOTS[i][2]+1); // orders in the slot, yours included
const slotFee=(i,solo)=>SLOTS[i][1]?0:VCPricing.poolFee(slotOrders(i),solo);
// ---------- vibes, friends, colleges ----------
const V=[['3 am deadline','night cheap','night'],['Rainy window','cosy home','rain'],['Main character','treat bold','star'],['Broke but hungry','cheap','coin'],['Leg day survivor','gym','gym'],['Missing home','home cosy','home']];
const VQ={night:'rolls',rain:'chai',star:'biryani',coin:'thali',gym:'egg',home:'thali'}; // vibe → search_restaurants query
const F=[['Asha','home cosy'],['Kabir','bold treat'],['Dev','gym cheap']];
// College email domains → college. geo = approx. main gate, used for a lat/lng coverage check.
const COLLEGES={'pilani.bits-pilani.ac.in':['BITS Pilani',{lat:28.3639,lng:75.587,town:'Pilani'}],'goa.bits-pilani.ac.in':['BITS Pilani, K K Birla Goa campus'],'hyderabad.bits-pilani.ac.in':['BITS Pilani, Hyderabad campus'],'iitd.ac.in':['IIT Delhi'],'iitb.ac.in':['IIT Bombay'],'iitk.ac.in':['IIT Kanpur'],'du.ac.in':['University of Delhi']};
const CLUSTER={key:'geo:kota',label:'Kota student cluster',line:'Talwandi, Kota, approx. location',lat:25.1426,lng:75.8468,town:'Kota',pickup:'the Talwandi pickup point'};
// ---------- drawn food art and toDish: one Swiggy menu item → the dish shape the cards use ----------
const pts=[[148,104],[190,88],[226,112],[172,130],[212,146],[150,150],[238,150],[188,166],[130,126],[200,118]];
function art(d){const k=d.k,c=d.c,t=d.t;let b='';
 const sh='<ellipse cx="200" cy="208" rx="122" ry="22" fill="#2a151030"/>';
 if(k=='bowl'||k=='noodle'){b=sh+`<circle cx="186" cy="126" r="98" fill="#24453f"/><circle cx="186" cy="122" r="96" fill="#2f6b62"/><circle cx="186" cy="122" r="80" fill="#1d3a35"/><circle cx="186" cy="124" r="75" fill="${c}"/>`;
  b+=k=='noodle'?[0,1,2,3,4,5].map(i=>`<path d="M${122+i*6} ${96+i*13}q32 -26 64 0t58 ${-4+i}" fill="none" stroke="#fff2c4" stroke-width="5" stroke-linecap="round" opacity=".75"/>`).join('')+pts.slice(0,6).map(([x,y])=>`<rect x="${x-8}" y="${y-4}" width="16" height="8" rx="4" fill="${t}" transform="rotate(${x*3} ${x} ${y})"/>`).join('')
  :pts.map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i%2?13:10}" ry="${i%2?9:8}" fill="${t}" transform="rotate(${x*7} ${x} ${y})"/><ellipse cx="${x-3}" cy="${y-2}" rx="4" ry="2" fill="#fff" opacity=".35"/>`).join('');
  b+=`<path d="M112 82a84 84 0 0 1 60 -42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/><path d="M168 108q12 -30 34 -18q-6 24 -34 18z" fill="#4f9a3c"/>`}
 else if(k=='flat')b=sh+`<ellipse cx="200" cy="140" rx="126" ry="78" fill="#fff6e2"/>`+[18,8,0].map((y,i)=>`<ellipse cx="${190+i*6}" cy="${120+y}" rx="92" ry="54" fill="${i==2?c:'#b8721f'}"/>`).join('')+pts.map(([x,y])=>`<ellipse cx="${x+10}" cy="${y-4}" rx="11" ry="6" fill="${t}" opacity=".65"/>`).join('')+'<rect x="188" y="96" width="34" height="24" rx="5" fill="#ffe680"/><path d="M188 115h34v5a5 5 0 0 1-5 5h-24a5 5 0 0 1-5-5z" fill="#e8bd3c"/>';
 else if(k=='roll')b=sh+[[-18,-62],[14,30]].map(([r,x])=>`<g transform="translate(${200+x} 128) rotate(${r+14})"><rect x="-40" y="-92" width="80" height="172" rx="36" fill="#e6b46c"/><rect x="18" y="-80" width="20" height="150" rx="10" fill="#c98b3e"/><ellipse cy="-74" rx="36" ry="22" fill="#f6d9a0"/><ellipse cy="-74" rx="28" ry="16" fill="${c}"/><circle cx="-10" cy="-78" r="6" fill="#5fa346"/><circle cx="9" cy="-70" r="7" fill="#b6345a"/><circle cx="4" cy="-82" r="4" fill="#fff"/><path d="M-42 -12l14 -10 14 10 14 -10 14 10 14 -10 14 10v62a36 36 0 0 1-72 10z" fill="#fff8ea"/><path d="M20 -18l22 6v62a36 36 0 0 1-22 30z" fill="#dccdb0"/></g>`).join('');
 else if(k=='toast')b=sh+[[-46,8],[44,-8]].map(([x,r])=>`<g transform="translate(${200+x} 132) rotate(${r})"><path d="M-74 62L0 -78L74 62z" fill="#a8652f" stroke="#a8652f" stroke-width="16" stroke-linejoin="round"/><path d="M-58 50L0 -58L58 50z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>${[[-20,30],[14,34],[0,4],[-2,-24],[32,40]].map(([a,e])=>`<circle cx="${a}" cy="${e}" r="7" fill="${t}"/>`).join('')}</g>`).join('');
 else if(k=='fries')b=sh+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${132+i*17}" y="${38+(i*37%32)}" width="15" height="120" rx="3" fill="${i%2?c:'#e09a1f'}" transform="rotate(${(i-3.5)*4} ${140+i*17} 160)"/>`).join('')+`<path d="M122 106q78 34 156 0l-18 104h-120z" fill="${t}"/><path d="M244 118l34 -12-18 104h-24z" fill="#8e1a10"/>`;
 else b=sh+(k=='cup'?`<path d="M254 96q54 4 40 48q-10 30-54 24" fill="none" stroke="#fff6e2" stroke-width="16"/>`:'')+`<path d="M134 ${k=='cup'?70:40}h132l-18 170h-96z" fill="${k=='cup'?'#fff6e2':'#ffffff70'}"/><path d="M142 ${k=='cup'?78:74}h116l-13 ${k=='cup'?20:128}h-${90}z" fill="${c}"/><path d="M232 74h26l-13 128h-20z" fill="#2a1510" opacity=".12"/><ellipse cx="200" cy="${k=='cup'?72:76}" rx="${k=='cup'?66:59}" ry="14" fill="${c}"/><ellipse cx="190" cy="${k=='cup'?71:75}" rx="26" ry="6" fill="${t}" opacity=".8"/>`+(k=='cup'?'<path d="M180 44q-14-14 0-28M214 44q14-14 0-28" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>':'<path d="M214 78L240 8" stroke="#c92a1a" stroke-width="9" stroke-linecap="round"/><rect x="160" y="96" width="26" height="26" rx="5" fill="#fff" opacity=".4"/>');
 return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="240" fill="${d.g}"/><circle cx="330" cy="40" r="120" fill="#fff" opacity=".13"/>${b}</svg>`}
const VA={night:'<rect width="160" height="66" fill="#1f2a44"/><circle cx="126" cy="20" r="11" fill="#ffe9a8"/><rect x="38" y="24" width="62" height="32" rx="3" fill="#fff2d4"/><path d="M28 56h82l6 8H22z" fill="#d88a3c"/><path d="M46 33h34M46 40h44M46 47h24" stroke="#c92a1a" stroke-width="3"/>',
rain:'<rect width="160" height="66" fill="#8fb8d8"/><path d="M18 10l-6 16M50 6l-6 16M86 12l-6 16M120 6l-6 16M148 18l-6 16M32 34l-6 16M134 36l-6 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M60 66a30 30 0 0 1 60 0z" fill="#c92a1a"/><path d="M90 36v-5" stroke="#2a1510" stroke-width="4"/>',
star:'<rect width="160" height="66" fill="#ff5200"/><path d="M80 0L36 66h88z" fill="#ffd761"/><ellipse cx="80" cy="60" rx="44" ry="9" fill="#fff0b8"/><circle cx="80" cy="28" r="9" fill="#2a1510"/><path d="M64 60q2-24 16-24t16 24z" fill="#2a1510"/>',
coin:'<rect width="160" height="66" fill="#ffc9a8"/><path d="M38 26h74q10 0 10 10v22H38z" fill="#7a3a1d"/><path d="M98 36h30v13H98z" fill="#5a2612"/><circle cx="106" cy="42" r="3" fill="#ffd761"/><circle cx="66" cy="15" r="9" fill="#ffd761" stroke="#c98b1e" stroke-width="3"/>',
gym:'<rect width="160" height="66" fill="#1ba672"/><path d="M34 33h92" stroke="#fff" stroke-width="6"/><path d="M42 12h12v42H42zM106 12h12v42h-12z" fill="#ffc42e"/><path d="M30 20h10v26H30zM120 20h10v26h-10z" fill="#f0834d"/>',
home:'<rect width="160" height="66" fill="#ffd98a"/><path d="M80 8L38 36h12v30h60V36h12z" fill="#c9562e"/><rect x="72" y="42" width="17" height="24" fill="#2a1510"/><rect x="96" y="42" width="9" height="9" fill="#fff0b8"/>'};

// ---------- toDish: one Swiggy menu item → the original dish shape ----------
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const hasW=(txt,ws)=>ws.some(w=>new RegExp('\\b'+w,'i').test(txt));
const KW={treat:['butter','cheese','loaded','special','creamy'],home:['dal','rajma','roti','paratha','curd rice','khichdi','thali','chaas','home-style'],cosy:['chai','maggi','noodle','soup','paratha','comfort','warm'],night:['maggi','noodle','roll','fries','sandwich','toast','coffee','late-night'],gym:['egg','paneer','chicken','sprouts','soya','protein'],bold:['chilli','peri peri','schezwan','tandoori','spicy','tangy']};
const DRINK=['chai','coffee','lassi','chaas','soda','shake','juice','lemonade','water','tea','cooler'],SIDE=['fries','bread','salad','raita','papad','dessert','sweet','brownie','gulab'];
const PAL={bowl:[['#8e2f1c','#fff3d6','#f7a823'],['#dd5a1f','#ffe6bd','#f3c9a0'],['#7d9d3a','#d63c2a','#f8c33c'],['#7a2e16','#5fa346','#f0834d'],['#fdf7e8','#b5301d','#7fb7ad'],['#c45a1e','#fff6df','#f5b942'],['#b8371f','#f6d98a','#86b9ae'],['#f4c534','#c63a22','#5aa5a0']],
 noodle:[['#f2b630','#3f8f3a','#e8542f'],['#d9a05a','#4a9a50','#e96c4a']],flat:[['#d99036','#8a4a17','#8fb9a8'],['#e0a24a','#7a3d12','#f3a23a']],
 roll:[['#e0662a','#fff','#f6b93b'],['#f2bd35','#fff','#62a99c'],['#a8431f','#fff','#f3a23a']],toast:[['#f5c73d','#fff0b8','#e5755b'],['#a8652f','#5c3014','#f3c25a']],
 fries:[['#f4b731','#c92a1a','#8ec1b5']],cup:[['#b9783f','#f0d9b5','#e98a5b']],glass:[['#fbf6e6','#5c9a48','#9cc9a3'],['#9a6238','#fff','#f2b48c'],['#dceaa0','#6b9c36','#f08a5f'],['#e7b04a','#7aa63c','#ea7a5a']]};
const roleOf=(n,cat)=>hasW(n,DRINK)||/beverage|drink|shake|cooler/i.test(cat)?'drink':hasW(n,SIDE)||/dessert|sweet/i.test(cat)?'side':'main';
function kindOf(n,role){if(role=='drink')return /chai|\btea|coffee/i.test(n)&&!/cold|iced|frapp/i.test(n)?'cup':'glass';
 if(/noodle|maggi|chowmein|hakka/i.test(n))return 'noodle';if(/fries/i.test(n))return 'fries';if(/\broll|wrap|frankie|kathi/i.test(n))return 'roll';
 if(/rice|curry|bowl|bhurji|chaat|khichdi|thali|\bdal|biryani/i.test(n))return 'bowl';if(/paratha|roti|dosa|naan|chilla|uttapam/i.test(n))return 'flat';
 if(/toast|sandwich|bread|\bpav|burger/i.test(n))return 'toast';return 'bowl'}
function toDish(it,r,id,cat=''){
 const n=String(it.name||''),txt=n+' '+(it.description||''),p0=Math.round(+it.price||0),p=p0>3000?Math.round(p0/100):p0; // prices are rupees; guard in case paise ever appear
 const egg=/\b(egg|omelette|anda)/i.test(n);let d,guess=false;
 if(typeof it.isVeg=='boolean')d=it.isVeg?0:egg?1:2;else{guess=true;d=egg?1:/\b(chicken|mutton|fish|prawn|keema|meat|lamb)/i.test(txt)?2:0}
 const role=roleOf(n,cat),k=kindOf(n,role),h=hash(it.id||n),pal=PAL[k][h%PAL[k].length];
 const tags=Object.keys(KW).filter(t=>hasW(txt,KW[t]));if(p<=70)tags.push('cheap');if(p>=110&&!tags.includes('treat'))tags.push('treat');
 return {id,r,n:esc(n),p,d,role,k,c:pal[0],t:pal[1],g:pal[2],tags,cnt:4+(h>>>3)%37,nw:false,
  nut:hasW(txt,['peanut','walnut','almond','cashew','kaju','pista']),sid:String(it.id),best:!!it.isBestseller,guess}}
const menuItems=data=>(data.categories||[]).flatMap(c=>c.items?c.items.map(i=>[i,c.title]):(c.subcategories||[]).flatMap(s=>(s.items||[]).map(i=>[i,c.title+' '+s.title])));
const usable=it=>it&&it.id&&+it.price>0&&it.inStock!==0&&it.inStock!==false&&!it.hasVariants; // items with variants need a size choice, so we skip them
const cost2=r=>+(String(r.costForTwo||'').replace(/[^\d]/g,''))||0;
const rank=list=>(list||[]).filter(r=>r.availabilityStatus==='OPEN'&&r.id).map(r=>({r,q:(r.avgRating||3.8)*2-(r.distanceKm??3)*.4-(r.deliveryTimeMinutes||30)/30-(cost2(r)/2>S.bud?4:0)})).sort((a,b)=>b.q-a.q).map(x=>x.r);

// ---------- state, shared across pages through localStorage ----------
const KEY='vibecart.v2';
const blank=()=>({mode:'demo',fallback:false,mcp:[],
 st:'email',email:'',code:'',col:null,student:null,addrs:null,defAddr:null,address:null,cov:{},wait:{},          // login.html
 s:1,v:null,diet:0,nut:false,bud:200,grp:false,R:[],D:[],rs:[],deck:[],i:0,sw:{},seen:{},hist:[],sel:{},cr:0,feel:'',mood:null,rsOpen:false,nudgeOff:{},t0:0,t1:0,choice:null,   // index.html
 carts3:null,reLeft:3,reroll:0,cartRest:null,details:null,eta:null,newAddr:null,bill:null,slot:0,pay:null,conf:false,ack:false,paid:null,order:null,track:null,trackAt:0});                        // checkout + done
let S=(()=>{try{return {...blank(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return blank()}})();
S.ld='';S.err=null;S.live=null;
const qs=new URLSearchParams(location.search);
if(qs.get('mode')=='live'||qs.get('mode')=='demo'){S.mode=qs.get('mode');S.fallback=false}
let mode=S.mode||'demo',seq=S.mcp.reduce((x,e)=>Math.max(x,e.id||0),0);
function save(){S.mode=mode;try{const {ld,err,live,last,aiBusy,...keep}=S;localStorage.setItem(KEY,JSON.stringify(keep))}catch{}}
// In the single-file build (window.VC_PAGES) every page lives in one document, so going to a page runs it in place.
let cur='';
const go=pg=>{save();const k=pg.replace(/\.html$/,'');if(window.VC_PAGES?.[k]){cur=k;S.ld='';S.err=null;try{if(location.hash.slice(1)!=(k=='index'?'':k))location.hash=k=='index'?'':k}catch{}VC_PAGES[k]();return}
 location.href=pg+(mode=='live'?'?mode=live':'')};

// ---------- small helpers ----------
const rs=x=>'₹'+(Math.round(x*100)/100);
const round2=x=>Math.round(x*100)/100;
const seg=(id,arr,on)=>`<div class="seg">${arr.map((x,i)=>`<button id="${id}${i}" data-a="${id}" data-i="${i}" aria-pressed="${on==i}">${x}</button>`).join('')}</div>`;
const vegMark=d=>{const c=['#0c7a52','#b07800','#c0262d'][d.d];return `<svg class="veg" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="3" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="8" cy="8" r="3.6" fill="${c}"/></svg>`};
const dd=d=>vegMark(d)+['Veg','Contains egg','Non-veg'][d.d]+(d.guess?' (guessed)':'')+(d.nut?', contains nuts':'');
const sk=h=>`<div class="sk" style="height:${h}px" aria-hidden="true"></div>`;
const secs=()=>{if(!S.t0)return 'Not started';const x=Math.max(1,Math.round(((S.t1||Date.now())-S.t0)/1000));return x<60?x+(x==1?' second':' seconds'):Math.floor(x/60)+' min '+x%60+' s'};
const people=()=>S.grp?4:1, diet=()=>S.grp?0:S.diet;
const place=()=>S.address?.town||(S.address?.line||'').replace(/&amp;/g,'&').split(',').slice(0,2).join(',')||'this address';
const loc=l=>l.addressId?{addressId:l.addressId}:{latitude:l.lat,longitude:l.lng};
const fail=m=>{throw new Error(m)};
// Estimated price per person for p rupees of food, ordering alone (sample delivery charge and platform fee).
const FX=window.VC_FIXTURES||{};
const est=p=>{const t=FX.get_food_cart,it=p*people();return it+t.data.data.pricing.delivery_charge+Math.round(it*GST)+(t._demo?.platformFee??10)};
const each=p=>est(p)/people();

// ---------- the swiggy data layer: demo fixtures or the local live backend ----------
const BASE=location.protocol.startsWith('http')&&location.port=='8787'?'/':'http://localhost:8787/';
const pause=()=>new Promise(r=>setTimeout(r,300+Math.random()*400));
const short=v=>typeof v=='string'&&v.length>18?v.slice(0,8)+'…'+v.slice(-4):v;
const argsText=a=>Object.entries(a).filter(([k])=>k!='confirm').map(([k,v])=>k+': '+(Array.isArray(v)?v.length+' item'+(v.length==1?'':'s'):typeof v=='string'?'"'+short(v)+'"':v)).join(', ')||'no inputs';
const recorded=f=>{const d=f&&FX.meta?.recorded?.[f];return d?'Recorded '+d:'Demo data'};
function demo(tool,a){
 const clone=x=>JSON.parse(JSON.stringify(x));
 if(tool=='get_addresses')return [clone(FX.get_addresses),FX.get_addresses._file];
 if(tool=='search_restaurants'){const geo='geo:'+(S.address?.town||'').toLowerCase(),f=FX.search_restaurants?.[a.addressId]||FX.search_restaurants?.[geo]||fail('No sample response for this address. Pick another.');const o=clone(f);o.data.query=a.query;return [o,f._file]}
 if(tool=='get_restaurant_menu'){const f=FX.get_restaurant_menu?.[a.restaurantId]||fail('No sample menu for restaurant '+a.restaurantId);return [clone(f),f._file]}
 if(tool=='get_food_orders'){if(!FX.get_food_orders)fail('No sample order history');return [clone(FX.get_food_orders),FX.get_food_orders._file]}
 if(tool=='update_food_cart'){const t=FX.get_food_cart,cfg=t._demo||{platformFee:10,gstRate:.05},rest=S.rs.find(x=>x.id==a.restaurantId)||{};
  const items=a.cartItems.map(ci=>{const d=S.D.find(x=>x.sid==ci.menu_item_id)||fail('Item not on this menu');return {menu_item_id:ci.menu_item_id,name:d.n,quantity:ci.quantity,is_veg:d.d==0,subtotal:d.p*ci.quantity,total:d.p*ci.quantity,final_price:d.p*ci.quantity,in_stock:true}});
  const it=items.reduce((x,i)=>x+i.total,0),del=t.data.data.pricing.delivery_charge,tax=Math.round(it*cfg.gstRate)+cfg.platformFee;
  S.demoCart={cart_id:'demo-cart-'+(1000+seq),restaurant:{id:a.restaurantId,name:a.restaurantName||rest.name},items,item_count:items.length,pricing:{item_total:it,delivery_charge:del,taxes_and_charges:tax,to_pay:it+del+tax},offers:{coupon_applied:null,coupon_discount:0,free_delivery_applied:false}};
  return [{success:true,data:{data:clone(S.demoCart),statusCode:0}},'simulated']}
 if(tool=='get_food_cart'){const t=FX.get_food_cart;return [{success:true,data:{data:clone(S.demoCart||t.data.data),addressId:a.addressId,availablePaymentMethods:t.data.availablePaymentMethods}},'simulated']}
 if(tool=='search_menu'){const words=(SYN[a.query]||a.query).split('|'),out=[];
  for(const [rid,f] of Object.entries(FX.get_restaurant_menu||{})){const m=f.data,rn=m.restaurant?.name||rid;
   if(a.restaurantIdOfAddedItem&&a.restaurantIdOfAddedItem!=rid)continue;
   for(const [it] of menuItems(m))if(words.some(w=>new RegExp('\\b'+w,'i').test(it.name))&&(!a.vegFilter||it.isVeg))out.push({menu_item_id:it.id,name:it.name,price:it.price,isVeg:it.isVeg,inStock:it.inStock!==false,restaurant_id:rid,restaurant_name:rn,isBestseller:!!it.isBestseller,hasVariants:!!it.hasVariants})}
  return [{success:true,data:{items:out.slice(0,20),query:a.query,totalItems:out.length,hasMore:false}},'simulated']}
 if(tool=='create_address')return [{success:true,data:{addressId:'demo-addr-'+(1000+seq)}},'simulated'];
 if(tool=='flush_food_cart'){S.demoCart=null;return [{success:true,data:{success:true,statusMessage:'Cart cleared'}},'simulated']}
 if(tool=='fetch_food_coupons'){const f=FX.fetch_food_coupons||fail('No sample coupons'),o=clone(f),it=S.demoCart?.pricing?.item_total||0;
  o.data.coupon_sections.forEach(sec=>sec.coupons.forEach(c=>{const r=f._demo?.rules?.[c.id];if(r)c.applicable=it>=r.min}));
  const all=o.data.coupon_sections.flatMap(x=>x.coupons);o.data.summary={total_coupons:all.length,applicable_coupons:all.filter(c=>c.applicable).length,sections_count:o.data.coupon_sections.length,filter_applied:'COD only'};return [o,f._file]}
 if(tool=='apply_food_coupon'){const r=FX.fetch_food_coupons?._demo?.rules?.[a.couponCode]||fail('That coupon code is not valid.'),c=S.demoCart||fail('The cart is empty.'),p=c.pricing;
  if(p.item_total<r.min)fail(`Add ₹${r.min-p.item_total} more to use ${a.couponCode}.`);const d=Math.min(r.max||r.flat||0,r.flat||Math.round(p.item_total*r.pct));
  c.offers={...c.offers,coupon_applied:a.couponCode,coupon_discount:d};p.coupon_discount=d;p.to_pay=p.item_total+p.delivery_charge+p.taxes_and_charges-d;
  return [{success:true,data:{cart_id:c.cart_id,result:'applied',pricing:{item_total:p.item_total,delivery_fee:p.delivery_charge,taxes:p.taxes_and_charges,coupon_discount:d,to_pay:p.to_pay},offers:{coupon_applied:a.couponCode,coupon_discount:d},item_count:c.item_count}},'simulated']}
 if(tool=='get_payment_options'){const f=FX.get_payment_options||fail('No sample payment options');const o=clone(f);o.data.paymentAmount=S.demoCart?String(S.demoCart.pricing.to_pay):null;o.data.addressId=a.addressId;return [o,f._file]}
 fail('Demo mode never places or tracks a real order.')}
// Demo only: words that a vibe query matches in the sample menus (live mode sends the query to search_menu as is)
const SYN={thali:'thali|dal|rajma|khichdi|rice',chai:'chai|maggi|noodle|paratha|soup',rolls:'roll|maggi|fries|toast|sandwich',biryani:'biryani|paneer|butter',egg:'egg|paneer|sprouts|soya|chicken'};
async function live(tool,a){
 let r;try{r=await fetch(BASE+'api/'+tool,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})}catch{fail('Can’t reach the local server at localhost:8787. Is it running?')}
 const j=await r.json().catch(()=>null);if(!j)fail('The local server sent back something unexpected.');return j}
async function call(tool,args,sum){
 const e={id:++seq,at:Date.now(),tool,inp:argsText(args),src:mode=='live'?'Live':'Demo data',state:'wait',hl:1};
 S.mcp.unshift(e);S.mcp.length=Math.min(S.mcp.length,40);panel();
 try{let res;if(mode=='live')res=await live(tool,args);else{await pause();const[o,f]=demo(tool,args);res=o;e.src=f=='simulated'?'Demo data':recorded(f)}
  if(!res||res.success===false)fail(res?.error?.message||'The tool call failed.');
  e.state='ok';e.out=sum(res.data||{});return res}
 catch(err){e.state='bad';e.out=err.message;throw err}
 finally{e.at=Date.now();e.hl=1;panel();save()}}
const swiggy={
 getAddresses:()=>call('get_addresses',{},d=>`${(d.addresses||[]).length} saved address${(d.addresses||[]).length==1?'':'es'}`),
 searchRestaurants:(l,query,why)=>call('search_restaurants',{query,...loc(l)},d=>{const a=d.restaurants||[],o=a.filter(r=>r.availabilityStatus=='OPEN').length;
  return a.length?`Found ${a.length} restaurants near ${place()}, ${o} open${why=='deck'?`; using top ${Math.min(3,rank(a).length)}`:''}`:`0 restaurants: Swiggy doesn't deliver to ${place()} yet`}),
 getMenu:(l,r)=>call('get_restaurant_menu',{restaurantId:r.id,...loc(l),pageSize:8},d=>{const all=menuItems(d).map(x=>x[0]);return `${d.restaurant?.name||r.name}: ${all.length} items, ${all.filter(usable).length} usable`}),
 pastOrders:addressId=>call('get_food_orders',{addressId,orderCount:15},d=>{const n=(d.orders||[]).length;return `${n} past order${n==1?'':'s'}`}),
 addToCart:(l,r,items)=>call('update_food_cart',{restaurantId:r.id,restaurantName:r.name,cartItems:items,...loc(l)},d=>`Added ${items.length} item${items.length==1?'':'s'} from ${(d.data?.restaurant?.name)||r.name}`),
 getCart:(addressId,restaurantName)=>call('get_food_cart',{addressId,restaurantName},d=>{const p=d.data?.pricing;return p?`Item total ₹${p.item_total}, delivery ₹${p.delivery_charge}, taxes & charges ₹${p.taxes_and_charges}, to pay ₹${p.to_pay}; pay by ${(d.availablePaymentMethods||[]).join(' or ')||'?'}`:'Cart has no bill'}),
 searchMenu:(l,query,veg)=>call('search_menu',{query,...loc(l),...(veg?{vegFilter:1}:{})},d=>{const a=d.items||[],r=new Set(a.map(i=>i.restaurant_id));return `${d.totalItems??a.length} dishes for “${query}” across ${r.size} restaurant${r.size==1?'':'s'}`}),
 createAddress:a=>call('create_address',a,d=>d.addressId?`Saved address ${d.addressId}`:'Address not saved'),
 flushCart:()=>call('flush_food_cart',{},d=>d.statusMessage||d.message||'Cart cleared'),
 coupons:(addressId,restaurantId)=>call('fetch_food_coupons',{addressId,restaurantId},d=>{const s=d.summary||{};return `${s.applicable_coupons??0} of ${s.total_coupons??0} offers apply (${s.filter_applied||'COD only'})`}),
 applyCoupon:(addressId,couponCode)=>call('apply_food_coupon',{addressId,couponCode},d=>{const o=d.offers||{};return o.coupon_applied&&o.coupon_discount>0?`${o.coupon_applied} applied: ₹${o.coupon_discount} off, to pay ₹${d.pricing?.to_pay}`:'Coupon not applied'}),
 payOptions:addressId=>call('get_payment_options',{addressId},d=>`${(d.allMethods||[]).length} payment methods; cash ${d.cod?.available?'available':'not available'}`),
 placeOrder:(addressId,paymentMethod)=>call('place_food_order',{addressId,paymentMethod,confirm:true},d=>`Order ${d.orderId||''} ${d.status||''}`.trim()),
 orderDetails:orderId=>call('get_food_order_details',{orderId},d=>{const o=d.order||{};return `${o.restaurant_name||'Order'} · ${o.order_status||''} · ₹${o.order_total??'?'}`}),
 deliveryStatus:orderId=>call('get_food_delivery_status',{orderId},d=>d.delivered?'Delivered':d.cancelled?'Cancelled':d.disabled?'Live ETA off for this account':(d.etaText||d.statusText||'No ETA yet')),
 trackOrder:orderId=>call('track_food_order',{orderId},d=>{const o=(d.orders||[])[0];return o?`${o.orderStatus}${o.etaText?', ETA '+o.etaText:''}`:'No active order found'})};

// ---------- MCP panel ----------
const hhmmss=t=>new Date(t).toLocaleTimeString('en-GB');
function panel(){const l=$('#mcpList');if(!l)return;
 l.innerHTML=S.mcp.length?S.mcp.map(e=>`<li class="${e.hl&&Date.now()-e.at<1500?'hl':''}"><p class="eh"><time>${hhmmss(e.at)}</time><span class="srv">food</span><code>${esc(e.tool)}</code><em class="b ${e.src=='Live'?'live':''}">${esc(e.src)}</em></p><p class="in">${esc(e.inp)}</p><p class="${e.state=='wait'?'wait':e.state}">${e.state=='wait'?'… waiting for Swiggy':(e.state=='ok'?'✓ ':'✕ ')+esc(e.out)}</p></li>`).join(''):'<li class="empty">No calls yet. Each Swiggy MCP tool call shows up here as it happens, on every page.</li>';
 $('#mcpBtn').textContent=S.mcp.length?`MCP (${S.mcp.length})`:'MCP';
 clearTimeout(panel.t);if(S.mcp.some(e=>e.hl&&Date.now()-e.at<1500))panel.t=setTimeout(panel,1550)}

// ---------- shared screens ----------
const errBox=(retry=true)=>S.err?`<div class="box warn" role="alert"><b>That didn't work.</b><p>${esc(S.err.msg)}</p>${retry?`<div class="seg"><button data-a="retry">Try again</button>${mode=='live'?'<button data-a="demo">Use demo data instead</button>':''}</div>`:''}</div>`:'';
function liveBanner(){if(mode!='live')return '';const L=S.live;
 if(!L)return `<div class="box">${sk(20)}</div>`;
 if(L.down)return `<div class="box warn"><b>Live mode can't reach the local server.</b><p>Start it with <code>npm start</code> in the <code>server</code> folder, then open <a href="http://localhost:8787/login.html?mode=live">localhost:8787</a>.</p><div class="seg"><button data-a="status">Check again</button><button data-a="demo">Use demo data instead</button></div></div>`;
 if(!L.signedIn)return `<div class="box warn"><b>Sign in to Swiggy to use live data.</b><p>It opens Swiggy's own sign-in page (phone number and OTP). Your token stays on the local server.</p><div class="seg"><a class="main" style="display:grid;place-items:center;border-radius:14px;text-decoration:none;min-height:44px" href="${BASE}auth/start" target="_blank" rel="noopener">Sign in to Swiggy</a><button data-a="status">I've signed in</button></div></div>`;
 return `<p class="soft"><small>Live: connected to Swiggy MCP (${esc(L.server)}). Restaurant and menu data: Swiggy.</small></p>`}
const passLine=()=>S.student?`<div class="whoami"><span>✓ Student Pass · ${esc(S.student.college)}</span><span>${esc(S.address?.label||place())}</span></div>`
 :`<div class="whoami"><span>No Student Pass yet. Delivering to ${esc(place())}.</span><a href="login.html${mode=='live'?'?mode=live':''}" data-nav>Log in</a></div>`;

// ---------- page shell ----------
let P,gen=0;
function shell(lead){document.body.insertAdjacentHTML('afterbegin',`<div class="wrap">
 <section class="side"><h1>From "what do I eat?" to a full cart</h1><div class="panel"><p id="lead">${lead}</p><p class="more">On a keyboard: → yes, ← no, ↑ not today.</p>
  <dl class="log" id="log"></dl><dl class="log survey" id="survey" hidden></dl>
  <section class="mcp" id="mcp" aria-labelledby="mcpT"><header><h2 id="mcpT">Swiggy MCP calls</h2><button class="x" id="mcpX">Close</button></header><ol id="mcpList" aria-live="polite"></ol></section>
  <small>Student concept, not an official Swiggy product. Demo mode uses sample data shaped like Swiggy MCP responses. Student Pass, free delivery till 8 pm, and neighbourhood order counts and comments are our proposals.</small></div></section>
 <main class="phone" aria-label="Vibe Cart app"><div class="top"><span class="tt"><b>Vibe Cart</b><button class="chip" id="chip" type="button">Demo data</button></span><button id="mcpBtn" aria-controls="mcp" aria-expanded="false">MCP</button><button id="back">Back</button><button id="restart">Restart</button></div>
  <div class="prog" id="prog" aria-hidden="true"></div><div id="scr" aria-live="polite"></div></main></div>`)}
function side(){const rows=P.log?P.log():[['Student Pass',S.student?esc(S.student.college):'Not verified'],['Delivering to',esc(place())],['Time to decide',secs()]];
 $('#log').innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
function draw(top){const f=document.activeElement?.id,scr=$('#scr');scr.innerHTML=P.view();
 $('#prog').innerHTML=[0,1,2,3,4,5].map(i=>`<i class="${i<=P.step()?'on':''}"></i>`).join('');
 $('#back').disabled=!!S.ld||!!P.noBack?.();const ch=$('#chip');ch.textContent=(mode=='live'?'Live Swiggy':S.fallback?'Demo data (fallback)':'Demo data')+' ⇄';ch.className='chip'+(mode=='live'?' live':'');ch.title=ch.ariaLabel=mode=='live'?'Using live Swiggy data. Switch to demo data':'Using demo data. Switch to live Swiggy data';ch.disabled=!!S.ld;
 if(top)scr.scrollTop=0;if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true});side();P.after?.();save()}
async function task(key,fn,top){const g=gen;S.ld=key;S.err=null;S.last=key;draw();
 try{await fn(()=>g===gen)}catch(e){if(g===gen)S.err={key,msg:e.message||String(e)}}
 if(g!==gen)return;S.ld='';draw(top)}
const getStatus=()=>{if(mode!='live')return;S.live=null;draw();fetch(BASE+'api/status').then(r=>r.json()).then(j=>{S.live=j}).catch(()=>{S.live={down:true}}).finally(()=>draw())};
const sheet=on=>{document.body.classList.toggle('sheet',on);$('#mcpBtn').setAttribute('aria-expanded',on);if(on)$('#mcpX').focus()};
const COMMON={status:()=>getStatus(),retry:()=>{S.err=null;P.retry?.(S.last)},demo:()=>{mode='demo';S.fallback=true;S.live=null;S.err=null;P.retry?.(S.last)}};
function page(cfg){P=cfg;P.AA={...COMMON,...cfg.A};document.title='Vibe Cart: '+cfg.title;
 if(!page.wired){page.wired=1;shell(cfg.lead);wire()}else{$('#lead').innerHTML=cfg.lead;sheet(false)}
 cfg.start?.();if(P!==cfg)return; // start() went to another page
 draw(1);panel();getStatus()}
// The ⇄ chip at the top switches between live Swiggy data and the sample data in fixtures/, at any time.
// Data from the two modes can't be mixed (different restaurants, menus and cart), so the switch keeps your Student Pass,
// vibe, mood text, budget and diet, clears restaurants, dishes, carts and the bill, and goes back to the vibe screen
// (or stays on the login page). Leaving live mode empties the Swiggy cart this app filled, if nothing was ordered.
function switchMode(){if(S.ld)return;gen++;
 if(mode=='live'&&S.cartRest&&!S.paid?.real)swiggy.flushCart().catch(()=>{});
 mode=mode=='live'?'demo':'live';S.fallback=false;S.live=null;S.err=null;
 Object.assign(S,{R:[],D:[],rs:[],deck:[],i:0,sw:{},seen:{},hist:[],sel:{},carts3:null,choice:null,bill:null,cartRest:null,cov:{},wait:{},addrs:null,defAddr:null,address:null,newAddr:null,order:null,track:null,eta:null,details:null,paid:null,conf:false,ack:false,s:1,t0:0,t1:0});
 try{const u=new URL(location.href);if(mode=='live')u.searchParams.set('mode','live');else u.searchParams.delete('mode');history.replaceState(null,'',u)}catch{}
 save();if(P.title=='Log in'){P.start?.();draw(1);getStatus()}else go('index.html')}
// Event wiring, done once. Handlers always use the current page's config P.
function wire(){const scr=$('#scr'),act=(n,i)=>P.AA[n]?.(i);
 scr.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(P.click?.(b))return;const q=P,r=act(b.dataset.a,+b.dataset.i);if(r!=='nav'&&P===q)draw(r===1)});
 scr.addEventListener('click',e=>{const a=e.target.closest('a[data-nav]');if(a){e.preventDefault();go(a.getAttribute('href').split('?')[0])}});
 scr.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;if(f&&P.AA[f]){const q=P,r=act(f);if(r!=='nav'&&P===q)draw(r===1)}});
 scr.addEventListener('input',e=>P.input?.(e.target));
 scr.addEventListener('change',e=>P.change?.(e.target));
 $('#back').onclick=()=>{if(S.ld)return;S.err=null;const q=P,r=P.back?.();if(r!=='nav'&&P===q)draw(1)};
 $('#restart').onclick=()=>{gen++;if(mode=='live'&&S.cartRest&&!S.paid?.real)swiggy.flushCart().catch(()=>{}); // empty the Swiggy cart this app filled
 const keep={mode,fallback:S.fallback};S={...blank(),...keep,ld:'',err:null,live:S.live};save();P.restart?P.restart():go('index.html')};
 $('#chip').onclick=switchMode;
 $('#mcpBtn').onclick=()=>sheet(!document.body.classList.contains('sheet'));$('#mcpX').onclick=()=>{sheet(false);$('#mcpBtn').focus()};
 addEventListener('keydown',e=>{if(e.key=='Escape'&&document.body.classList.contains('sheet'))return sheet(false);P.key?.(e)});
 addEventListener('hashchange',()=>{const k=location.hash.slice(1)||'index';if(window.VC_PAGES?.[k]&&k!=cur)go(k)});
 if(SURVEY.length){const s=$('#survey');s.hidden=false;s.innerHTML=SURVEY.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}
 setInterval(()=>{if(S.t0&&!S.t1)side()},1000);
 window.claude?.hot?.snapshot?.(()=>S)}

// ---------- what goes well with a main dish ----------
// For each kind of main: kinds of sides and drinks, best first. The first match is added to the cart for you; you can remove it.
const PAIR=[[/paratha|kulcha/i,['raita','chaas|lassi','papad','chai']],[/biryani/i,['raita','chaas','gulab']],
 [/roll|burger|sandwich|toast/i,['fries','cold coffee|lime soda|iced tea','shake']],[/maggi|noodle|momo/i,['chai|lime soda|iced tea','fries|garlic bread','cold coffee']],
 [/dosa|idli|uttapam|upma/i,['filter coffee','fruit salad']],[/pav|bhurji|omelette/i,['chai|filter coffee','lassi|juice']],
 [/rice|rajma|dal|curry|bowl|khichdi|masala|chaat|soya|tandoori|grilled/i,['papad','raita','chaas|lassi','lemonade|juice']]];
const fits=d=>d.d<=diet()&&!(S.nut&&d.nut);
function pairs(m){const al=S.D.filter(d=>d.r==m.r&&d.role!='main'&&fits(d)),rule=PAIR.find(([re])=>re.test(m.n)),out=[];
 for(const k of rule?rule[1]:[]){const re=new RegExp(k,'i');for(const d of al)if(re.test(d.n)&&!out.includes(d))out.push(d)}
 for(const role of ['drink','side']){const d=al.find(x=>x.role==role&&!out.includes(x));if(d)out.push(d)}
 return out.slice(0,4)}
// What a set of dishes costs each person at checkout's default slot (free delivery till 8 pm): food + GST + platform fee.
const headCost=ids=>{const it=ids.reduce((x,i)=>x+S.D[i].p,0)*people(),pf=S.student?0:(FX.get_food_cart?._demo?.platformFee??10);return (it+Math.round(it*GST)+pf)/people()};
const nearby=d=>35+hash(d.sid+':'+d.r)%220; // "ordered by N people near you": sample data for a proposed feature
