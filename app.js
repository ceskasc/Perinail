import {services,looks,sampleTimes,istanbulToday,addDays,monthStart,addMonths,monthLabel,formatDate,calendarFor,initialState,validateStep,chooseDate,chooseService,dateKey} from "./booking-core.mjs?v=atelier-06";
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const today=istanbulToday(), minDate=addDays(today,1), maxDate=addDays(today,60);
const firstMonth=monthStart(minDate),lastMonth=monthStart(maxDate);
const state=initialState(today);
const form=$("#appointment-form"),booking=$("#booking"),next=$("#next-step"),error=$("#form-error");
const mobileNav=$("#mobile-nav"),menuToggle=$(".menu-toggle"),mobileBar=$(".mobile-booking-bar");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const compact=matchMedia("(max-width:760px)");
document.documentElement.classList.add("js");
$("#year").textContent=String(today.getUTCFullYear());

function closeMenu(){mobileNav.hidden=true;menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","Menüyü aç");}
menuToggle.addEventListener("click",()=>{if(!mobileNav.hidden)closeMenu();else{mobileNav.hidden=false;menuToggle.setAttribute("aria-expanded","true");menuToggle.setAttribute("aria-label","Menüyü kapat");}});
$$(".mobile-nav a").forEach(a=>a.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mobileNav.hidden){closeMenu();menuToggle.focus();}});
compact.addEventListener("change",closeMenu);
document.addEventListener("pointerdown",e=>{if(!mobileNav.hidden&&!$(".site-header").contains(e.target))closeMenu();});

function showError(message=""){error.textContent=message;error.hidden=!message;}
function updateDateNote(){
  const note=$("#date-selection");note.textContent=state.date?formatDate(state.date):"Takvimden bir tarih seç.";note.classList.toggle("active",Boolean(state.date));
}
function updateTimeNote(){
  const note=$("#time-selection");note.textContent=state.time?"Seçilen saat: "+state.time:"Bir saat seç.";note.classList.toggle("active",Boolean(state.time));
}
function renderCalendar(){
  $("#month-label").textContent=monthLabel(state.month);
  $("#month-prev").disabled=state.month<=firstMonth;
  $("#month-next").disabled=state.month>=lastMonth;
  $("#day-options").replaceChildren(...calendarFor(state.month,minDate,maxDate).map(day=>{
    if(!day){const blank=document.createElement("span");blank.className="calendar-empty";blank.setAttribute("aria-hidden","true");return blank;}
    const btn=document.createElement("button");btn.type="button";btn.className="day-option";btn.dataset.date=day.key;
    btn.textContent=String(day.number);btn.disabled=day.disabled;
    btn.setAttribute("aria-label",formatDate(day.key));btn.setAttribute("aria-pressed",String(state.date===day.key));
    if(day.key===dateKey(today))btn.classList.add("is-today");
    return btn;
  }));
  updateDateNote();
}
function renderServices(){
  $("#service-context").textContent=formatDate(state.date);
  $$('input[name="service"]',form).forEach(input=>{input.checked=input.value===state.service;});
  const look=$("#selected-look");look.hidden=!state.look;look.textContent=state.look?"İlhamın: "+looks[state.look]:"";
}
function renderTimes(){
  $("#time-context").textContent=formatDate(state.date)+" · "+services[state.service];
  $("#time-options").replaceChildren(...sampleTimes.map(time=>{
    const btn=document.createElement("button");btn.type="button";btn.className="time-option";btn.dataset.time=time;
    btn.setAttribute("aria-pressed",String(state.time===time));btn.textContent=time;return btn;
  }));
  updateTimeNote();
}
function updateSummary(){
  $("#summary-date").textContent=formatDate(state.date);
  $("#summary-service").textContent=services[state.service];
  $("#summary-time").textContent=state.time;
  $("#summary-look-row").hidden=!state.look;
  $("#summary-look").textContent=looks[state.look]||"";
}
function showStep(step,{focus=true}={}){
  if(step<1||step>4)return;
  for(let previous=1;previous<step;previous++){if(validateStep(state,previous,minDate,maxDate)){showStep(previous,{focus});return;}}
  state.step=step;
  $$(".booking-step",form).forEach(el=>el.hidden=Number(el.dataset.step)!==step);
  $$(".step").forEach(el=>{
    const n=Number(el.dataset.indicator);el.classList.toggle("active",n===step);el.classList.toggle("completed",n<step);
    if(n===step)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
    $(".step-number",el).textContent=n<step?"✓":String(n);
  });
  $("#back-step").hidden=step===1;next.hidden=step===4;$("#reset-booking").hidden=step!==4;
  $("#next-label").textContent=({1:"İşlem seç",2:"Saat seç",3:"Özeti gör",4:""})[step];
  if(step===1)renderCalendar();else if(step===2)renderServices();else if(step===3)renderTimes();else updateSummary();
  showError();
  if(focus){
    const h=$('[data-step="'+step+'"] .step-title');h.focus({preventScroll:true});
    const rect=h.getBoundingClientRect();
    if(rect.top<95||rect.bottom>innerHeight)h.scrollIntoView({block:"start",behavior:"instant"});
  }
}
form.addEventListener("submit",event=>event.preventDefault());
next.addEventListener("click",()=>{const message=validateStep(state,state.step,minDate,maxDate);if(message){showError(message);return;}showStep(state.step+1);});
$("#back-step").addEventListener("click",()=>showStep(state.step-1));
$("#reset-booking").addEventListener("click",()=>{Object.assign(state,initialState(today));form.reset();showStep(1);});
$("#month-prev").addEventListener("click",()=>{if(state.month>firstMonth){state.month=addMonths(state.month,-1);renderCalendar();}});
$("#month-next").addEventListener("click",()=>{if(state.month<lastMonth){state.month=addMonths(state.month,1);renderCalendar();}});
$("#day-options").addEventListener("click",e=>{
  const btn=e.target.closest("[data-date]");if(!btn||btn.disabled||!chooseDate(state,btn.dataset.date,minDate,maxDate))return;
  $$(".day-option").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));updateDateNote();showError();
});
form.addEventListener("change",event=>{if(event.target.name==="service"&&chooseService(state,event.target.value))showError();});
$("#time-options").addEventListener("click",e=>{const btn=e.target.closest("[data-time]");if(!btn||!sampleTimes.includes(btn.dataset.time))return;state.time=btn.dataset.time;$$(".time-option").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));updateTimeNote();showError();});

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
dialog.addEventListener("click",e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener("close",()=>{if(opener){opener.focus({preventScroll:true});opener=null;}});
$("#choose-look").addEventListener("click",()=>{
  state.look=currentLook;opener=null;dialog.close();showStep(1,{focus:false});
  booking.scrollIntoView({behavior:reduced?"instant":"smooth",block:"start"});
  $("#booking-title").tabIndex=-1;$("#booking-title").focus({preventScroll:true});
});
if("IntersectionObserver" in window&&!reduced){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.1});
  $$(".reveal").forEach(el=>observer.observe(el));
}else $$(".reveal").forEach(el=>el.classList.add("visible"));
function updateBar(){
  const rect=booking.getBoundingClientRect();
  mobileBar.hidden=!compact.matches || rect.bottom>=95;
}
window.addEventListener("scroll",updateBar,{passive:true});compact.addEventListener("change",updateBar);
showStep(1,{focus:false});updateBar();
