(function () {
  'use strict';
  var key = 'climagold-test-theme', root = document.documentElement;
  function valid(value) { return value === 'dark' ? 'dark' : 'light'; }
  function apply(value) {
    value = valid(value);
    root.dataset.theme = value;
    document.querySelectorAll('[data-cg-theme]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.cgTheme === value));
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = value === 'dark' ? '#090909' : '#1d2832';
  }
  var saved = 'dark';
  try { saved = localStorage.getItem(key)||'dark'; } catch (e) {}
  apply(saved);
  function control() {
    var group = document.createElement('div');
    group.className = 'cg-theme-switch';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Motyw strony');
    [{value:'light',label:'Jasny',icon:'☀'},{value:'dark',label:'Czarny',icon:'☾'}].forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.cgTheme = item.value;
      button.innerHTML = '<span aria-hidden="true">'+item.icon+'</span> '+item.label;
      button.addEventListener('click', function () {
        apply(item.value);
        try { localStorage.setItem(key, item.value); } catch (e) {}
      });
      group.appendChild(button);
    });
    return group;
  }
  function mount() {
    var top = document.querySelector('.top');
    if (top && !top.querySelector('.cg-theme-switch')) {
      var actions = document.createElement('div');
      actions.className = 'cg-top-actions';
      actions.appendChild(control());
      var refresh = document.getElementById('refreshBtn');
      if (refresh && refresh.parentNode === top) actions.appendChild(refresh);
      top.appendChild(actions);
    }
    document.querySelectorAll('.login .box, main.box').forEach(function (box) {
      if (!box.querySelector('.cg-theme-switch')) {
        var row = document.createElement('div'); row.className = 'cg-theme-entry';
        row.appendChild(control()); box.insertBefore(row, box.firstChild);
      }
    });
    apply(root.dataset.theme);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
})();
function cgPill(e){
 const p=!e.end_date&&entryStoppedInfo(e);
 const kind=e.end_date?'done':p?'paused':'running';
 const label=e.end_date?'Zakończone':p?'Wstrzymane':'W toku';
 return '<span class="cg-pill '+kind+'">'+label+'</span>'+(p&&p.from_time?'<small>od '+esc(p.from_time)+'</small>':'');
}
function cgShift(){
 const clock=document.getElementById('cgClock'),now=new Date();
 if(!clock)return;
 document.getElementById('cgDate').textContent=now.toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 if(!window.D||!D.settings)return;
 const s=document.getElementById('todaySystemSelect').value;
 const [start,end]=parseSys(s),duration=end-start;
 if(s==='Wolne / brak pracy'){clock.textContent='Dziś wolne — brak zaplanowanej zmiany.';return}
 if(!s||duration<=0){clock.textContent='Wybierz system pracy, aby zobaczyć przebieg zmiany.';return}
 const minutes=now.getHours()*60+now.getMinutes(),spent=Math.max(0,Math.min(minutes-start,duration));
 const percent=100*spent/duration;
 const txt=minutes<start?'Przed zmianą':minutes>=end?'Po zmianie':Math.floor(spent/60)+' godz. '+spent%60+' min z '+fmt(duration)+' godz.';
 const label=n=>fmt(n).padStart(5,'0');
 const ranges=D.settings.system_breaks?.[s]?.A||[];
 const breaks=(Array.isArray(ranges)?ranges:parseBreakText(String(ranges))).map(range=>{
   const [a,b]=parseSys(range);
   return a>=start&&b<=end&&b>a?'<i title="Przerwa '+label(a)+' – '+label(b)+'" style="left:'+100*(a-start)/duration+'%;width:'+100*(b-a)/duration+'%"></i>':''
 }).join('');
 const ticks=Array.from({length:6},(_,i)=>'<span>'+label(Math.round(start+duration*i/5))+'</span>').join('');
 clock.innerHTML='<div><b>Przebieg zmiany</b><span>'+txt+'</span></div><div class="cg-track" style="--pct:'+percent+'%">'+breaks+'<u></u></div><div>'+ticks+'</div>';
}
document.addEventListener('DOMContentLoaded',()=>{
 const q=s=>document.querySelector(s);
 if(!q('#dashboard'))return;
 const actions=q('.cg-top-actions');
 if(actions)actions.insertAdjacentHTML('afterbegin','<span id="cgDate"></span>');
 else q('.top').insertAdjacentHTML('beforeend','<span id="cgDate"></span>');
 q('.today-system-control').prepend(q('.today-system-title'));
 q('#todaySystemCard').append(q('#dailyExceptionsToggle'));
 q('#todaySystemCard').insertAdjacentHTML('beforeend','<div id="cgClock"></div>');
 q('.dash-panel-head').append(q('.dash-entry-switch'));
 q('.dash-hero .dash-eyebrow').textContent='Podgląd działu';
 q('.dash-panel-head h3').textContent='Wpisy';
 q('.entry-actions').append(q('.entry-search-row'));
 q('#search').placeholder='Szukaj numeru, pracownika lub typu';
 cgShift();
 new MutationObserver(cgShift).observe(q('#todaySystemSelect'),{childList:true});
 setInterval(()=>{if(!document.hidden)cgShift()},30000);
});
function cgIcon(path){return '<svg class="cg-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'}
document.addEventListener('DOMContentLoaded',()=>{
 const q=s=>document.querySelector(s);
 if(!q('#dashboard'))return;
 const glyphs=['M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M10 1h4m-2 12 4-4','M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6','M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a4 4 0 0 1 0 7m1 4q4 1 4 6','M8 4H4v18h16V4h-4M8 2h8v4H8zM8 11h8m-8 5h8'];
 document.querySelectorAll('.dash-kpi-icon').forEach((el,i)=>el.innerHTML=cgIcon(glyphs[i]));
 const labels=['W toku','Zakończone dziś','Pracownicy przy pracy'];
 document.querySelectorAll('.dash-kpi-label').forEach((el,i)=>{if(i<3)el.textContent=labels[i]});
 for(const [sel,path] of Object.entries({'.hall':'M14 2 4 14h7l-1 8 10-12h-7z','#refreshBtn':'M21 4v6h-6M3 20v-6h6M21 10A9 9 0 0 0 4 8M3 14a9 9 0 0 0 17 2','#dailyExceptionsToggle':'M3 6h6m4 0h8M3 17h10m4 0h4M9 3v6m8 5v6','#exportEntriesXlsBtn':'M4 3h16v18H4zM4 9h16M4 15h16M10 9v12'})){
   if(q(sel))q(sel).insertAdjacentHTML('afterbegin',cgIcon(path));
 }
});
