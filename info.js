'use strict';

const ratingUpdate='레이팅 갱신';
const entryPhase='참가 신청 및 '+ratingUpdate;
const onlinePhase='통합 온라인 예선';
const entryStart='2026-12-24',entryEnd='2026-12-31';
const updateStart='2027-01-01',qualStart='2027-01-08',rosterDay='2027-01-25';
const rosterLabel='본선 명단 발표';
const venueStart='2027-02-20',venueEnd='2027-02-21';
const entryOpensAt=Date.parse(entryStart+'T00:00:00+09:00');
const entryClosesAt=Date.parse(entryEnd+'T00:00:00+09:00')+86400000;
function entryState(now){
  return now>=entryClosesAt?'closed':'open';
}
// Only the standalone preview can pin the guide to a particular Korean day.
function previewGuideDate(value){
  if(!window.gpcPreview||!/^202[67]-\d{2}-\d{2}$/.test(value))return '';
  const time=Date.parse(value+'T12:00:00+09:00');
  return Number.isFinite(time)&&koreanToday(time).iso===value?value:'';
}
function guideNow(){
  return previewDay?Date.parse(previewDay+'T12:00:00+09:00'):Date.now();
}
// Both dates are inclusive Korean calendar days, even on devices in other zones.
function entryCountdown(now=Date.now()){
  if(now<entryOpensAt)return '';
  const day=86400000;
  const today=Math.floor((now+9*3600000)/day);
  const untilEnd=Date.parse(entryEnd)/day-today;
  if(untilEnd<0)return '접수 종료';
  return untilEnd?'마감 D-'+untilEnd:'마감 D-DAY';
}
function entryDates(){
  return `<time datetime="${entryStart}">${entryStart.replaceAll('-','.')}</time> – <time datetime="${entryEnd}">${entryEnd.slice(5).replace('-','.')}</time>`;
}
const entryTime=`<time datetime="${entryEnd}T23:59+09:00">23:59</time> (한국 시간)`;
function countdownBadge(label){
  return label?`<strong class="entryCountdown">${label}</strong>`:'';
}
function entryPeriod(compact,now){
  return `<span id="entryPeriod">참가 신청 <span>${entryDates()}</span>${compact?'':' '+entryTime}</span>${countdownBadge(entryCountdown(now))}`;
}
const discordInvite='https://discord.gg/jx5xfX255Z';
// The route map, fee table and calendars share the same payment windows.
const feeWindows={
  upperFees:['2027-01-05','2027-01-06','2027-01-07'],
  lowerFees:['2027-01-21','2027-01-22','2027-01-23']
};
const feeAudience={payment:'처음 선발된 선수',extraPayment:'공석 안내를 받은 선수'};
const feeGroups={
  upperFees:{deadline:'2027-01-04',leagues:['ch','ma','di']},
  lowerFees:{deadline:'2027-01-20',leagues:['pl','go']}
};
function feeLeagueNames(keys,highlight=false){
  return keys.map(key=>{
    const name=titles[key].replace(/ 리그$/,'');
    return highlight?`<b class="${key}">${name}</b>`:name;
  }).join(' · ');
}
function paymentRecipients(id){
  const keys=feeGroups[id].leagues;
  const audience=id==='upperFees'
    ? [feeLeagueNames(keys.slice(0,1),true)+' 리그 직행자',feeLeagueNames(keys.slice(1),true)+' 통합 온라인 예선 대상자']
    : [feeLeagueNames(keys,true)+' 리그 진출자'];
  return `<ul class="feeRecipients" aria-label="입금 대상">${audience.map(label=>'<li>'+label+'</li>').join('')}</ul>`;
}
function feeDate(iso,end){
  if(end&&iso.slice(0,7)!==end.slice(0,7))return feeDate(iso)+'~'+feeDate(end);
  const range=end?'~'+Number(end.slice(8)):'';
  return Number(iso.slice(5,7))+'월 '+Number(iso.slice(8))+range+'일';
}
const entryWindows=[
  ['참가 신청',entryStart,entryEnd],
  [ratingUpdate,updateStart,feeGroups.upperFees.deadline]
];
function entryPhaseDates(){
  const day=iso=>`<time datetime="${iso}">${iso.slice(5).replace('-','.')}</time>`;
  return `<span class="entryWindows">${entryWindows.map(([label,start,end])=>
    `<span>${label} <span>${day(start)} – ${day(end)}</span></span>`).join(' ')}</span>`;
}
const phaseIndex=[
  ['apply','01',entryPhase,entryPhaseDates()],
  ['online','02',onlinePhase,'01. 08 – 01. 20'],
  ['venue','03','오프라인 본선','02. 20 – 02. 21']
];
const guideTitles={guide:'대회 개요',details:'세부 안내사항'};
const isGuidePage=page=>Object.hasOwn(guideTitles,page);
// The payment dates live on the overview. The calendars they link to live in the details.
const guideTargets={
  guide:['schedule','routes','fees','feeSchedule','feePerks','feeExisting','feeAdded','refundTerms','afterPayment','deadlineRule','extraRule',
    ...Object.keys(feeWindows).flatMap(id=>Object.keys(feeAudience).map(key=>id+'-'+key))],
  details:[...phaseIndex.map(([id])=>id),...Object.keys(feeWindows),'upperFees-registration','upperFees-renewal',
    'lowerFees-qualifying','lowerFees-survey','lowerFees-confirmed','qualPayment','qualExtraPayment',
    'applicationShortcuts','ratingRules','qualRules','scoreRules','photoReview','matchTimes',
    'matchRules','finalTies','leagueRounds','operationRules','finalSongs',...Object.keys(leaguePlan.capacity).map(key=>'rounds-'+key)]
};
function guidePageFor(id){
  return Object.keys(guideTargets).find(page=>guideTargets[page].includes(id));
}
// Keep the current event and its deadline together in the alternate guide header.
function guideWindow(now=Date.now()){
  const {iso}=koreanToday(now);
  const fees=(id,name)=>{
    const [start,end,extra]=feeWindows[id];
    return [[start,end,'참가비 입금',name,'fees'],[extra,extra,'공석 충원 입금','Discord 개별 안내 대상자','fees']];
  };
  const windows=[
    ...entryWindows.map(([label,start,end])=>[start,end,label,'','apply']),
    ...fees('upperFees','챌린저 · 마스터 · 다이아'),
    [qualStart,feeGroups.lowerFees.deadline,onlinePhase,'','online'],
    ...fees('lowerFees','플래티넘 · 골드 진출자 및 본선 미진출자 · 참가 취소자'),
    [rosterDay,rosterDay,rosterLabel,'','online',false],
    [venueStart,venueEnd,'오프라인 본선','','venue',false]
  ];
  const next=windows.find(([,end])=>iso<=end);
  const [start,end,label,note,target,deadline=true]=next||windows.at(-1);
  const days=day=>(Date.parse(day)-Date.parse(iso))/86400000;
  const badge=!next?'대회 종료':iso<entryStart?'':iso<start?(deadline?'시작 D-':'D-')+days(start):
    !deadline?(target==='venue'?'진행 중':'오늘'):iso===end?'오늘 마감':'마감 D-'+days(end);
  const short=day=>day.slice(5).replace('-','.');
  const range=start===end?'': ' – '+(start.slice(0,4)===end.slice(0,4)?short(end):end.replaceAll('-','.'));
  return {target:next?target:null,
    labelHtml:`<span class="windowLabel">${label}${countdownBadge(badge)}</span>`,
    datesHtml:`<span class="windowDate">${icon('date')}${start.replaceAll('-','.')}${range}</span>
    ${deadline?'<span class="windowNote">마감 23:59 (한국 시간)</span>':''}
    ${note?'<span class="windowNote">'+note+'</span>':''}`};
}
function refreshGuideHeader(compact,now=guideNow()){
  if(!previewLayout){$('period').innerHTML=entryPeriod(compact,now);return}
  const {target,labelHtml,datesHtml}=guideWindow(now);
  $('period').innerHTML=labelHtml;
  $('heroWindow').innerHTML=datesHtml;
  $('guideIndex').dataset.upcoming=target||'schedule';
}
let infoJump=null,navHeight=0,menuHeight=0,heroObserver;
function syncGuideIndex(){
  const index=$('guideIndex');
  if(index.hidden)return;
  // Move directly to the destination instead of lighting up every section in transit.
  const destinations='article > [id],#matchRules';
  let id=infoJump?.target.closest(destinations)?.id;
  if(!id){
    const edge=menuHeight+Math.min(140,innerHeight*.2);
    const sections=$('info').querySelectorAll(destinations);
    for(const section of sections){
      if(section.getBoundingClientRect().top>edge)break;
      id=section.id;
    }
    if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)id=sections[sections.length-1]?.id;
  }
  const selected=id||index.dataset.upcoming;
  const button=index.querySelector('[data-act="go-'+selected+'"]:not([hidden])')||index.querySelector('button:not([hidden])');
  if(!button||button.hasAttribute('aria-current'))return;
  index.querySelector('[aria-current]')?.removeAttribute('aria-current');
  button.setAttribute('aria-current','location');
  gpcMotion.mark(button);
}
function stopInfoScroll(){
  if(infoJump?.frame!=null)cancelAnimationFrame(infoJump.frame);
  infoJump=null;
  gpcMotion.clearDestination();
}
function infoCues(el,source){
  if(el.matches('.ruleFold'))return [el.firstElementChild];
  if(el.matches('.roundCard'))return [el.querySelector('.roundTitle')];
  const title=el.querySelector('.guideTitle,:scope > h3');
  if(title)return [title];
  if(el.matches('.feePoint'))return [el,$(el.dataset.rule)];
  if(el.matches('.milestones>div'))return [el.querySelector('dt')];
  if(feeGroups[el.id])return [...el.querySelectorAll(':is(.weekGrid,.dayLine) :is(.payment,.extraPayment)')];
  if(el.id==='feeSchedule'){
    if(source?.matches('.feeScheduleLink'))return [el.querySelector('.feeMatrix')];
    const calendar=source?.closest('.phaseSchedule');
    const flow=calendar&&el.querySelector('[data-act="go-'+calendar.id+'"]');
    return [flow||el.querySelector('summary,.feeHeading')];
  }
  return [el.querySelector(':scope > .pastSchedule > summary,.phaseHead>div,.pathHead,.feePerks ul')||el];
}
function jumpInfo(id,source,arrived=false){
  const page=guidePageFor(id);
  if(!arrived&&page&&page!==tab)return navigatePage(page,{section:id,source});
  const info=$('info');
  if(info.hidden)return;
  const el=$(id);
  if(!el||el.hidden||!info.contains(el))return;
  stopInfoScroll();
  if(!arrived&&source?.matches('#guideIndex button,.calendarPeriod,.dayBand,.calendarLinks button,.routePayDate,.phaseJump,.feeStart button,.ruleJump')){
    rememberPosition();
    syncHistory(true);
  }
  revealPastSchedule(el);
  // Keep the payment deadline and column labels above the highlighted date.
  const target=el.closest('.feeSchedule')||el;
  const cues=infoCues(el,source);
  let end=infoPosition(target);
  const point=el.matches('.feePoint');
  if(point||(id==='feeSchedule'&&cues[0].matches('.feeFlow'))){
    // Keep the relevant calendar card or date and rule clear of the fixed controls.
    const bottom=[$('entryDock'),$('backTop')].reduce((edge,control)=>
      control.hidden||control.inert?edge:Math.min(edge,control.getBoundingClientRect().top),innerHeight);
    const first=window.scrollY+cues[0].getBoundingClientRect().top;
    const last=window.scrollY+cues.at(-1).getBoundingClientRect().bottom;
    end=Math.max(end,Math.min(first-menuHeight-18,last-bottom+12));
  }
  if(arrived){
    // The page is sliding in. Show the destination without scrolling through earlier phases.
    window.scrollTo(0,end);
    gpcMotion.indicate(...cues);
  }else scrollInfoTo(target,end,cues);
}
function infoPosition(target,margin=menuHeight+(parseFloat(getComputedStyle(target).scrollMarginTop)||0)){
  return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,
    window.scrollY+target.getBoundingClientRect().top-margin));
}
function scrollInfoTo(target,end,cues){
  const panel=target.closest('#info,#rankings');
  const start=window.scrollY;
  const distance=end-start;
  if(Math.abs(distance)<1)return gpcMotion.indicate(...cues);
  const duration=Math.min(460,185+Math.abs(distance)*.12);
  const began=performance.now();
  const jump=infoJump={frame:null,target};
  function step(now){
    if(infoJump!==jump)return;
    if(panel?.hidden||!target.isConnected)return stopInfoScroll();
    const t=1-(1-Math.min(1,Math.max(0,now-began)/duration))**3;
    window.scrollTo(0,start+distance*t);
    if(t<1)jump.frame=requestAnimationFrame(step);
    else{
      infoJump=null;
      if(cues.length)gpcMotion.indicate(...cues);
    }
  }
  step(began);
}
for(const type of ['wheel','touchstart','pointerdown','popstate']){
  window.addEventListener(type,stopInfoScroll,{passive:true});
}
window.addEventListener('keydown',e=>{
  if(['Escape','Tab',' ','PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))stopInfoScroll();
});

function renderInfo(tab){
  const event=isGuidePage(tab);
  const root=$('info'),compact=shortScreen.matches;
  const title=tab==='guide'?'GPC 2027 '+guideTitles.guide:event?guideTitles.details:'후원 안내';
  document.title=title+' | GAMEPLAZA';
  $('title').textContent=compact&&tab==='guide'?guideTitles.guide:title;
  if(event)refreshGuideHeader(compact);
  else $('period').innerHTML=icon('date')+'<span>오프라인 본선 <span class="periodYear">2027. </span>02. 20 – 02. 21</span>';
  $('state').hidden=true;
  showEntryButtons(event);
  $('heroActions').hidden=true;
  const sameView=root.dataset.view===tab;
  if(sameView&&root.classList.contains('compactInfo')===compact){
    if(event)syncPastSchedules();
    return;
  }
  stopInfoScroll();
  const opened=sameView?openScheduleIds():[];
  const selectedBand=sameView&&root.querySelector('.finalPools input:checked')?.id;
  root.dataset.view=tab;
  root.classList.toggle('compactInfo',compact);
  const deadline=event&&compact&&!previewLayout?'<small id="entryDeadline">신청 마감 <em>'+entryTime+'</em></small>':'';
  const body=tab==='guide'?eventGuide(compact):tab==='details'?eventPhases():supportGuide();
  const dateNote=event&&previewDay?`<div class="datePreview">${previewDay.replaceAll('-','.')} 기준 미리보기 <a href="">오늘 기준으로 보기</a></div>`:'';
  root.innerHTML=dateNote+deadline+'<article>'+body+'</article>';
  if(selectedBand&&$(selectedBand))$(selectedBand).checked=true;
  if(tab==='details'){
    syncCalendarToday(guideNow());
    // The public server blocks inline style attributes. Set each delay via the CSSOM.
    for(const card of root.querySelectorAll('.finalTrack[data-track-index]')){
      card.style.setProperty('--track-index',card.dataset.trackIndex);
    }
    for(const fold of root.querySelectorAll('.ruleFold'))bindSchedule(fold);
  }
  if(event){syncPastSchedules();restoreSchedules(opened)}
}
const entryForms={
  sdvx:'https://docs.google.com/forms/d/e/1FAIpQLSfkc8gAYBAx-B_ZVzBMxg1T64D7LTW4kBna-MPcVGjqTk9bTQ/viewform?usp=header',
  maimai:'https://docs.google.com/forms/d/e/1FAIpQLSfNHKEoCrYncSlOeQe3XRw-Il-FfE9hqvGsR6Dn4XFRyWWojg/viewform?usp=header'
};
function applicationLinks(now=guideNow(),inline=false){
  if(entryState(now)==='closed'){
    if(inline)return '<span>참가 신청이 종료되었습니다.</span>';
    return `<button type="button" class="btn entryClosed" disabled><strong>참가 신청</strong> <span>종료되었습니다.</span></button>
      ${window.gpcSponsorSeats?.length?
        '<button type="button" class="btn secondary" data-tab="support"><strong>후원 안내</strong> <span>좌석 보기 '+icon('right')+'</span></button>':
        '<button type="button" class="btn entryClosed" disabled><strong>후원 안내</strong> <span>준비 중</span></button>'}`;
  }
  const label='참가신청';
  const period=feeDate(entryStart,entryEnd)+' 23:59 마감 (한국 시간)';
  return Object.entries(entryForms).map(([g,url])=>
    `<a href="${url}" target="_blank" rel="noopener noreferrer" data-entry-form data-entry-sport="${g}" class="${inline?'applyLink':'btn primary'}" aria-label="${sports[g]} ${label}, ${period}" title="${period}">${inline
      ?`<span>${sports[g]} ${label}</span>${icon('external')}`
      :`<strong>${sports[g]}</strong> <span>${label} ${icon('external')}</span>`}</a>`).join('');
}
function applicationShortcuts(now=guideNow()){
  return applicationLinks(now,true);
}
function entryLinks(now=Date.now()){
  return applicationLinks(now)+`<a class="btn joinDiscord" href="${discordInvite}" target="_blank" rel="noopener noreferrer"><strong>GPC Discord</strong> <span>채널 입장 ${icon('external')}</span></a>`;
}
function syncEntryDock(){
  const banner=$('heroForms'),dock=$('entryDock');
  // Rankings keep their own banner actions. Their dock stays visible.
  if(banner.hidden){dock.inert=!banner.dataset.state;return}
  // Keep the current state while the edge of the banner is just in view.
  const {bottom,height}=banner.getBoundingClientRect();
  if(bottom<=navHeight+1)dock.inert=false;
  else if(bottom>=navHeight+height*.35)dock.inert=true;
}
function showEntryButtons(inBanner){
  const banner=$('heroForms'),dock=$('entryDock');
  const index=$('guideIndex');
  const view=inBanner?tab:'';
  if(index.dataset.view!==view){
    index.dataset.view=view;
    index.hidden=!inBanner;
    index.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if(inBanner){
      index.setAttribute('aria-label',guideTitles[view]+' 바로가기');
      for(const button of index.querySelectorAll('button')){
        button.hidden=guidePageFor(button.dataset.act.slice(3))!==view;
      }
    }
    // Cross-page jumps measure the new header before ResizeObserver fires.
    measureMenu();
  }
  if(inBanner)requestAnimationFrame(syncGuideIndex);
  banner.hidden=tab!=='support'&&(previewLayout||!inBanner);
  $('heroWindow').hidden=!previewLayout||!inBanner;
  const now=guideNow(),key=entryState(now);
  if(banner.dataset.state!==key){
    banner.dataset.state=key;
    banner.innerHTML=dock.innerHTML=entryLinks(now);
    const shortcuts=$('applicationShortcuts');
    if(shortcuts)shortcuts.innerHTML=applicationShortcuts(now);
  }
  syncEntryDock();
}
function measureMenu(){
  const banner=$('heroForms');
  const header=document.querySelector('header'),menu=header.querySelector('nav');
  // When the menu wraps onto its own row, scroll the logo and theme switch past it.
  const offset=menu.offsetTop;
  header.style.top=-offset+'px';
  // The section links stick below the main tabs only after the banner has scrolled away.
  const visibleNav=header.offsetHeight-offset;
  const height=visibleNav+$('guideIndex').offsetHeight;
  if(height===menuHeight&&visibleNav===navHeight)return;
  navHeight=visibleNav;
  menuHeight=height;
  document.documentElement.style.setProperty('--nav-height',navHeight+'px');
  document.documentElement.style.setProperty('--menu-height',menuHeight+'px');
  if('IntersectionObserver' in window){
    heroObserver?.disconnect();
    heroObserver=new IntersectionObserver(syncEntryDock,{rootMargin:'-'+navHeight+'px 0px 0px',threshold:[0,.35]});
    heroObserver.observe(banner);
  }
  syncEntryDock();
}
function setupEntryButtons(){
  const banner=$('heroForms'),header=document.querySelector('header'),menu=header.querySelector('nav');
  measureMenu();
  window.addEventListener('scroll',syncGuideIndex,{passive:true});
  window.addEventListener('resize',syncGuideIndex);
  if('ResizeObserver' in window){
    const sizes=new ResizeObserver(measureMenu);
    sizes.observe(header);
    sizes.observe(menu);
    sizes.observe($('guideIndex'));
  }else window.addEventListener('resize',measureMenu);
  if(!('IntersectionObserver' in window))window.addEventListener('scroll',syncEntryDock,{passive:true});
  let timer;
  function refresh(){
    clearTimeout(timer);
    const now=guideNow();
    const guide=!$('guideIndex').hidden;
    if(guide){
      refreshGuideHeader(shortScreen.matches,now);
      syncCalendarToday(now);
      syncPastSchedules(now);
    }
    if(banner.dataset.state)showEntryButtons(guide);
    // The calendar continues past the application deadline. Refresh at KST midnight.
    if(!previewDay)timer=setTimeout(refresh,86400000-(now+9*3600000)%86400000);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  window.addEventListener('pageshow',refresh);
  // A suspended tab may receive a tap before its deadline timer runs.
  for(const event of ['click','auxclick'])document.addEventListener(event,e=>{
    if(Date.now()>=entryClosesAt&&e.target.closest('a[data-entry-form]')){
      e.preventDefault();
      refresh();
    }
  },true);
  refresh();
}
function koreanToday(now=Date.now()){
  const day=new Date(now+9*3600000);
  const iso=day.toISOString().slice(0,10);
  return {iso,label:'오늘 '+iso.slice(5).replace('-','.')+' ('+'일월화수목금토'[day.getUTCDay()]+')'};
}
// A phase stays visible through its last follow-up, including the whole closing day.
function finishedSchedules(now){
  const {iso}=koreanToday(now);
  return {
    apply:iso>feeWindows.upperFees[2],
    online:iso>feeWindows.lowerFees[2]&&iso>rosterDay,
    fees:iso>feeWindows.lowerFees[2]
  };
}
function openScheduleIds(){
  return [...document.querySelectorAll('#info details[data-schedule][open]')].map(el=>el.dataset.schedule);
}
// Links and history need the final height immediately. Only user toggles animate.
const scheduleAnimations=new WeakMap();
function setScheduleOpen(fold,open,animate=false){
  const body=fold.lastElementChild,active=scheduleAnimations.get(fold);
  if(!animate||!body.animate){
    active?.cancel();
    scheduleAnimations.delete(fold);
    fold.removeAttribute('data-closing');
    fold.open=open;
    return;
  }
  if(active){
    fold.toggleAttribute('data-closing');
    active.reverse();
    return;
  }
  const wasOpen=fold.open;
  // Keep details open so the content can shrink while the arrow rotates back.
  fold.toggleAttribute('data-closing',!open);
  fold.open=true;
  const frames=[{height:'0px',opacity:0,overflow:'hidden'},{height:body.offsetHeight+'px',opacity:1,overflow:'hidden'}];
  const motion=body.animate(wasOpen?frames.reverse():frames,{duration:230,easing:'cubic-bezier(.22,.75,.2,1)'});
  scheduleAnimations.set(fold,motion);
  motion.onfinish=()=>{
    if(scheduleAnimations.get(fold)!==motion)return;
    scheduleAnimations.delete(fold);
    fold.removeAttribute('data-closing');
    fold.open=motion.playbackRate>0?open:wasOpen;
    syncGuideIndex();
  };
}
function restoreSchedules(ids){
  for(const el of document.querySelectorAll('#info details[data-schedule]')){
    setScheduleOpen(el,ids.includes(el.dataset.schedule));
  }
}
function revealPastSchedule(el){
  // A rule can sit inside a completed phase. Reveal both before measuring the scroll target.
  let fold=el.closest('details[data-schedule]')||el.querySelector(':scope > .pastSchedule');
  while(fold){
    setScheduleOpen(fold,true);
    fold=fold.parentElement?.closest('details[data-schedule]');
  }
}
function bindSchedule(fold){
  fold.firstElementChild.addEventListener('click',e=>{
    e.preventDefault();
    stopInfoScroll();
    setScheduleOpen(fold,!fold.open,true);
  });
  fold.addEventListener('toggle',syncGuideIndex);
}
function pastSchedule(key,number,label,period,tag){
  const fold=document.createElement('details');
  fold.className='pastSchedule';
  fold.dataset.schedule=key;
  fold.innerHTML=`<summary>
    <${tag} class="pastLabel">
      <span class="pastMark">${number||icon('paymentDate')}</span>
      <span class="pastName">${label}<small><span>종료</span>${period}</small></span>
      <span class="pastAction"><span>펼치기</span><span>접기</span>${icon('right')}</span>
    </${tag}>
  </summary><div class="pastBody"></div>`;
  bindSchedule(fold);
  return fold;
}
function syncPastSchedules(now=guideNow()){
  const root=$('info'),article=root.querySelector('article');
  if(!article||!isGuidePage(root.dataset.view))return;
  const {iso}=koreanToday(now);
  if(article.dataset.checkedDay===iso)return;
  article.dataset.checkedDay=iso;
  const done=finishedSchedules(now);
  for(const [id,number,label,period] of phaseIndex){
    if(!done[id])continue;
    const heading=$(id)?.querySelector('.detailHeading');
    if(heading){
      // Fold the complete calendar, including its instructions and any nested rules.
      const calendar=heading.nextElementSibling;
      const fold=pastSchedule(id,number,label,period,'h2');
      heading.replaceWith(fold);
      fold.lastElementChild.append(calendar);
    }
    const jump=article.querySelector(`.routeTimeline .phaseJump[data-act="go-${id}"]`);
    if(jump){
      const item=jump.parentElement;
      const fold=pastSchedule('map-'+id,number,label,period,'span');
      jump.remove();
      jump.className='toTab pastCalendarLink';
      jump.innerHTML='달력 보기 '+icon('right');
      fold.lastElementChild.append(jump,...item.children);
      item.append(fold);
    }
  }
  if(now>=entryClosesAt){
    const start=article.querySelector('.feeStart');
    if(start){
      start.hidden=done.fees;
      start.querySelector('.feeHowLink').hidden=true;
      const link=start.querySelector('.feeScheduleLink');
      if(link?.previousSibling)link.parentElement.replaceChildren(link);
    }
    const deadline=$('entryDeadline');
    if(deadline)deadline.hidden=true;
  }
  const heading=article.querySelector('#feeSchedule > .feeHeading');
  if(done.fees&&heading){
    const dates=Object.values(feeWindows).map(([first,,last])=>feeDate(first,last)).join(' · ');
    const fold=pastSchedule('payments','',heading.querySelector('h3').textContent,dates,'h3');
    const body=heading.nextElementSibling;
    body.prepend(heading.querySelector('small'));
    heading.replaceWith(fold);
    fold.lastElementChild.append(body);
    article.querySelector('.feeChanges .feeHeading small').hidden=true;
  }
  syncGuideIndex();
}
function syncCalendarToday(now=Date.now()){
  const {iso,label}=koreanToday(now);
  for(const today of document.querySelectorAll('.calendarToday')){
    if(today.dateTime===iso)continue;
    today.dateTime=iso;
    today.textContent=label;
    const dates=today.closest('.phaseSchedule').querySelector('.weekGrid,.dayLine');
    dates.querySelector('[aria-current="date"]')?.removeAttribute('aria-current');
    dates.querySelector('time[datetime="'+iso+'"]')?.setAttribute('aria-current','date');
  }
}
// Preview layout. A period is one link across month and week boundaries.
function dateLine(events,id,months,deadline){
  const day=86400000;
  const first=events[0].start;
  const when=t=>new Date(t).getUTCMonth()+1+'월 '+new Date(t).getUTCDate()+'일';
  function ticks(start,end){
    let days='';
    for(let t=start;t<=end;t+=day){
      const d=new Date(t),n=d.getUTCDate(),m=d.getUTCMonth()+1,w=d.getUTCDay();
      const tone=!w||(m===12&&n===25)||(m===1&&n===1)?'holiday':w===6?'saturday':'';
      const name=n===1?'1월 1일':t===first?m+'/'+n:n;
      days+=`<time datetime="${d.toISOString().slice(0,10)}" class="${tone}"><small>${'일월화수목금토'[w]}</small><b>${name}</b></time>`;
    }
    return '<span class="dayTicks">'+days+'</span>';
  }
  let body='',next=first;
  for(const {start,end,tone,label} of events){
    if(start>next)body+='<div class="dayGap">'+ticks(next,start-day)+'</div>';
    const period=start===end?when(start):when(start)+'부터 '+when(end)+'까지';
    const audience=feeAudience[tone]?feeAudience[tone]+', ':'';
    const days=(end-start)/day+1;
    body+=`<button type="button" class="dayBand ${tone}" style="--days:${days}" data-act="go-${scheduleTarget(id,tone)}" aria-label="${audience}${label} 상세 안내, ${period}">
      ${ticks(start,end)}<span class="bandLabel">${label}</span>
    </button>`;
    next=end+day;
  }
  return `<div class="dayLine" role="group" aria-label="${months} ${deadline} 일정">${body}</div>`;
}
// The calendar and the readable agenda use the same inclusive dates. UTC day
// arithmetic keeps the Korean calendar unchanged on devices in other zones.
function scheduleTarget(id,tone){
  if(id==='lowerFees'&&tone==='payment')return 'qualPayment';
  if(id==='lowerFees'&&tone==='extraPayment')return 'qualExtraPayment';
  return id+'-'+tone;
}
function scheduleEvents(list){
  return list.map(([start,end,tone,label,title=label,text])=>{
    const suffix=tone==='confirmed'?'':' 기간';
    return {start:Date.parse(start),end:Date.parse(end||start),tone,label:label+suffix,title:title+suffix,text};
  });
}
function milestones(events,id){
  const full=t=>{
    const d=new Date(t);
    return `<time datetime="${d.toISOString().slice(0,10)}">${d.getUTCMonth()+1}.${d.getUTCDate()} (${'일월화수목금토'[d.getUTCDay()]})</time>`;
  };
  const markers={registration:'application',renewal:'refresh',qualifying:'qualifiers',payment:'wallet',survey:'promotion',extraPayment:id==='lowerFees'?'chair':'promotion',confirmed:'credits'};
  const rows=events.map(({start,end,tone,title,text})=>{
    // The overview already owns the two first-round payment links.
    const anchor=id==='upperFees'&&feeAudience[tone]?'':` id="${scheduleTarget(id,tone)}"`;
    const marker=`<span class="milestoneMark">${icon(markers[tone])}</span>`;
    return `<div class="${tone}"${anchor}><dt>${marker}${title}<span class="milestoneDate"> ${full(start)}${start===end?'':' – '+full(end)}</span></dt><dd>${text}</dd></div>`;
  }).join('');
  return `<dl class="milestones">${rows}</dl>`;
}
function phaseSchedule(list,deadline,id){
  const day=86400000,weekdays='일월화수목금토';
  const events=scheduleEvents(list);
  const first=events[0].start,last=events[events.length-1].end;
  const date=t=>new Date(t);
  const month=t=>date(t).getUTCFullYear()+'년 '+(date(t).getUTCMonth()+1)+'월';
  const months=month(first)===month(last)?month(first):month(first)+' – '+month(last);
  let weeks='';
  for(let sun=first-date(first).getUTCDay()*day;!previewCalendar&&sun<=last;sun+=day*7){
    const dates=Array.from(weekdays,(_,i)=>{
      const t=sun+i*day,d=date(t),n=d.getUTCDate(),m=d.getUTCMonth()+1;
      const cls=t<first||t>last?'outside':!i||(m===12&&n===25)||(m===1&&n===1)?'holiday':i===6?'saturday':'';
      const label=n===1?m+'월 1일':t===first?m+'/'+n:n;
      const classes=n===1||t===first?(cls+' monthDate').trim():cls;
      return `<time datetime="${d.toISOString().slice(0,10)}" class="${classes}">${label}</time>`;
    });
    const bars=events.map(({start,end,tone,label})=>{
      const a=Math.max(0,(start-sun)/day),b=Math.min(6,(end-sun)/day);
      if(a>b)return '';
      const when=t=>(date(t).getUTCMonth()+1)+'월 '+date(t).getUTCDate()+'일';
      const period=start===end?when(start):when(start)+'부터 '+when(end)+'까지';
      const audience=feeAudience[tone]?feeAudience[tone]+', ':'';
      return `<button type="button" class="calendarPeriod ${tone} start${a+1} span${b-a+1}" data-act="go-${scheduleTarget(id,tone)}" aria-label="${audience}${label} 상세 안내, ${period}">${label}</button>`;
    });
    weeks+='<div>'+dates.join('')+bars.join('')+'</div>';
  }
  // The promotion signup runs alongside payment. Keep dates unique in the compact strip.
  const calendar=previewCalendar?dateLine(events.filter(e=>e.tone!=='survey'),id,months,deadline):
    `<div class="weekGrid" role="group" aria-label="${months} ${deadline} 일정"><div aria-hidden="true">${Array.from(weekdays,d=>'<span>'+d+'</span>').join('')}</div>${weeks}</div>`;
  return `<div class="phaseSchedule" id="${id}">
    <div class="lineHeader"><h3 class="calendarMonth">${icon('date')}${months}</h3><time class="calendarToday"></time></div>
    ${calendar}
    <div class="closingTime">${icon('date')}<span>마감 시간은 각 기간별 <span><b>23:59</b>까지</span> <span>(한국 시간)</span></span></div>
    ${milestones(events,id)}
  </div>`;
}
function paymentGuideLink(){
  return `<button class="feeLink" data-act="go-feeSchedule">참가비 입금 대상 · 일정 · 방법 ${icon('right')}</button>`;
}
function facts(list){
  return '<dl class="facts">'+list.map(([a,b,symbol])=>'<div><dt>'+(symbol?icon(symbol):'')+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
}
function detailHeading([,number,title,dates],pictogram,period=dates){
  return `<div class="detailHeading">
    <h2 class="guideTitle">${icon(pictogram)}${title}</h2>
    <div class="phasePeriod"><span>PHASE ${number}</span>${period}</div>
  </div>`;
}
function phaseHead(key,title,period,pictogram){
  return `<div class="phaseHead guidePhase">
    <span>${key}</span><div><h2>${icon(pictogram)}${title}</h2></div>
    <small>${period}</small>
  </div>`;
}
function jumpTab(label,tab,section){
  return '<button class="toTab" data-tab="'+tab+'"'+(section?' data-section="'+section+'"':'')+'>'+label+icon('right')+'</button>';
}
function rosterLinks(){
  const links=Object.entries(sports).map(([key,name])=>
    `<button data-tab="final" data-sport="${key}">${name} 부문 본선 명단 보기 ${icon('right')}</button>`
  ).join('');
  return `<div class="calendarLinks rosterLinks">${links}</div>`;
}
function courseLinks(){
  const label='통합 온라인 예선',action='과제곡 · 랭킹';
  const games=Object.entries(sports).map(([key,name])=>{
    const division=name+' 부문';
    const links=['md','pg'].map(group=>
      `<button data-tab="qual" data-course="${key}" data-group="${group}" class="${group}" aria-label="${division} ${titles[group]} ${label} ${action}"><span class="courseLabel"><span>${titles[group]} <strong>${label}</strong></span> <span class="courseAction">${action}</span></span>${icon('right')}</button>`
    ).join('');
    return `<div><div class="courseLinksHead">
      <strong>${division}</strong> <b>${scoreScales[key]}</b>
      <span class="courseMode">${icon('play')}${courseMode(key)} 모드 · ${courseTotal(key)}</span>
    </div>${links}</div>`;
  }).join('');
  return `<div class="courseLinks" role="group" aria-label="종목별 ${label} ${action}">${games}</div>`;
}
const {capacity:gpcSeats,slotPlan,promotions}=leaguePlan;
function slotStrip(k){
  const {cut,total,from}=slotPlan(k);
  const note=from?titles[from]+' 1~'+promotions+'위에게 당일 승격 '+promotions+'석 배정':'전 좌석 사전 선발';
  return '<div class="slotStrip '+k+'" role="img" aria-label="'+titles[k]+' '+total+'석, 사전 선발 '+cut+'명. '+note+'">'+
    '<i></i>'.repeat(cut)+'<i class="openSlot"></i>'.repeat(total-cut)+'</div>';
}
function routeConnector(split=false){
  const path=split?'M0 24H4C19 24 14 0 31 0H40M4 24C19 24 14 48 31 48H40':'M0 24H40';
  return '<svg class="routeLine" aria-hidden="true" viewBox="0 0 40 48" preserveAspectRatio="none">'+
    '<path vector-effect="non-scaling-stroke" d="'+path+'"/></svg>';
}
function routeDeadline(compact=false){
  const condition=compact?'미입금 시':'각 마감일 23:59(한국 시간)까지 입금하지 않으면';
  return `<div class="routeDeadline" role="note">※ ${condition} <strong>해당 종목의 참가 신청이 취소됩니다.</strong></div>`;
}
function routeFees(id,compact=false){
  const [start,end,extra]=feeWindows[id];
  const group=feeLeagueNames(feeGroups[id].leagues);
  const upper=id==='upperFees';
  const pool=upper?titles.md:titles.pg;
  const entrants=upper?['챌린저 직행자',pool+' 예선 참가자']:[pool+' 본선 진출자'];
  const shortEntrants=upper?['챌린저 직행',pool+' 예선']:[pool+' 진출자'];
  const dateLink=(key,date,labels,shortLabels)=>
    `<button type="button" class="routePayDate" data-act="go-${id}-${key}" aria-label="${labels.join(', ')} 입금 안내, ${date}">
      <span>${(compact?labels:shortLabels).join('<br>')}</span><b>${date}</b>
    </button>`;
  return `<div class="routeFees ${id}" role="group" aria-label="${group} 참가비 입금">
    <div class="routePayTitle">참가비 입금${compact?'<span>마감일 23:59 (한국 시간)</span>':''}</div>
    ${dateLink('payment',feeDate(start,end),entrants,shortEntrants)}
    ${dateLink('extraPayment',feeDate(extra),['공석 충원 안내를 받은 선수'],['공석 충원 대상자'])}
    ${compact?routeDeadline(true):''}
  </div>`;
}
function phaseJump([id,n,label,date]){
  const action=id==='venue'?'본선 안내':'달력 보기';
  const description=id==='apply'
    ?entryWindows.map(([title,start,end])=>title+' '+feeDate(start,end)).join(', ')
    :label+' '+date;
  return `<button type="button" class="phaseJump" data-act="go-${id}" aria-label="${description} ${action}">
    <b>${n}</b><span>${label}<small>${date}<em>${action}${icon('right')}</em></small></span>
  </button>`;
}
const phaseSummaries={
  apply:['레이팅 · 볼포스 순위로','예선 구간을 정합니다.'],
  online:['구간별 예선 순위로','본선 리그를 배정합니다.'],
  venue:[`${Object.keys(gpcSeats).length}개 리그로`,'오프라인 본선을 진행합니다.']
};
function phaseSummary(id){
  const [lead,detail]=phaseSummaries[id];
  return `<div class="phaseSummary"><b>${lead}</b> ${detail}</div>`;
}
function slotKey(){
  return `<div class="slotKey" role="group" aria-label="오프라인 본선 정원">
    <span>사전 선발 <strong>${leaguePlan.direct}명</strong></span>
    <span>당일 승격 <strong>${leaguePlan.reserved}석</strong></span>
  </div>`;
}
function qualificationPools(routes,prefix){
  return routes.filter(({group})=>group!=='ch').map(({group,course,leagues})=>
    `<div class="qualStep ${group}" role="group" aria-labelledby="${prefix}-${group}">
      <span class="qualLabel" id="${prefix}-${group}"><b>${course}</b> 통합 온라인 예선</span>
      ${leagues.map(([key,place])=>
        `<div class="${key}"><small>${place}</small><b>${titles[key]}</b> 진출</div>`).join('')}
    </div>`).join('');
}
function seedSteps(routes){
  return routes.map(({group,rank,count,course,mode})=>
    `<div class="seedStep ${group}">
      <div><b>${rank}</b><small>${count}</small></div>
      <div><b>${course}</b><small>${mode}</small></div>
    </div>`).join('');
}
function routeTimeline(routes){
  const seats=routes.flatMap(({leagues})=>leagues).map(([key])=>
    `<div class="seatStep ${key}"><b>${titles[key]}</b>${slotStrip(key)}<strong>${gpcSeats[key]}석</strong></div>`).join('');
  return `<ol class="routeTimeline" aria-label="대회 진행 순서">
    <li>
      ${phaseJump(phaseIndex[0])}
      ${phaseSummary('apply')}
      <div class="seedSteps" id="routes">
        <div class="pathHead"><span>레이팅 · 볼포스 순위</span><span>예선 구간</span></div>
        ${seedSteps(routes)}
      </div>
      ${routeFees('upperFees',true)}
    </li>
    <li>
      ${phaseJump(phaseIndex[1])}
      ${phaseSummary('online')}
      <div class="qualSteps">${qualificationPools(routes,'qualPool')}</div>
      ${routeFees('lowerFees',true)}
    </li>
    <li>
      ${phaseJump(phaseIndex[2])}
      ${phaseSummary('venue')}
      ${slotKey()}
      <div class="seatSteps">${seats}</div>
    </li>
  </ol>`;
}
function leagueRoutes(){
  const {ch,ma,di,pl,go}=leaguePlan.seats;
  const upper=ch+ma+di;
  return [
    {group:'ch',rank:`1 – ${ch}위`,count:'초청 선수 포함',course:titles.ch+' 직행',mode:'온라인 예선 면제',
      leagues:[['ch','직행']]},
    {group:'md',rank:`${ch+1} – ${upper}위`,count:`예선 ${ma+di}명`,course:titles.md,mode:'통합 온라인 예선 대상',
      leagues:[['ma',`1–${ma}위`],['di',`${ma+1}–${ma+di}위`]],fees:'upperFees'},
    {group:'pg',rank:`${upper+1}위 이후`,count:'누구나 예선 참가 가능',course:titles.pg,mode:'통합 온라인 예선 대상',
      leagues:[['pl',`1–${pl}위`],['go',`${pl+1}–${pl+go}위`]],fees:'lowerFees'}
  ];
}
function eventMap(compact=false){
  const routes=leagueRoutes();
  const schedule=body=>`<figure class="eventMap" id="schedule" aria-label="종목별 대회 진행 순서와 참가비 입금 일정, 본선 진출 기준">
    <figcaption><h2 class="guideTitle">${icon('date')}전체 일정표</h2></figcaption>
    <div class="scheduleBody">${body}</div>
    <button type="button" class="btn primary scheduleDetails" data-tab="details">세부 안내사항 ${icon('right')}</button>
  </figure>`;
  if(compact)return schedule(routeTimeline(routes));
  const phases=phaseIndex.map(phase=>'<li>'+phaseJump(phase)+'</li>').join('');
  const rows=routes.map(({group,rank,count,course,mode,leagues,fees})=>
    `<div class="pathRow ${group}">
      <div class="seedRank"><b>${rank}</b><small>${count}</small></div>
      <div class="course">${routeConnector()}<b>${course}</b> <small>${mode}</small></div>
      <div class="destinations">${routeConnector(leagues.length>1)}${leagues.map(([k,place])=>
        `<div><span>${place}</span><b class="${k}">${titles[k]}</b><strong>${gpcSeats[k]}석</strong>${slotStrip(k)}</div>`).join('')}</div>
    </div>${fees?routeFees(fees):''}`).join('');
  return schedule(`
    <ol class="phaseTrack">${phases}</ol>
    <div class="routeMap" id="routes">
      <div class="pathHead">${phaseIndex.map(([id])=>phaseSummary(id)).join('')}</div>
      <div class="routePaths">
        ${rows}
        ${routeDeadline()}
        ${slotKey()}
      </div>
    </div>`);
}
function venueLadder(){
  const order=Object.keys(gpcSeats).reverse();
  const rungs=order.map(k=>{
    const {from:prev,total,cut}=slotPlan(k);
    const incoming=prev?`<span>＋</span><span class="${prev}">${titles[prev]} 1~${promotions}위</span>`:'';
    const label=`<button type="button" class="ruleJump" data-act="go-rounds-${k}" aria-label="${titles[k]} 경기 방식 보기">${titles[k]}</button>`;
    return `<li class="${k}">
      <b><small>경기 순서</small>${label}${broadcastLabel(k)}</b>
      <div class="qualifiers"><small>출전 선수</small>사전 선발 ${cut}명 ${incoming}</div>
      <strong><small>정원</small>${total}석</strong>
      <time><small>엔트리 마감</small>${times[k][0]}</time>
      <span><small>경기 시간</small>${times[k][1]}</span>
    </li>`;
  }).join('');
  return `<figure class="venueLadder" id="matchTimes" aria-label="리그별 경기 시간과 중계 여부, 승격 순서">
    <div><span>경기 순서</span><span>출전 선수</span><span>정원</span><span>엔트리 마감</span><span>경기 시간</span></div>
    <ol>${rungs}</ol>
  </figure>`;
}
const designatedLevels=Array.from({length:9},(_,i)=>'18.'+i);
const designatedRange=designatedLevels[0]+'~'+designatedLevels.at(-1);
const songsPerLevel=15;
function sdvxDrawScope(){
  return `<strong>${designatedRange}</strong>은 세부 레벨별로 <strong>${songsPerLevel}곡</strong>이 대상입니다.<br>
    <strong>18.9 이상</strong>은 해당 레벨의 <strong>전곡</strong>이 대상입니다.`;
}
function finalSongsLink(){
  return `<button class="toTab ruleJump" data-act="go-finalSongs">레벨별 본선 과제곡 보기 ${icon('right')}</button>`;
}
function finalSongsGuide(){
  // Only the organiser's shortlists get tabs, in ascending in-game level order.
  const pools=designatedLevels.map(level=>sdvxFinalPools.find(p=>p.band===level)).filter(Boolean);
  const title=`<h4 class="ruleTopic" id="finalSongs">${icon('songs')}SOUND VOLTEX 부문 오프라인 본선 과제곡</h4>
    <strong class="poolHeading">Lv. ${designatedRange} · 세부 레벨별 ${songsPerLevel}곡</strong>`;
  if(!pools.length&&!window.gpcPreview){
    return title+'<p>지정곡은 추후 공개합니다.</p>';
  }
  const note=pools.length?'':'<p class="poolNotice"><b>공개 예정</b>지정곡은 추후 공개합니다.</p>';
  if(!pools.length){
    for(const band of designatedLevels){
      pools.push({band,songs:Array.from({length:songsPerLevel},()=>({level:band}))});
    }
  }
  const choices=pools.map(({band,songs},index)=>{
    const id='final-band-'+index;
    const label='Lv. '+esc(band);
    const cards=songs.map((song,i)=>`<li class="finalTrack" data-track-index="${i}">${trackContent(song,i,'sdvx')}</li>`).join('');
    return `<input type="radio" name="finalBand" id="${id}" aria-controls="${id}-list"${index===0?' checked':''}>
      <label for="${id}">${label}</label>
      <ol id="${id}-list" aria-label="${label} 본선 과제곡 ${songs.length}곡">${cards}</ol>`;
  }).join('');
  return `${title}${note}
    <div class="finalPools" role="group" aria-labelledby="finalSongs">
      ${choices}
    </div>`;
}
function roundCards(rules){
  // Round, entrants, groups, songs. Unconfirmed selection details stay out of the public data.
  const lowerRounds=[['32강',32,4,1],['결승',8,1,2]];
  const rounds={
    go:lowerRounds,
    pl:lowerRounds,
    di:lowerRounds,
    ma:[['32강',32,8,1],['준결승',8,2,2],['결승',4,1,2]],
    ch:[['16강',16,4,2],['8강',8,2,2],['준결승',4,1,4],['결승',2,1,3]]
  };
  return Object.entries(rounds).map(([league,stages])=>{
    const next=Object.keys(gpcSeats).find(k=>slotPlan(k).from===league);
    const rows=stages.map(([round,count,groups,songs],i)=>{
      const [sdvx='???',mai='???',select='???',maiSelect=select]=rules?.[league]?.[round]??[];
      let result='결승에서 <b>우승자와 준우승자</b>를 가립니다.';
      if(stages[i+1]){
        const [name,advance]=stages[i+1];
        const perGroup=advance/groups;
        const ranks=perGroup===1?'1위':perGroup===2?'1위와 2위':`1~${perGroup}위`;
        result=groups===1
          ? `<span>${round} <b>${ranks}</b>가</span> <span><b>${name}</b>에 진출합니다.</span>`
          : `<span>각 조 <b>${ranks}</b>,</span> <span>총 <b>${advance}명</b>이 <b>${name}</b>에 진출합니다.</span>`;
      }else if(next){
        result=`<span>결승 <b>1~${promotions}위</b>는</span> <span><b class="${next}">${titles[next]}</b>로 승격합니다.</span>`;
      }
      return `<div class="roundRow" role="row">
        <div role="rowheader"><b>${round} <em>${songs}곡</em></b><small>${groups===1?count+'명 출전':count/groups+'명씩 '+groups+'개 조'}</small></div>
        <div role="cell"><b>${sdvx}</b><small>${select}</small></div>
        <div role="cell"><b>${mai}</b><small>${maiSelect}</small></div>
        <div role="cell" class="advanceRule">${result}</div>
      </div>`;
    }).join('');
    return `<div class="roundCard ${league}" id="rounds-${league}">
      <div class="roundTitle"><h5 id="title-${league}">${titles[league]}</h5><span>${times[league][1]}</span></div>
      <div role="table" aria-labelledby="title-${league}">
        <div role="row" class="roundLabels"><span role="columnheader">라운드 · 곡 수</span><span role="columnheader">SOUND VOLTEX<small>레벨 · 선곡 방식</small></span><span role="columnheader">maimai DX<small>보면상수 · 선곡 방식</small></span><span role="columnheader">진출 기준</span></div>
        ${rows}
      </div>
    </div>`;
  }).join('');
}
function hasRoundPreview(){
  return !!(window.gpcPreview||window.gpcEmptyBoard)&&typeof previewMatchRules==='function';
}
function finalTieRules(){
  return `<h4 class="ruleTopic" id="finalTies">${icon('podium')}오프라인 본선 순위 결정 기준</h4>
    <div class="roundScoring">
      <p><strong>각 라운드의 곡별 점수를 합산해 <em>총점이 높은 순으로</em> 순위를 정합니다.</strong></p>
      <ul aria-label="종목별 곡당 채점 기준">${Object.entries(sports).map(([key,name])=>
        `<li>${name} <strong>${scoreScales[key]}</strong></li>`).join('')}</ul>
    </div>
    <h5 class="tieHeading">총점이 같을 때만 아래 기준을 적용합니다.</h5>
    <dl class="tieCriteria">
      <div><dt>SOUND VOLTEX 부문</dt>
        <dd>EX SCORE가 높은 선수가 앞섭니다. <span>S-CRITICAL을 켜지 않으면 EX SCORE는 0점으로 처리합니다.</span></dd></div>
      <div><dt>maimai DX 부문</dt>
        <dd>DX SCORE가 높은 선수가 앞섭니다.</dd></div>
    </dl>`;
}
const finalistShirt='<strong>챌린저 리그 8강 진출자</strong>에게만 선수 티셔츠와 별도로 <strong>파이널리스트 티셔츠</strong>를 지급합니다.';
function venueAddress(){
  return `<strong>${icon('pin')}광주 게임플라자</strong> <span>전남광주통합특별시 동구 충장로안길 6</span>`;
}
function venueNotes(){
  const promotion=`골드~마스터 리그 <strong>1~${promotions}위</strong>는 승격 신청과 관계없이 상위 리그에 자동 진출합니다. 현장 엔트리를 다시 할 필요는 없습니다.`;
  if(previewLayout)return `<dl class="venueNotes">
    <div><dt>${icon('clock')}엔트리 마감</dt><dd>출전 리그 경기 시작 <strong>30분 전</strong></dd></div>
    <div><dt>${icon('parcel')}현장 수령</dt><dd><strong>기존안</strong> · 선수 티셔츠 1장과 명찰 지급, 배송비 5,000원 환급<br><strong>추가안</strong> · 참가자 명찰 현장 지급</dd></div>
    <div><dt>${icon('medal')}시상 · 승격</dt><dd>리그별 상위 입상자에게 <strong>상패</strong> 증정 예정<br>${finalistShirt}<br>${promotion}</dd></div>
  </dl>`;
  return `<h3>${icon('medal')}현장 엔트리 · 시상 · 승격 안내</h3>
    <p class="lead">본선 진출이 확정된 선수분들은 출전 리그의 <strong>엔트리 마감</strong> 시각(경기 시작 <strong>30분 전</strong>)까지 현장 엔트리를 마쳐 주세요.<br>
      <strong>기존안</strong>을 선택하신 분께는 선수 티셔츠 1장과 참가자 명찰을 드리고 배송비 5,000원을 돌려드립니다.<br><strong>추가안</strong>을 선택하신 분께는 현장에서 참가자 명찰을 드립니다.</p>
    <p class="lead">각 리그 상위 입상자에게는 <strong>상패</strong>를 증정할 예정입니다.<br>
      ${finalistShirt}<br>
      ${promotion}</p>`;
}
function feeSummaryDates(){
  const periodLabel='입금 기간',vacancyLabel='공석 충원 입금';
  const benefitNote='(특전 수령 희망 시)';
  const optional=(name,highlight)=>name+' '+(highlight?'<em>'+benefitNote+'</em>':benefitNote);
  const row=(id,context)=>{
    const leagues=feeGroups[id].leagues;
    const recipients=highlight=>id==='upperFees' ? [
      feeLeagueNames(leagues.slice(0,1),highlight)+' 리그 진출자',
      feeLeagueNames(leagues.slice(1),highlight)+' 통합 온라인 예선 진출자'
    ] : [
      feeLeagueNames(leagues,highlight)+' 리그 오프라인 본선 진출자',
      '골드리그 예비 등록 희망자',
      optional('본선 미진출자',highlight),
      optional('참가 취소자',highlight)
    ];
    const [start,end,extra]=feeWindows[id];
    const period=feeDate(start,end),vacancy=feeDate(extra);
    return `<button type="button" class="feeFlow" data-act="go-${id}"
      aria-label="${context}. ${recipients(false).join(', ')}. ${periodLabel} ${period}, 공석 충원 안내를 받은 선수만 ${vacancy}. 달력 보기">
      <span class="feeGroup"><small>${context}</small>${recipients(true).map(line=>'<span>'+line+'</span>').join('')}</span>
      <span class="feePoint" id="${id}-payment" data-rule="deadlineRule"><small>${periodLabel}</small>${period}</span>
      <span class="feePoint" id="${id}-extraPayment" data-rule="extraRule"><small>${vacancyLabel}</small>${vacancy}</span>
      ${icon('right')}
    </button>`;
  };
  return `<div class="feeMatrix">
    <div class="feeColumns" aria-hidden="true"><span>입금 대상</span><span>${periodLabel}</span><span>${vacancyLabel}</span></div>
    ${row('upperFees','볼포스 · 레이팅 갱신 마감 후')}
    ${row('lowerFees','통합 온라인 예선 갱신 마감 후')}
  </div>`;
}
const playerPerks=[
  ['shirt','선수','티셔츠 1장'],['nameTag','참가자','명찰'],['credits','스태프롤','닉네임 기재']
];
function feeGuide(){
  const fee=35000,shipping=5000,entryOnly=20000;
  const refundLimit='특전 제작이 시작되면 <strong>단순 변심에 따른 환불이 제한됩니다.</strong>';
  const won=price=>price.toLocaleString('en-US')+'원';
  const intro=`입금 시기마다 대상자가 다릅니다.<br><button type="button" class="feeScheduleLink" data-act="go-feeSchedule"><span><strong>대상별 입금 일정</strong>에 맞춰 구글폼을 안내합니다.</span>${icon('right')}</button>`;
  const registration=`<button type="button" class="feeHowLink" data-act="go-upperFees-registration"><span>${feeDate(entryStart,entryEnd)}</span>참가 신청 방법 보기 ${icon('right')}</button>`;
  const perks=(option,items)=>`<div class="feePerks">
      <h3>${icon('gift')}선수 특전</h3>
      <ul aria-label="${option} 선수 특전">
        ${items.map(([symbol,label,item])=>`<li>${icon(symbol)}${label} ${item}</li>`).join('')}
      </ul>
    </div>`;
  const changes=`<li class="feeChanges" id="afterPayment">
      <div class="feeHeading"><h3>${icon('receipt')}참가 취소 및 환불</h3><small>입금 전 확인</small></div>
      <dl class="feeNotes">
        <div>
          <dt>취소 · 변경 신청</dt>
          <dd>GPC Discord의 <strong>‘문의’ 탭</strong>에서 참가 취소나 신청 정보 변경을 요청해 주세요.</dd>
        </div>
        <div id="refundTerms">
          <dt>환불 조건</dt>
          <dd><strong>기존안 선택 시</strong> ${refundLimit}</dd>
        </div>
        <div>
          <dt>취소 후 명단 표시</dt>
          <dd>입금 후 참가를 취소하면 해당 종목 순위에서 제외됩니다. 본선 명단에서는 <strong>‘본선 미참여’ 탭에만 표시됩니다.</strong></dd>
        </div>
      </dl>
    </li>`;
  const transfer=`<p class="feeTransfer">기존 참가 신청은 유효합니다. 입금 시기에 맞춰 GPC Discord에서 구글폼을 안내합니다.<br>
    <b>구글폼에서 <strong>종목별 참가비를 선택</strong>한 뒤 참가 신청서에 적은 <strong>입금자명</strong>으로 송금해 주세요.</b></p>`;
  const missed=`<div id="deadlineRule"><dt>참가비 미납 시</dt><dd>필수 입금 대상자가 기한을 넘기면 해당 종목의 참가 신청이 취소되고 해당 종목 순위에서 제외됩니다.</dd></div>`;
  const vacancy=`<div id="extraRule"><dt>공석 충원</dt><dd>공석 충원일에는 GPC Discord에서 개별 안내를 받은 미입금자만 입금해 주세요.</dd></div>`;
  const schedule=`<li class="feeSchedule" id="feeSchedule">
      <div class="feeHeading"><h3>${icon('paymentDate')}대상별 입금 일정</h3><small>각 마감일 23:59 (한국 시간)</small></div>
      <div>
        ${feeSummaryDates()}
        <dl class="feeNotes">${vacancy}${missed}</dl>
        ${transfer}
      </div>
    </li>`;
  const delivery=`<div class="feeCollection">
      <h3>${icon('parcel')}티셔츠 · 명찰 수령 방법</h3>
      <div class="feeDelivery">
        <div>${feeDate(venueStart,venueEnd)} 현장 수령<strong>배송비 ${won(shipping)} 환급</strong></div>
        <div>현장 미수령 · 불참 · 참가 취소<strong>신청서 주소로 택배 발송</strong></div>
      </div>
    </div>`;
  return `<section id="fees">
    <h2 class="guideTitle">${icon('ticket')}참가비 · 특전 안내</h2>
    <p class="feeIntro"><span>종목별로 <strong>한 가지</strong>를 선택해 주세요.</span></p>
    <div class="feeGuide feeSummary">
      <div class="feeBill">
        <div class="feeShortcuts" role="group" aria-label="참가비 선택지별 상세 안내">
          <button type="button" class="phaseJump" data-act="go-feeExisting">
            <span>기존안 · 티셔츠 포함 ${icon('right')}</span>
            <strong>${won(fee)}</strong>
            <span>+ 배송비 ${won(shipping)}</span>
          </button>
          <button type="button" class="phaseJump" data-act="go-feeAdded">
            <span>추가안 · 티셔츠 제외 ${icon('right')}</span>
            <strong>${won(entryOnly)}</strong>
            <span>본선 출전자 한정</span>
          </button>
        </div>
        <div id="feePerks" class="feeOptions">
          <div data-fee-option="existing" role="group" aria-labelledby="feeExisting">
            <div class="feeOptionHead">
              <div class="feeTotal"><h3 id="feeExisting">${icon('wallet')}기존안</h3><strong>${won(fee)}</strong></div>
              <div class="feeParts">
                <span>+ 배송비 <strong>${won(shipping)}</strong></span>
                <span>총 입금액 <strong>${won(fee+shipping)}</strong></span>
              </div>
              <p><strong>본선 미진출자 · 참가 취소자</strong>도 선택 가능</p>
            </div>
            ${perks('기존안',playerPerks)}
            ${delivery}
          </div>
          <div data-fee-option="added" role="group" aria-labelledby="feeAdded">
            <div class="feeOptionHead">
              <div class="feeTotal"><h3 id="feeAdded">${icon('wallet')}추가안</h3><strong>${won(entryOnly)}</strong></div>
              <div class="feeParts">
                <span><strong>티셔츠 제외</strong></span>
                <span>배송비 환급 없음</span>
              </div>
              <p><strong>오프라인 본선 출전자만</strong> 선택 가능</p>
            </div>
            ${perks('추가안',playerPerks.filter(([symbol])=>symbol!=='shirt'))}
            <div class="feeCollection">
              <h3>${icon('parcel')}참가자 명찰 수령 방법</h3>
              <div class="feeDelivery">
                <div>${feeDate(venueStart,venueEnd)} 현장 수령<strong>참가자 명찰 지급</strong></div>
                <div>현장 미수령 시<strong>택배 발송 없음</strong></div>
              </div>
            </div>
          </div>
        </div>
        <p class="feeFinalist">${finalistShirt}</p>
        <div class="feeStart"><p>${intro}</p>${registration}</div>
      </div>
      <ul class="feeTimeline" aria-label="입금 일정 및 참가 취소 안내">${schedule}${changes}</ul>
    </div>
  </section>`;
}
function eventGuide(compact=false){
  return eventMap(compact)+feeGuide();
}
function ruleFold(id,symbol,label,body){
  return `<details class="ruleFold" id="${id}" data-schedule="${id}">
    <summary><h3>${icon(symbol)}${label}</h3></summary>
    <div class="ruleBody">${body}</div>
  </details>`;
}
function scoreRules(){
  return ruleFold('scoreRules','qualifiers','동점 · 미제출 · 기록 인정 기준',`
    <dl class="ruleCases">
      <div><dt>${icon('clock')}동점</dt><dd>예선 최고 기록이 같으면 <strong>Discord에 높은 기록을 먼저 제출한 선수</strong>가 앞섭니다.</dd></div>
      <div><dt>${icon('fileMinus')}미제출 · 0점</dt><dd>기록이 없으면 0점입니다. 0점끼리는 <strong>볼포스 · 레이팅 순위</strong>로 정합니다.<br>마스터 · 다이아 예선에서는 기록을 제출하지 않아도 본선 리그를 배정받습니다.</dd></div>
      <div><dt>${icon('hourglass')}제출 마감</dt><dd><strong>제출 마감 시간 전까지 제출된 기록만</strong> 인정됩니다.</dd></div>
    </dl>`);
}
function qualifierPayment(){
  return `<div class="feeAudience"><b>필수 입금</b>${paymentRecipients('lowerFees')}</div>
    ${actionPath('플래티넘 · 골드 리그 본선 진출자 입금 절차',[
      ['podium','본선 진출','확인'],['message','구글폼에서','참가비 선택'],['receipt','기한 내','입금']
    ])}
    <div class="paymentNotes">
      <p>${icon('clock')}<span>기한 내에 입금하지 않으면 <strong>해당 종목의 참가 신청이 취소</strong>되고 <strong>해당 종목 순위에서 제외</strong>됩니다.</span></p>
      <p>${icon('fileMinus')}<span>참가비 입금 후 참가를 취소하면 예선 순위에서 제외되고, 오프라인 본선의 <strong>‘본선 미참여’ 탭에만</strong> 표시됩니다.</span></p>
    </div>
    <div class="optionalFee">
      <div class="feeAudience"><b>선택 입금</b><strong>본선 미진출자 · 참가 취소자</strong></div>
      <ul class="paymentPerks" aria-label="기존안 선수 특전">${pictogramItems(playerPerks)}</ul>
      <div class="paymentNotes">
        <p>${icon('gift')}<span>특전을 원하시면 구글폼에서 <strong>기존안</strong>을 선택해 주세요. 티셔츠와 명찰은 신청서 주소로 보내드립니다.</span></p>
        <p>${icon('clock')}<span>선택 입금 대상자도 최종 입금 기한까지 입금하지 않으면 <strong>해당 종목 예선 순위에서 제외</strong>됩니다.</span></p>
        <p>${icon('chair')}<span>골드리그 본선 미진출자 중 <strong>참가비 입금과 승격 신청을 모두 마친 선수만</strong> 예선 순위에 따라 예비 명단에 등록됩니다.</span></p>
        <p>${icon('fileMinus')}<span>본선 미참여 의사를 밝혔거나 참가를 취소한 선수는 <strong>골드리그 예비 명단에서 제외</strong>됩니다.</span></p>
      </div>
    </div>
    <div class="calendarLinks">${paymentGuideLink()}<button data-act="go-feePerks">선수 특전 보기 ${icon('right')}</button></div>`;
}
function promotionSignup(extraPaymentDay){
  const allocationDay=new Date(Date.parse(extraPaymentDay)+86400000).toISOString().slice(0,10);
  return `<div class="surveyAudience"><strong>신청 대상</strong>
      <ul><li>${feeLeagueNames(['ma','di','pl','go'],true)} 리그 본선 진출자</li><li>골드리그 예비 등록 희망자</li></ul>
    </div>
    <strong>상위 리그 승격이나 예비 등록을 원하는 선수</strong>는 GPC Discord에서 종목별로 신청해 주세요.
    <div class="reserveNote">${icon('guide')}<span>미희망하는 본선 진출자는 현재 리그에 남습니다.</span></div>
    ${actionPath('상위 리그 승격 절차',[
      ['message','종목별','승격 신청'],['chair','상위 리그','공석 발생'],['promotion','예선 순위대로','자동 승격']
    ])}
    <strong>${feeDate(allocationDay)}부터</strong> 공석은 <strong>바로 아래 리그</strong>에서 입금을 마친 승격 신청자 중 예선 순위가 높은 선수부터 채웁니다.
    <div class="reserveNote">${icon('chair')}<span>예비 선수도 <strong>골드 리그에 진출하려면 승격을 신청해야 합니다.</strong> 골드 리그 공석은 예비 순번대로 채웁니다.</span></div>`;
}
function pictogramItems(items){
  return items.map(([symbol,label,detail])=>
    `<li>${icon(symbol)}<span>${label} <b>${detail}</b></span></li>`).join('');
}
function actionPath(label,steps){
  return `<ol class="actionPath" aria-label="${label}">${pictogramItems(steps)}</ol>`;
}
function ratingRoutes(){
  return `<figure class="ratingRoutes">
    <figcaption>${icon('podium')}갱신 마감 시 종목별 순위에 따른 배정</figcaption>
    ${seedSteps(leagueRoutes())}
  </figure>`;
}
function qualifyingInstructions(){
  return `<p class="lead" id="qualRules">레이팅 갱신 기간 종료 후 순위에 따라 배정된 구간에서 통합 온라인 예선을 진행합니다.<br>
      코스 기록은 <strong>예선 마감 전까지 여러 번 제출</strong>할 수 있습니다.<br>
      <strong>챌린저 리그는 예선이 면제됩니다.</strong></p>
    <div class="qualOutcomes">${qualificationPools(leagueRoutes(),'qualResult')}</div>
    ${actionPath('예선 기록 제출 절차',[
      ['songs','소속 구간','과제코스 확인'],['play','지정 모드로','코스 플레이'],['upload','GPC Discord','기록 제출']
    ])}
    <div class="poolNote" id="photoReview">${icon('imageCheck')}<span>
      각 종목의 <strong>곡별 점수</strong>를 입력하고, <strong>점수와 닉네임</strong>이 선명하게 보이는 <strong>코스 결과 사진</strong>을 첨부해 주세요.<br>
      기록 인정은 <strong>제출 시간</strong>을 기준으로 합니다.<br>
      검수 중에는 ‘갱신대기’로 표시되며 기존 순위와 점수는 유지됩니다.
    </span></div>
    ${courseLinks()}
    <div class="poolNote">${icon('promotion')}<span>예선 중 발생한 공석은 승격 희망자 중 <strong>예선 순위가 높은 선수부터</strong> 상위 리그로 진출합니다.</span></div>
    ${scoreRules()}`;
}
function paymentWarning(){
  return `<div class="paymentWarning">${icon('clock')}<span>기한 내에 입금하지 않으면 <strong>해당 종목의 참가 신청이 취소</strong>되고 해당 종목 순위에서 제외됩니다.</span></div>`;
}
function applicationSchedule(){
  const [upperStart,upperEnd,upperExtra]=feeWindows.upperFees;
  const ratingTie='※ <strong>볼포스 · 레이팅</strong>이 같을 경우, <span>최고 기록을 먼저 제출한 선수가 우선합니다.</span>';
  const unpaid=paymentWarning();
  return phaseSchedule([
    [entryStart,entryEnd,'registration','참가 신청','참가 신청',
      `신청 마감 변경　12월 29일 → <strong>${feeDate(entryEnd)} 23:59</strong><br>`+
      '레이팅 · 볼포스 제한 없이 <strong>누구나 신청 가능합니다.</strong><br>'+
      '두 종목에 모두 참가하려면 각 종목의 신청서를 제출해 주세요.'+
      `<div class="calendarLinks" id="applicationShortcuts">${applicationShortcuts()}</div>`],
    [updateStart,feeGroups.upperFees.deadline,'renewal',ratingUpdate,ratingUpdate,
      `갱신 기간 변경　12월 30일~1월 4일 → <strong>${feeDate(updateStart)}~${feeDate(feeGroups.upperFees.deadline)}</strong><br>`+
      '본인 확인을 위해 <strong>참가 신청서에 적은 Discord 계정</strong>을 사용해 주세요.'+
      actionPath('볼포스 · 레이팅 갱신 절차',[
        ['message','GPC Discord','접속'],['imageCheck','기록 · 인증 사진','첨부'],['upload','종목별','제출']
      ])+ratingRoutes()+
      `<small class="ratingTie" id="ratingRules">${ratingTie}</small>`+jumpTab('종목별 레이팅 · 볼포스 순위','rating')],
    [upperStart,upperEnd,'payment','참가비 입금','참가비 입금',
      paymentRecipients('upperFees')+
      actionPath('처음 선발된 선수의 입금 절차',[
        ['audience','처음 선발된','선수'],['message','구글폼에서','참가비 선택'],['receipt','기한 내','입금']
      ])+unpaid+`<div class="calendarLinks">${paymentGuideLink()}</div>`],
    [upperExtra,null,'extraPayment','공석 충원 입금','공석 충원 입금',
      '레이팅 갱신 기간 및 참가비 입금 기간 중 발생한 공석은 <strong>레이팅 순으로 자동 충원합니다.</strong><br>'+
      '공석 충원이 끝나면 <strong>종목별 예선 구간이 확정됩니다.</strong>'+
      actionPath('공석 충원 대상자의 입금 절차',[
        ['chair','Discord','개별 안내'],['message','구글폼에서','참가비 선택'],['receipt','기한 내','입금']
      ])+unpaid+`<small class="ratingTie">${ratingTie}</small>`]
  ],'신청 · '+ratingUpdate,'upperFees');
}
function onlineGuide(){
  const [first,last,extra]=feeWindows.lowerFees;
  return phaseSchedule([
    [qualStart,feeGroups.lowerFees.deadline,'qualifying','예선 기록 제출','예선 기록 제출',qualifyingInstructions()],
    [first,last,'payment','참가비 입금','참가비 입금',qualifierPayment()],
    [first,last,'survey','승격 신청','승격 신청',promotionSignup(extra)],
    [extra,null,'extraPayment','공석 충원 입금','공석 충원 입금',
      `<strong>${feeDate(last)}까지 승격을 신청한 미입금자 중 GPC Discord에서 공석 충원 안내를 받은 선수만</strong> 입금해 주세요.`+
      actionPath('공석 충원 대상자의 입금 절차',[
        ['podium','예선 순위대로','개별 안내'],['message','구글폼에서','참가비 선택'],['receipt','기한 내','입금']
      ])+
      `<div class="paymentWarning">${icon('clock')}<span>추가 입금은 <strong>${feeDate(extra)} 23:59(한국 시간)</strong>에 마감합니다.<br>이때까지 입금이 확인된 선수의 승격 및 예비 순번은 <strong>입금 순서와 관계없이 예선 순위로</strong> 정합니다.</span></div>`],
    [rosterDay,null,'confirmed',rosterLabel,rosterLabel,
      '종목별 오프라인 본선 출전 명단과 예비 순번을 확인해 주세요.'+rosterLinks()+
      `<div class="reserveNote">${icon('clock')}<span>본선 명단 발표 후에도 운영진이 충원을 마감할 때까지 <strong>승격 희망자를 대상으로</strong> 공석을 채웁니다.</span></div>`]
  ],'예선 제출','lowerFees');
}
function eventPhases(){
  return `
  <section id="apply">
    ${detailHeading(phaseIndex[0],'application')}
    ${applicationSchedule()}
  </section>
  <section id="online">
    ${detailHeading(phaseIndex[1],'qualifiers','2027. 01. 08 – 01. 20')}
    ${onlineGuide()}
  </section>
  <section id="venue">
    ${detailHeading(phaseIndex[2],'trophy','2027. 02. 20 – 02. 21')}
    <div class="dates"><div><small>DAY 1　02. 20 (토)</small>SOUND VOLTEX</div><div><small>DAY 2　02. 21 (일)</small>maimai DX</div></div>
    <div class="venueAddress" role="group" aria-label="개최 장소">${venueAddress()}</div>
    ${venueNotes()}
    ${venueLadder()}
    ${jumpTab('종목별 본선 참가자 확인','final')}
    <section id="matchRules">
      <h3>${icon('ruleBook')}경기 세부 규칙</h3>
      ${finalTieRules()}
      <h4 class="ruleTopic">${icon('songs')}종목별 선곡 기준</h4>
      <dl class="songCriteria">
        <div>
          <dt>SOUND VOLTEX 부문</dt>
          <dd>SOUND VOLTEX∇ <time datetime="2026-12-31">2026년 12월 31일까지</time> 업데이트된 곡으로 구성되며,<br><strong>SOUND VOLTEX∇ 버전에 표기된 레벨</strong>을 기준으로 진행합니다.
            ${hasRoundPreview()?'<br>':'<p>'+sdvxDrawScope()+'</p>'}
            ${finalSongsLink()}</dd>
        </div>
        <div>
          <dt>maimai DX 부문</dt>
          <dd>CiRCLE PLUS 버전에 수록된 곡으로 구성되며,<br><strong>CiRCLE PLUS 버전 보면상수</strong>를 기준으로 진행합니다.</dd>
        </div>
      </dl>
      <div class="matchRules">
        <h4 class="ruleTopic" id="leagueRounds">${icon('bracket')}리그별 경기 방식</h4>
        <ul class="roundEquipment" aria-label="리그별 사용 기기">
          <li><span>골드~다이아</span> <abbr aria-label="${sports.sdvx}">SDVX</abbr> 발키리 모델 8대 · ${sports.maimai} 4조</li>
          <li><span>마스터~챌린저</span> <abbr aria-label="${sports.sdvx}">SDVX</abbr> 발키리 모델 4대 · ${sports.maimai} 2조</li>
        </ul>
        <p class="poolNotice"><b>리그별 난이도 · 선곡 방식</b> <span>오프라인 본선 참가자의 실력대에 맞춰 종목별 난이도와 라운드별 선곡 방식을 정할 예정입니다.</span></p>
        ${hasRoundPreview()?previewMatchRules():roundCards()}
      </div>
      ${finalSongsGuide()}
    </section>
  </section>
`;
}
function seatMap({day,seats}){
  const x=seats.map(s=>s.x),y=seats.map(s=>s.y);
  const left=Math.min(...x),top=Math.min(...y),columns=Math.max(...x)-left+1;
  const width=Math.max(38,12+Math.max(...seats.map(s=>s.label.replace(/[가-힣]/g,"XX").length))*8);
  const labels=seats.map(s=>`<li style="grid-column:${s.x-left+1};grid-row:${s.y-top+1}">${esc(s.label)}</li>`).join('');
  return `<div class="seatViewport" role="region" tabindex="0" aria-label="DAY ${day} 후원석 배치도">
    <div class="seatLayout" style="--cols:${columns};--seat-width:${width}px">
      <div class="seatStage">무대</div>
      <ol aria-label="후원석 번호">${labels}</ol>
    </div>
  </div>`;
}
function supportGuide(){
  const maps=window.gpcSponsorSeats||[];
  if(maps.length){
    const dayLabel=day=>day===1?'02. 20 (토) · SOUND VOLTEX':'02. 21 (일) · maimai DX';
    return `<section class="sponsorMaps">
      <h2 class="guideTitle">${icon('chair')}후원석 배치도</h2>
      <fieldset><legend>관람일 선택</legend>
        ${maps.map(({day},i)=>`<label><input type="radio" name="seatDay" value="${day}" ${i?'':'checked'}>
          <strong>DAY ${day}</strong> <span>${dayLabel(day)}</span></label>`).join('')}
        ${maps.map(map=>`<div class="seatDay" data-day="${map.day}">${seatMap(map)}</div>`).join('')}
      </fieldset>
    </section>`;
  }
  return `<div class="supportPending">
    ${icon('clock')}<h2>준비 중</h2>
    <p>후원 일정과 좌석 배치는 추후 안내합니다.</p>
  </div>`;
}
