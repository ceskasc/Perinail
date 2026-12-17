const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const names = Object.freeze({manicure:"Manikür", gel:"Kalıcı Oje", extension:"Protez Tırnak", art:"Nail Art"});
const looks = Object.freeze({blush:"Ballet Blush", lavender:"Lilac Dream", "pastel-french":"Milky French", petal:"Petal Pop"});
const times = ["10:00","11:30","13:00","14:30","16:00","17:30"];
const dayFormat = new Intl.DateTimeFormat("tr-TR",{weekday:"short",timeZone:"Europe/Istanbul"});
const fullFormat = new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric",weekday:"long",timeZone:"Europe/Istanbul"});
const monthFormat = new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"short",timeZone:"Europe/Istanbul"});
const parts = new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Europe/Istanbul"}).formatToParts(new Date());
const part = type => parts.find(p=>p.type===type).value;
const today = new Date(Date.UTC(Number(part("year")),Number(part("month"))-1,Number(part("day")),12));
const addDay=(date,n)=>new Date(date.getTime()+n*86400000);
const key=date=>date.toISOString().slice(0,10);
const state={step:1,service:"",date:"",time:"",look:"",week:0};
const form=$("#appointment-form");
const next=$("#next-step");
const error=$("#form-error");
const mobileNav=$("#mobile-nav");
const menuToggle=$(".menu-toggle");
const booking=$("#booking");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
$("#year").textContent=String(new Date().getFullYear());
const closeMenu=()=>{
  mobileNav.hidden=true;menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","Menüyü aç");
};
menuToggle.addEventListener("click",()=>{
  if (!mobileNav.hidden) closeMenu();else{mobileNav.hidden=false;menuToggle.setAttribute("aria-expanded","true");menuToggle.setAttribute("aria-label","Menüyü kapat");}
});
$$(".mobile-nav a").forEach(a=>a.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mobileNav.hidden){closeMenu();menuToggle.focus();}});
matchMedia("(min-width: 741px)").addEventListener("change",closeMenu);
document.addEventListener("pointerdown",e=>{if(!mobileNav.hidden&&!$(".site-header").contains(e.target))closeMenu();});
function showError(message=""){error.textContent=message;error.hidden=!message;}
function updateSummary(){
  $("#summary-service").textContent=names[state.service]||"—";
  $("#summary-date").textContent=state.date?fullFormat.format(new Date(state.date+"T12:00:00Z")):"—";
  $("#summary-time").textContent=state.time||"—";
  $("#summary-look-row").hidden=!state.look;
  $("#summary-look").textContent=looks[state.look]||"—";
}
function renderCalendar(){
  const from=addDay(today,state.week*7+1);
  const through=addDay(from,6);
  $("#week-label").textContent=monthFormat.format(from)+" – "+monthFormat.format(through);
  $("#week-prev").disabled=state.week===0;
  $("#week-next").disabled=state.week>=7;
  $("#day-options").replaceChildren(...Array.from({length:7},(_,i)=>{
    const date=addDay(from,i), btn=document.createElement("button"), small=document.createElement("small"), number=document.createElement("strong");
    btn.type="button";btn.className="day-option";btn.dataset.date=key(date);
    btn.setAttribute("aria-pressed",String(state.date===key(date)));
    btn.setAttribute("aria-label",fullFormat.format(date));
    small.textContent=dayFormat.format(date);number.textContent=String(date.getUTCDate());
    btn.append(small,number);return btn;
  }));
  $("#time-options").replaceChildren(...times.map(time=>{
    const btn=document.createElement("button");btn.type="button";btn.className="time-option";btn.dataset.time=time;
    btn.setAttribute("aria-pressed",String(state.time===time));btn.textContent=time;return btn;
  }));
  const look=$("#selected-look");look.hidden=!state.look;look.textContent=state.look?"Seçilen ilham: "+looks[state.look]:"";
}
function showStep(step,{focus=true}={}){
  state.step=step;
  $$(".booking-step",form).forEach(el=>el.hidden=Number(el.dataset.step)!==step);
  $("#step-counter").textContent=String(step).padStart(2,"0")+" / 03";
  $("#booking-progress").style.width=(step/3*100)+"%";
  $("#back-step").hidden=step===1;next.hidden=step===3;$("#reset-booking").hidden=step!==3;
  if(step===2)renderCalendar();if(step===3)updateSummary();
  showError();
  if(focus){const heading=$("[data-step='"+step+"'] h3");heading.tabIndex=-1;heading.focus({preventScroll:true});}
}
function setService(service){
  if(!Object.hasOwn(names,service))return;
  state.service=service;
  const radio=form.querySelector('input[name="service"][value="'+service+'"]');radio.checked=true;
  showStep(1,{focus:false});booking.scrollIntoView({behavior:reduced?"instant":"smooth"});radio.focus({preventScroll:true});
}
form.addEventListener("change",event=>{if(event.target.name==="service"){state.service=event.target.value;showError();}});
form.addEventListener("submit",event=>event.preventDefault());
$$("[data-service]").forEach(el=>el.addEventListener("click",()=>setService(el.dataset.service)));
next.addEventListener("click",()=>{
  if(state.step===1&&!state.service){showError("Lütfen bir bakım seç.");return;}
  if(state.step===2&&(!state.date||!state.time)){showError("Lütfen tarih ve saat seç.");return;}
  showStep(state.step+1);
});
$("#back-step").addEventListener("click",()=>showStep(state.step-1));
$("#reset-booking").addEventListener("click",()=>{Object.assign(state,{step:1,service:"",date:"",time:"",look:"",week:0});form.reset();showStep(1);});
$("#week-prev").addEventListener("click",()=>{if(state.week>0){state.week--;renderCalendar();}});
$("#week-next").addEventListener("click",()=>{if(state.week<7){state.week++;renderCalendar();}});
$("#day-options").addEventListener("click",e=>{const btn=e.target.closest("[data-date]");if(!btn)return;state.date=btn.dataset.date;$$("[data-date]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));showError();});
$("#time-options").addEventListener("click",e=>{const btn=e.target.closest("[data-time]");if(!btn)return;state.time=btn.dataset.time;$$("[data-time]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));showError();});
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  const value=btn.dataset.filter;
  $$(".filter").forEach(el=>{const active=el===btn;el.classList.toggle("active",active);el.setAttribute("aria-pressed",String(active));});
  $$(".gallery-card").forEach(el=>el.hidden=value!=="all"&&el.dataset.category!==value);
}));
const dialog=$("#look-dialog");let currentLook="",opener=null;
$$(".gallery-card").forEach(btn=>btn.addEventListener("click",()=>{
  opener=btn;currentLook=btn.dataset.look;$("#look-title").textContent=looks[currentLook];
  $("#look-image").src="assets/"+currentLook+".webp";$("#look-image").alt=btn.querySelector("img").alt;
  dialog.showModal();$(".dialog-close").focus();
}));
$(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener("close",()=>{if(opener){opener.focus({preventScroll:true});opener=null;}});
$("#choose-look").addEventListener("click",()=>{state.look=currentLook;opener=null;dialog.close();setService(currentLook==="petal"?"art":currentLook==="pastel-french"?"extension":"gel");});
if("IntersectionObserver" in window&&!reduced){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
  $$(".reveal").forEach(el=>observer.observe(el));
}else $$(".reveal").forEach(el=>el.classList.add("visible"));
if("IntersectionObserver" in window){new IntersectionObserver(entries=>{$(".mobile-booking-bar").classList.toggle("hidden-on-booking",entries[0].isIntersecting);},{threshold:.13}).observe(booking);}
showStep(1,{focus:false});
