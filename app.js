'use strict';
const $ = id=>document.getElementById(id);
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  songs:'M9 17V5l12-2v12M9 9l12-2M9 17.5a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0Zm12-2a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0Z',
  ruleBook:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14M5 9h3m-3 4h3m7-4h3m-3 4h3',
  bracket:'M3 3h5v7H3m5-3.5h5V12m-10 2h5v7H3m5-3.5h5V12h8',
  ticket:'M3.5 5h17A1.5 1.5 0 0 1 22 6.5v3a2.5 2.5 0 0 0 0 5v3a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 17.5v-3a2.5 2.5 0 0 0 0-5v-3A1.5 1.5 0 0 1 3.5 5ZM15 5v2m0 4v2m0 4v2',
  application:'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M9 2h6q1 0 1 1v2q0 1-1 1H9Q8 6 8 5V3q0-1 1-1ZM8.5 14l2.5 2.5 5-5.5',
  qualifiers:'M4 3.5h16q2 0 2 2V15q0 2-2 2H4q-2 0-2-2V5.5q0-2 2-2ZM12 17v4m-4 0h8M7.5 13v-3M12 13V7m4.5 6V9',
  trophy:'M6 3h12v5a6 7 0 0 1-12 0ZM6 5H2v1a6 6 0 0 0 5 6m11-7h4v1a6 6 0 0 1-5 6m-5 3v3m-4 3h8m-6-3h4l1 3H9Z',
  shirt:'M9 3a3 3 0 0 0 6 0l4 1.5L22 9l-4 2-1-1v11H7V10l-1 1-4-2 3-4.5L9 3ZM7 18h10',
  nameTag:'M9 2l3 5 3-5M12 7v3m-2 0h4M5 8a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5Zm3 6h8m-8 4h5',
  credits:'M3 4h18v16H3zM7 8h.5m3.5 0h6M7 12h.5m3.5 0h6M7 16h.5m3.5 0h4',
  external:'M6 18 18 6M7 6h11v11',
  upload:'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2',
  date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  paymentDate:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18M9 15l2 2 4-4',
  wallet:'M20 8H5a2 2 0 0 1-.4-4L17 2.5V8M3 6v12a2 2 0 0 0 2 2h15V8m0 4h-4a2 2 0 0 0 0 4h4',
  parcel:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5V13',
  gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8H8a2.8 2.8 0 1 1 2.4-4.2L12 8Zm0 0h4a2.8 2.8 0 1 0-2.4-4.2L12 8Z',
  receipt:'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM9 7h6M9 12l2 2 4-4',
  link:'M10 13a4.5 4.5 0 0 0 6.5 0l3.2-3.2a4.6 4.6 0 0 0-6.5-6.5L11.5 5M14 11a4.5 4.5 0 0 0-6.5 0l-3.2 3.2a4.6 4.6 0 0 0 6.5 6.5l1.7-1.7',
  promotion:'M5 16l7-6 7 6M5 9l7-6 7 6M5 21h14',
  podium:'M2 20V10h6V4h8v9h6v7ZM8 10v10m8-7v7M11 9l1.5-1v5',
  imageCheck:'M10 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M3 17l6-6 4 4M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM14 19l2.5 2.5L22 16',
  medal:'M8 11 3 3h6l3 6 3-6h6l-5 8M18 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM11 15l1.5-1v4',
  chair:'M5 10V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M6 14v-2a2 2 0 0 0-4 0v4a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-4a2 2 0 0 0-4 0v2ZM6 19v2m12-2v2',
  shoppingBag:'M5 7h14l1.5 13a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1ZM8.5 10V6a3.5 3.5 0 0 1 7 0v4',
  eye:'M2 12S5.5 5 12 5s10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4',
  seatMap:'M6 3h12v4H6zM3 12h3m4.5 0h3m4.5 0h3M3 16h3m4.5 0h3m4.5 0h3M3 20h3m4.5 0h3m4.5 0h3',
  seatFront:'M4 4h16v3H4zM4 12h16M4 18h16',
  seatMiddle:'M4 5h16M4 10.5h16v3H4zM4 19h16',
  seatBack:'M4 6h16M4 12h16M4 17h16v3H4z',
  calculator:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 6h8v3H8zM8 13h.1m3.9 0h.1M8 17h.1m3.9 0h.1M16 13v4',
  audience:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1M17 4.5a4 4 0 0 1 0 7M19 15q3 1 3 5',
  camera:'M5 7h2l2-3h6l2 3h2q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  play:'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM10 9l5 3-5 3Z',
  message:'M6 4h12q3 0 3 3v8q0 3-3 3h-8l-6 4v-5q-1-1-1-2V7q0-3 3-3ZM8 9h8m-8 4h5',
  lab:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3m-6 11h8',
  refresh:'M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 4a8 8 0 0 1-14 4l-2-2m0 5v-5h5',
  close:'M5 5l14 14M5 19 19 5',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
  image:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM4 17l6-6 5 5 2-2 4 4M17 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  fileMinus:'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM14 3v6h6M9 15h6',
  hourglass:'M5 3h14M5 21h14M7 3v3c0 3 3 4 5 6 2-2 5-3 5-6V3M7 21v-3c0-3 3-4 5-6 2 2 5 3 5 6v3M9 7h6',
  approved:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6',
  rejected:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9l6 6m0-6-6 6',
  guide:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18Zm0-10v5m0-9v.3'
};
const icon=key=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
const titles={ch:'챌린저 리그',md:'마스터 · 다이아',pg:'플래티넘 · 골드',ma:'마스터 리그',di:'다이아 리그',pl:'플래티넘 리그',go:'골드 리그',nonParticipants:'본선 미참여',all:'전체',wait:'대기'};
function qualification(key,emphasize=false){
  if(!['ch','md','pg'].includes(key))return '배정 전';
  const name=emphasize?'<b>'+titles[key]+'</b>':titles[key];
  return name+(key==='ch'?' 직행':' 통합 온라인 예선 대상');
}
const sports={sdvx:'SOUND VOLTEX',maimai:'maimai DX'};
const scoreScales={sdvx:'1,000만점제',maimai:'101%제'};
const times={ch:['14:30','15:00 – 18:30'],ma:['12:30','13:00 – 15:00'],di:['10:40','11:10 – 12:00'],pl:['09:50','10:20 – 11:10'],go:['09:00','09:30 – 10:20']};
function broadcastLabel(league){
  const televised=league==='ma'||league==='ch';
  return '<span class="broadcastLabel">'+(televised?icon('video')+'중계 예정':'중계 없음')+'</span>';
}
// Only an explicitly generated demo has presentation overrides.
const previewOptions=window.gpcPreview?new URLSearchParams(location.search):null;
const previewLayout=previewOptions?.get('layout')==='mobile';
const previewCalendar=previewOptions?.get('calendar')==='line';
const previewDay=previewOptions?previewGuideDate(previewOptions.get('asof')):'';
const navOrder=['guide','details','rating','qual','final','support'];
let game='sdvx',tab='guide',filter='all',data,serial=0,timer,pendingGame=null;
const hasBoardJumps=()=>tab==='rating'||tab==='final';
const showingNonParticipants=()=>tab==='final'&&filter==='nonParticipants';
const mai=()=>game==='maimai';
const metric=()=>mai()?'레이팅':'볼포스';
const rating=v=>v==null?'—':mai()?v.toLocaleString('en-US'):v.toFixed(3);
const score=v=>v==null?'미제출':mai()?v.toFixed(4)+'%':v.toLocaleString('en-US');
function courseFor(group){
  return qualifierCourses[game][group];
}
const songCount=(sport=game)=>sport==='maimai'?4:3;
const courseMode=(sport=game)=>sport==='maimai'?'단위인정':'SKILL ANALYZER';
const courseTotal=sport=>songCount(sport)+'곡 '+(sport==='maimai'?'달성률':'점수')+' 합산';
function songLabel(group,i){
  const song=courseFor(group)?.songs[i];
  if(!song?.title)return (i+1)+'곡';
  return esc(song.title)+'<small class="songMeta">'+(i+1)+'곡'+(song.level?' · Lv. '+esc(song.level):'')+'</small>';
}
function trackContent(song,i,sport){
  const {title,composer,level,difficulty,chart,bpm,jacket}=song||{};
  const src=/^[a-z0-9-]+\.(?:webp|png|jpe?g)$/.test(jacket)?'/img/'+jacket:
    /^data:image\/(?:webp|png|jpeg);base64,/.test(jacket)?jacket:'';
  const cover=src?'<img src="'+esc(src)+'" alt="" width="160" height="160" loading="lazy">':'';
  const tag=(key,value)=>'<span'+(value?' aria-label="'+key+' '+esc(value)+'"':'')+'>'+esc(value||key)+'</span>';
  const extra=sport==='maimai'?tag('보면 형태',chart):bpm?'<span>BPM '+esc(bpm)+'</span>':'';
  return '<div class="trackJacket" aria-hidden="true">'+cover+'<b>'+String(i+1).padStart(2,'0')+'</b></div>'+
    '<div class="trackInfo"><b>'+esc(title||'곡 제목')+'</b><span>'+esc(composer||'작곡가명')+'</span>'+
    '<div class="trackTags"><span>Lv. '+esc(level||'—')+'</span>'+tag('난이도',difficulty)+extra+'</div></div>';
}
function courseTrack(song,i){
  return '<li class="courseTrack">'+trackContent(song,i,game)+'</li>';
}
function renderCourse(){
  const box=$('course');
  box.hidden=tab!=='qual'||filter==='ch';
  if(box.hidden)return;
  const c=courseFor(filter);
  const key=game+'-'+filter;
  if(box.dataset.key===key)return;
  box.dataset.key=key;
  const sum=scoreScales[game]+' · '+courseTotal(game);
  const songs=Array.from({length:songCount()},(_,i)=>c?.songs[i]);
  const label=c?.name||(!songs.some(song=>song?.title)?'과제곡 공개 예정':'');
  box.innerHTML='<div class="coursePanel '+filter+'"><div class="courseHeading">'+
    '<b>'+titles[filter]+' 과제곡</b><span>'+sum+'</span>'+(label?'<strong>'+esc(label)+'</strong>':'')+
    '<p class="courseRule">'+sports[game]+'는 <strong>'+courseMode()+'</strong> 모드에서 진행한 과제만 인정합니다.</p></div>'+
    '<ol class="trackList" data-count="'+songs.length+'" aria-label="'+sports[game]+' 과제곡">'+
    songs.map(courseTrack).join('')+'</ol></div>';
}
function songRows(group,songs){
  if(!songs)return '<p class="sub">합계만 등록된 기록이라 곡별 점수가 없습니다.</p>';
  return songs.map((v,i)=>row(songLabel(group,i),score(v))).join('');
}
function showScore(rowNumber){
  const r=data.groups[filter]?.[rowNumber-1];
  if(r?.score==null||r.notAttending)return;
  reveal('곡별 예선 점수','<h3>'+playerLabel(r)+'</h3><p>'+sports[game]+' · '+titles[filter]+' · '+courseMode()+'</p>'+
    songRows(filter,r.songScores)+row('합계','<strong>'+score(r.score)+'</strong>'));
}
const stamp=iso=>new Date(Date.parse(iso)+32400000).toISOString().slice(5,16).replace('-','.').replace('T',' ');
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3200)}
function paddedRows(rows,count,position,placeholder){
  if(!Number.isInteger(count)||count<0||count>10000)throw Error('선수 JSON의 빈자리 수가 올바르지 않습니다.');
  const byPosition=new Map(rows.map(row=>{
    const value=row?.[position];
    if(!Number.isInteger(value)||value<1||value>10000)throw Error('선수 JSON의 '+position+' 순번이 올바르지 않습니다.');
    return [value,row];
  }));
  const length=[count,...byPosition.keys()].reduce((max,value)=>Math.max(max,value),0);
  return Array.from({length},(_,index)=>byPosition.get(index+1)||placeholder(index+1));
}
function externalBoard(payload,selected){
  if(payload?.version!==2||!payload.games||typeof payload.games!=='object'){
    throw Error('선수 JSON 형식 버전이 올바르지 않습니다.');
  }
  let board=payload.games[selected];
  const rating=board?.tabs?.rating,qual=board?.tabs?.qual,final=board?.tabs?.final;
  if(!rating||!qual||!final||
    ![rating,qual,final].every(tab=>typeof tab.published==='boolean'&&typeof tab.closed==='boolean')||
    !Array.isArray(rating.rows)||!qual.groups||
    !['ch','md','pg'].every(key=>Array.isArray(qual.groups[key]))||
    !Array.isArray(final.rows)||!Array.isArray(final.extras)||!Array.isArray(final.nonParticipants)){
    throw Error('선수 JSON에 '+selected+' 종목 데이터가 올바르지 않습니다.');
  }
  const plan=leaguePlan.slotPlan;
  const ratingGroup=rank=>rank<=plan('ch').cut?'ch':
    rank<=plan('ch').cut+plan('ma').cut+plan('di').cut?'md':'pg';
  const qualifierLeague=(group,place)=>{
    if(group==='ch')return 'ch';
    if(group==='md')return place<=plan('ma').cut?'ma':'di';
    return place<=plan('pl').cut?'pl':'go';
  };
  return {
    game:selected,
    tabs:board.tabs,
    updated:payload.updated,
    ratings:paddedRows(rating.rows,rating.slots??0,'rank',rank=>({
      rank,name:'',nameKo:'',rating:null,group:ratingGroup(rank),pending:false,hasUpdate:false,empty:true
    })),
    groups:Object.fromEntries(Object.entries(qual.groups).map(([group,list])=>[
      group,paddedRows(list,qual.slots?.[group]??0,'place',place=>({
        place,name:'',nameKo:'',rating:null,group,league:qualifierLeague(group,place),
        score:null,songScores:null,pending:false,empty:true
      }))
    ])),
    finals:final.rows,
    extras:final.extras,
    nonParticipants:final.nonParticipants
  };
}
async function readBoard(path){
  if(window.gpcPreview)return window.gpcPreview(path);
  const selected=new URLSearchParams(path.split('?')[1]).get('game');
  if(window.gpcBoardDataUrl){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),10000);
    let response;
    try{
      response=await fetch(window.gpcBoardDataUrl,{
        headers:{Accept:'application/json'},
        cache:'no-store',
        credentials:'omit',
        signal:controller.signal
      });
    }catch(error){
      throw Error(controller.signal.aborted?'선수 JSON 서버 응답이 10초를 초과했습니다.':'선수 JSON 서버에 연결할 수 없습니다.');
    }finally{
      clearTimeout(timeout);
    }
    if(!response.ok)throw Error('선수 JSON 서버가 '+response.status+' 오류를 반환했습니다.');
    let payload;
    try{payload=await response.json()}catch(error){
      throw Error('선수 JSON 파일을 읽을 수 없습니다.');
    }
    return externalBoard(payload,selected);
  }
  if(window.gpcEmptyBoard)return window.gpcEmptyBoard(selected);
  throw Error('표시할 대회 데이터를 찾을 수 없습니다.');
}
// History has already moved to the destination by the time popstate fires.
// Keep the displayed entry separate so each visit can remember its own position.
let visit=null;
const positions=new Map();
function rememberPosition(){
  positions.set(visit,{y:window.scrollY,search:$('search').value,opened:isGuidePage(tab)?openScheduleIds():[]});
}
function restorePosition(saved){
  if(isGuidePage(tab))restoreSchedules(saved?.opened??[]);
  window.scrollTo(0,saved?.y??0);
}
function syncHistory(inPage=false){
  const previous=history.state;
  // Reloading replaces the current entry with the overview, even after a tab change.
  const changed=visit!==null&&(inPage||previous?.tab!==tab);
  visit=(previous?.visit??0)+(changed?1:0);
  if(changed)positions.delete(visit);
  const state={game,tab,group:filter,visit};
  if(!['http:','https:','file:'].includes(location.protocol))return;
  try{
    // Keep the current deployment path, including subdirectories and HTML filenames.
    if(changed)history.pushState(state,'');
    else history.replaceState(state,'',location.href.split(/[?#]/,1)[0]);
  }catch(e){
    if(!(window.gpcPreview||window.gpcEmptyBoard)||e.name!=='SecurityError')throw e;
  }
}
function refreshMeta(){
  $('close').innerHTML=icon('close');
  $('glass').innerHTML=icon('search');
}
async function load(next=game,animate=false,beforeRender=null){
  const id=++serial;
  if(animate||beforeRender)pendingGame=next;
  try{
    const d=await readBoard('/board?game='+next);
    if(id!==serial)return;
    const dir=next==='maimai'?1:-1;
    const apply=()=>{
      if(id!==serial)return;
      data=d;game=next;
      beforeRender?.();
      refreshMeta();render();
      document.body.classList.remove('loading');
      gpcMotion.start();
    };
    if(animate&&!$('rankings').hidden&&next!==game)await gpcMotion.section(dir,apply);
    else apply();
    return id===serial;
  }finally{if(id===serial)pendingGame=null}
}
function tabState(page,source=data){
  const key=page==='rating'?'rating':page==='qual'?'qual':'final';
  return source.tabs?.[key]??{
    published:source.published??Boolean(source.phase),closed:source.closed,phase:source.phase,
    preview:source.preview,updated:source.updated
  };
}
const finalPublished=(source=data)=>tabState('final',source).published&&(Boolean(source.tabs)||tabState('final',source).phase==='final');
function boardStatus(page,source,now=guideNow()){
  const {phase,published,closed,preview}=tabState(page,source);
  if(!published)return '';
  if(page==='final')return source.tabs||phase==='final'?'명단 발표':preview?'미리보기':'';
  if(page==='qual'){
    if(phase==='qual'&&!closed)return '진행 중';
    return source.tabs||['lower','final'].includes(phase)?'종료':'';
  }
  if(!source.tabs&&phase!=='rating')return '갱신 마감';
  if(!closed)return '갱신 중';
  return now<Date.parse(updateStart+'T00:00:00+09:00')?'':'갱신 마감';
}
function boardNotice(page,{sheetPreview,stale,preview}){
  if(sheetPreview)return stale?'시트 자료를 확인할 수 없어 직전 결과를 표시합니다.':
    '연습용 구글시트에서 가져온 가상 기록입니다. 상시 자동 연동은 꺼져 있습니다.';
  return page==='final'&&preview?'리허설용 예상 명단입니다. 본선 명단 발표 후 실제 참가자가 표시됩니다.':'';
}
function ratingPeriod(){
  const day=iso=>{
    const [year,month,date]=iso.split('-');
    const weekday='일월화수목금토'[new Date(iso).getUTCDay()];
    return `<time datetime="${iso}"><span class="periodYear">${year}. </span>${month}. ${date} (${weekday})</time>`;
  };
  return `<span>갱신 기간 ${day(updateStart)} – ${day(feeGroups.upperFees.deadline)} 23:59</span>`;
}
function render(){
  const ratingTab=tab==='rating',final=tab==='final';
  // On the finals page "all" means no jump requested.
  const filters=final?[...Object.keys(gpcSeats),'nonParticipants']:ratingTab?['all','ch','md','pg']:['ch','md','pg'];
  if(!filters.includes(filter))filter=tab==='qual'?'md':'all';
  syncHistory();
  window.gpcAnalytics?.page(tab);
  document.querySelectorAll('[data-tab]').forEach(b=>{
    if(tab===b.dataset.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  gpcMotion.mark(document.querySelector('nav [aria-current]'));
  document.querySelectorAll('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===game)));
  const info=isGuidePage(tab)||tab==='support';
  $('info').hidden=!info;$('rankings').hidden=info;
  $('rankings').classList.toggle('ratingView',ratingTab);
  $('rankings').classList.toggle('finalView',final);
  if(info)return renderInfo(tab);
  showEntryButtons(false);
  $('heroActions').hidden=false;
  gpcMotion.mark(document.querySelector('.games [aria-pressed=true]'));
  $('title').textContent=ratingTab?metric()+' 순위':final?'오프라인 본선':'통합 온라인 예선';
  document.title=$('title').textContent+' · '+sports[game]+' | GPC 2027';
  const status=boardStatus(tab,data);
  const state=tabState(tab);
  $('state').textContent=status;
  $('state').hidden=!status;
  const dates=final?(mai()?'02. 21 (일) · maimai DX':'02. 20 (토) · SOUND VOLTEX'):'01. 08 (금) – 01. 20 (수) 23:59';
  $('period').innerHTML=icon('date')+(ratingTab?ratingPeriod():`<span><span class="periodYear">2027. </span>${dates}</span>`);
  $('enter').innerHTML=icon('date')+'대회 일정';
  const refresh=$('refresh');
  refresh.hidden=!!data.staticEmpty;
  if(!refresh.hidden){
    const updated=state.updated?stamp(state.updated)+(data.sheetPreview?state.updated.slice(16,19):''):'';
    refresh.innerHTML=(updated?'<span><time>'+updated+'</time> 업데이트</span>':'')+icon('refresh');
  }
  const choices=$('choices');
  if(choices.dataset.tab!==tab){
    choices.dataset.tab=tab;
    choices.setAttribute('aria-label',final?'본선 리그 및 본선 미참여 명단':'구간 선택');
    choices.innerHTML=filters.map(k=>{
      const label=final?titles[k].replace(/ 리그$/,'<span class="leagueSuffix"> 리그</span>'):titles[k];
      return '<button data-filter="'+k+'"'+(final?' aria-label="'+titles[k]+'"':'')+'>'+label+'</button>';
    }).join('');
  }
  if(ratingTab)ratingLinks(choices);
  if(!final||showingNonParticipants())markGroup(filter);
  const notice=boardNotice(tab,data);
  $('notice').textContent=notice;$('notice').hidden=!notice;
  renderCourse();
  draw();
}
const shortScreen=matchMedia('(max-width:700px)');
const cleanName=s=>String(s||'').normalize('NFKC').toLowerCase();
const playerLabel=r=>esc(r.name)+(r.nameKo?' ('+esc(r.nameKo)+')':'');
function badge(key,qual,shortLeague){
  const k=key||'wait';
  const label=qual?titles[k]:qualification(k,true);
  return '<span class="pill '+k+'">'+(shortLeague?label.replace(/ 리그$/,''):label)+'</span>';
}
function member(r,compact){
  const call=esc(r.nameKo)||'—';
  return '<td class="player"><div class="member"><strong>'+esc(r.name)+'</strong></div>'+
    (compact?'<span class="secondName">'+call+'</span></td>':'</td><td class="callName">'+call+'</td>');
}
function table(columns,rows,kind){
  return '<table class="'+kind+'"><thead><tr>'+columns.map(([k,n])=>'<th scope="col" class="'+k+'">'+n+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>';
}
function nameColumns(compact){
  return compact?[['player','인게임 닉네임<span class="subValue">호칭</span>']]:[['player','인게임 닉네임'],['callName','호칭']];
}
function nonParticipantRoster(matches,query,compact){
  const released=finalPublished();
  const players=released?(data.nonParticipants??[]).filter(matches):[];
  const rows=players.map(p=>'<tr>'+member(p,compact)+'</tr>').join('');
  const empty=!released?'본선 명단 발표와 함께 공개합니다.':
    query?'본선 미참여 명단에 일치하는 선수가 없습니다.':'본선 미참여 선수가 없습니다.';
  const count=released?'<small>'+players.length+'명</small>':'';
  return '<section class="roster" id="league-nonParticipants">'+
    '<div class="rosterHeading"><h3>'+titles.nonParticipants+count+'</h3></div>'+
    (rows?table(nameColumns(compact),rows,'nonParticipantTable'):'<p class="empty">'+empty+'</p>')+'</section>';
}
function finalRoster(matches,query,compact){
  if(showingNonParticipants())return nonParticipantRoster(matches,query,compact);
  const released=finalPublished();
  return Object.keys(gpcSeats).map(k=>{
    const showTotal=k!=='ch';
    const columns=[['rank','번호'],...nameColumns(compact)];
    if(showTotal)columns.push(['win','예선 총점']);
    columns.push(['num',metric()]);
    const {from,cut,total}=slotPlan(k);
    const league=released?data.finals.filter(p=>!p.notAttending&&p.league===k):[];
    // Published numbers do not move when a different seat becomes vacant.
    const assigned=new Map(league.map((p,i)=>[p.seat??i+1,p]));
    const [checkin,playtime]=times[k];
    const schedule='<p class="rosterTime"><span>엔트리 마감 <b>'+checkin+'</b></span><span>경기 시간 <b>'+playtime+'</b></span></p>';
    const rows=Array.from({length:total},(_,i)=>{
      const number=i+1,rank='<td class="rank">'+number+'</td>';
      const reserved=number>cut;
      const p=reserved?null:assigned.get(number);
      if(p){
        if(!matches(p))return '';
        const totalCell=showTotal?'<td class="win">'+(p.score==null?'<span class="noScore">미제출</span>':score(p.score))+'</td>':'';
        return '<tr class="competitor">'+rank+member(p,compact)+totalCell+
          '<td class="num">'+rating(p.rating)+'</td></tr>';
      }
      if(query)return '';
      const label=reserved?titles[from]+' '+(number-cut)+'위 승격석':'사전 선발 미배정';
      return '<tr class="'+(reserved?'reserved':'unassigned')+'">'+rank+
        '<td class="emptySeat" colspan="'+(columns.length-1)+'" aria-label="'+label+'">'+
        (reserved?'<span class="promotionSeat">'+label+'</span>':'')+'</td></tr>';
    }).join('');
    const reserves=k==='go'&&released?((data.preview?data.previewExtras:data.extras)||[]).filter(p=>!p.notAttending&&p.reserve&&matches(p)):[];
    if(!rows&&!reserves.length)return '';
    const pending=(released&&tabState('final').closed||data.preview)&&assigned.size<cut?'공석 '+(cut-assigned.size)+'석':'';
    const heading='<div class="rosterHeading"><h3 class="'+k+'">'+titles[k]+'<small>'+total+'석</small></h3>'+broadcastLabel(k)+(pending?'<span>'+pending+'</span>':'')+schedule+'</div>';
    const waiting=reserves.length?'<div class="reserveList"><h4>본선 예비 명단 <small>참가비 입금 및 승격 신청 완료자</small></h4>'+reserves.map(p=>'<div><b>예비 '+p.reserve+'</b> '+playerLabel(p)+'</div>').join('')+'</div>':'';
    return '<section class="roster" id="league-'+k+'">'+heading+(rows?table(columns,rows,'finalTable'):'')+waiting+'</section>';
  }).join('');
}
function leagueCut(list,league){
  return list.filter(r=>r.league===league&&!r.notAttending)[slotPlan(league).cut-1];
}
function markGroup(key){
  const choices=$('choices');
  choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
  const active=choices.querySelector('[aria-pressed=true]');
  if(active)gpcMotion.mark(active);
  else choices.querySelector('.moveMark')?.remove();
}
function activeGroup(){
  return $('choices').querySelector('[aria-pressed=true]')?.dataset.filter;
}
function syncFinalTabs(){
  if(tab!=='final'||showingNonParticipants()||infoJump||$('rankings').hidden)return;
  const tabs=$('choices');
  const edge=menuHeight+Math.max(tabs.offsetHeight,tabs.parentElement.offsetHeight)+16;
  let selected;
  for(const key of Object.keys(gpcSeats)){
    const league=$('league-'+key);
    if(!league)continue;
    // At the top, highlight the first roster present, including after a search.
    selected??=key;
    if(league.getBoundingClientRect().top>edge)break;
    selected=key;
  }
  // Scrolling changes the highlight only. Explicit jumps still own browser history.
  if(activeGroup()!==selected)markGroup(selected);
}
// Work from the complete published board, even when a name search is active.
function ratingPools(rows){
  const pools={ch:[],md:[],pg:[]};
  for(const r of rows){
    if(!r.empty&&r.rank!=null&&!r.notAttending)pools[r.group]?.push(r);
  }
  return pools;
}
function ratingCut(key,rows){
  const capacity=key==='ch'?slotPlan('ch').cut:slotPlan('ma').cut+slotPlan('di').cut;
  return rows[capacity-1];
}
function ratingBoundary(key,rows){
  if(key==='pg')return rows.length?rows[0].rank+'위부터':'배정 전';
  const cut=ratingCut(key,rows);
  return cut?cut.rank+'위 컷 <b>'+rating(cut.rating)+'</b>':'컷 미정';
}
function ratingLinks(choices){
  const pools=ratingPools(data.ratings);
  choices.setAttribute('aria-label',metric()+' 순위 구간 바로가기');
  for(const key of Object.keys(pools)){
    const btn=choices.querySelector('[data-filter="'+key+'"]');
    btn.disabled=data.ratings.length>0&&!pools[key].length;
    btn.innerHTML=titles[key]+'<small>'+ratingBoundary(key,pools[key])+'</small>';
    if(btn.disabled&&filter===key)filter='all';
  }
}
function jumpBoard(key){
  const search=$('search');
  const searching=!!search.value;
  const changed=key!==filter||searching||(tab==='final'&&activeGroup()!==key);
  if(changed)rememberPosition();
  const switchRoster=tab==='final'&&showingNonParticipants()!==(key==='nonParticipants');
  filter=key;
  if(searching)search.value='';
  if(searching||switchRoster)draw();
  markGroup(key);
  if(changed)syncHistory(true);
  const board=$('board');
  if(key==='all'){
    const top=$('rankings');
    return scrollInfoTo(top,infoPosition(top),[]);
  }
  const final=tab==='final';
  const target=final?$('league-'+key):board.querySelector('[data-rating-start="'+key+'"]');
  if(!target)return;
  const head=final?null:board.querySelector('thead');
  const end=infoPosition(target,head?parseFloat(getComputedStyle(head).top)+head.offsetHeight:undefined);
  scrollInfoTo(target,end,final?[target.querySelector('.rosterHeading')]:[...target.cells]);
}
function qualifierCuts(list,group){
  return (group==='md'?['ma','di']:['pl','go']).map(key=>{
    const cut=leagueCut(list,key);
    const value=cut?.score!=null?score(cut.score):cut?.place!=null?cut.place+'위':'미정';
    const title=titles[key].replace(/ 리그$/,'<span class="cutSuffix"> 리그</span>');
    return '<span class="'+key+'">'+title+' 컷 <b>'+value+'</b></span>';
  }).join('');
}
// Only the blank rating board uses an estimate. Published lists have no row cap.
const blankRatingRows=350;
function emptyRankRows(columns,qual,scored,compact){
  const {ch,ma,di,pl,go}=leaguePlan.seats;
  const groups=!qual?[['ch',ch],['md',ma+di],['pg',blankRatingRows-ch-ma-di]]:
    filter==='ch'?[['ch',ch]]:filter==='md'?[['ma',ma],['di',di]]:[['pl',pl],['go',go]];
  const cells=columns.slice(1,-1).map(([key])=>'<td class="'+key+'"></td>').join('');
  let rank=0;
  return groups.map(([key,count])=>{
    const league='<td class="league">'+badge(key,qual,compact&&scored)+'</td>';
    return Array.from({length:count},(_,index)=>{
      const anchor=!qual&&index===0?' data-rating-start="'+key+'"':'';
      return '<tr class="emptyRank"'+anchor+'><td class="rank '+key+'">'+(++rank)+'</td>'+cells+league+'</tr>';
    }).join('');
  }).join('');
}
function rankTable(list,qual,scored,compact,subset){
  list=list.filter(r=>!r.notAttending);
  const title=scored?(tabState('final').published&&tabState('final').closed?'본선 리그':'예상 리그'):qual?'진출 리그':'예선 구간';
  // Keep both values together when the score and rating share a column.
  const resultCells=(base,points)=>{
    if(!scored)return [['win',base]];
    if(compact)return [['win',points+'<span class="subValue">'+base+'</span>']];
    return [['num',base],['win',points]];
  };
  // Challenger direct entrants do not submit qualifier scores.
  const showReview=!qual||scored;
  const columns=[['rank','순위'],...nameColumns(compact),...resultCells(metric(),'예선 점수')];
  if(showReview)columns.push(['review','갱신대기']);
  columns.push(['league',title]);
  const cuts=new Map();
  if(!subset&&scored){
    for(const k of filter==='md'?['ma']:['pl','go']){
      const cut=leagueCut(list,k);
      if(cut)cuts.set(cut,titles[k]+' 진출선');
    }
  }else if(!subset&&!qual){
    const pools=ratingPools(list);
    for(const k of ['ch','md']){
      const cut=ratingCut(k,pools[k]);
      if(cut&&list[cut.rank]?.rank!=null)cuts.set(cut,k==='ch'?'챌린저 리그 직행 기준':'마스터 · 다이아 통합 온라인 예선 진출 기준');
    }
  }
  const starts=new Set();
  const rows=list.map((r,i)=>{
    const pos=qual?r.place:r.rank;
    const division=qual?r.league:r.group;
    if(r.empty){
      const anchor=!qual&&!starts.has(r.group)?' data-rating-start="'+esc(r.group)+'"':'';
      starts.add(r.group);
      const cells=columns.slice(1,-1).map(([key])=>'<td class="'+key+'"></td>').join('');
      const tone=division?' '+esc(division):'';
      return '<tr class="emptyRank"'+anchor+'><td class="rank'+tone+'">'+(pos??'—')+'</td>'+cells+
        '<td class="league">'+badge(division,qual,compact&&scored)+'</td></tr>';
    }
    const rankTone=pos!=null&&division&&!(scored&&r.reserve)?' '+esc(division):'';
    // Search must not renumber a player's song breakdown.
    const rowNumber=pos??(scored&&subset?data.groups[filter].indexOf(r)+1:i+1);
    const points=!scored?'':r.score==null?(r.pending?'—':'미제출'):
      '<button class="scoreLink" data-detail="'+rowNumber+'" aria-haspopup="dialog" aria-label="'+esc(r.name)+' '+score(r.score)+' 곡별 점수 보기">'+score(r.score)+'</button>';
    const value=resultCells(rating(r.rating),points).map(([key,v])=>'<td class="'+key+'">'+v+'</td>').join('');
    const line=cuts.has(r)?'<tr class="cut"><td colspan="'+columns.length+'">'+cuts.get(r)+' · '+pos+'위</td></tr>':'';
    const destination=scored&&r.reserve?'<span class="pill wait">예비 '+r.reserve+'</span>':
      scored&&r.group==='pg'&&r.place!=null&&!r.league?'—':badge(division,qual,compact&&scored);
    const review=showReview?reviewCell(updateStatus(r,qual)):'';
    let anchor='';
    if(!qual&&pos!=null&&!starts.has(r.group)){
      starts.add(r.group);
      anchor=' data-rating-start="'+esc(r.group)+'"';
    }
    return '<tr class="competitor"'+anchor+'><td class="rank'+rankTone+'">'+(pos??'—')+'</td>'+member(r,compact)+value+review+'<td class="league">'+destination+'</td></tr>'+line;
  }).join('');
  if(!rows&&!subset&&(!qual||['rating','upper'].includes(data.phase)||!tabState('qual').published)){
    return table(columns,emptyRankRows(columns,qual,scored,compact),scored?'scoreTable':'ratingTable');
  }
  if(!rows&&qual&&!subset){
    const description={ch:'챌린저 리그 직행 '+slotPlan('ch').cut+'명',md:'마스터 · 다이아 '+(slotPlan('ma').cut+slotPlan('di').cut)+'명',pg:'플래티넘 · 골드 예선 대상자 전원'}[filter];
    return table(columns,'<tr><td class="emptyPool" colspan="'+columns.length+'"><strong>'+description+'</strong>'+
      '배정된 선수가 없습니다.</td></tr>',scored?'scoreTable':'ratingTable');
  }
  return rows?table(columns,rows,scored?'scoreTable':'ratingTable'):'';
}
function updateStatus(row,qual){
  if(row.notAttending)return null;
  if(row.pending)return 'pending';
  if(qual?row.score!=null:row.hasUpdate)return 'approved';
  return null;
}
function reviewCell(status){
  if(status==='pending')return '<td class="review"><span class="reviewPending"><span>검수 </span>대기<span> 중</span></span></td>';
  return '<td class="review"'+(status==='approved'?' title="갱신완료"':'')+'>—</td>';
}
function draw(){
  if(!data||$('rankings').hidden)return;
  const qual=tab==='qual',final=tab==='final',direct=qual&&filter==='ch',scored=qual&&!direct;
  const published=tabState(tab).published;
  const list=published?(qual?data.groups[filter]:data.ratings):[];
  const q=cleanName($('search').value.trim());
  const matches=r=>!q||cleanName(r.name).includes(q)||cleanName(r.nameKo).includes(q);
  const cut=direct?leagueCut(list,'ch')?.rating:null;
  const headline=final?'리그별 출전 명단':scored?'예선 순위':direct?'챌린저 리그 직행':metric()+' 순위';
  let detail='';
  if(scored&&list.length)detail='<div class="qualCuts">'+qualifierCuts(list,filter)+'</div>';
  else if(cut!=null)detail='<span>챌린저 리그 컷 <b>'+rating(cut)+'</b></span>';
  const shortcut=final?'경기 일정':scored?'예선 기준':'선발 기준';
  const compact=shortScreen.matches;
  const heading=compact&&detail?'':'<strong>'+headline+'</strong>';
  // The final page already links to the same schedule from the banner.
  $('summary').innerHTML=final&&(compact||showingNonParticipants())?'':heading+'<div class="rightInfo">'+detail+'<button data-act="rules">'+shortcut+icon('right')+'</button></div>';
  const content=final?finalRoster(matches,q,compact):rankTable(list.filter(matches),qual,scored,compact,!!q);
  const empty=q?'현재 목록에 해당 닉네임의 선수가 없습니다.':'아직 공개된 기록이 없습니다.';
  $('board').classList.toggle('byLeague',final);
  $('board').innerHTML=content||'<p class="empty">'+empty+'</p>';
  $('fine').textContent=data.demo||window.gpcPreview?'미리보기용 가상 기록입니다.':'';
  if(final)requestAnimationFrame(syncFinalTabs);
}

function fail(err){
  if($('dialog').open){
    let box=$('issue');if(!box){box=document.createElement('div');box.id='issue';box.className='error';$('content').appendChild(box)}
    box.textContent=err.message;box.scrollIntoView({block:'nearest'});
  }else notify(err.message||'연결을 확인해 주세요.');
}
let dialogExit=null;
function resetDialogExit(){
  dialogExit?.cancel();
  dialogExit=null;
  $('dialog').classList.remove('leaving');
}
function dismissDialog(){
  const dialog=$('dialog');
  if(!dialog.open||dialogExit)return;
  if(!dialog.animate||document.hidden)return dialog.close();
  // A quick dismissal can arrive before the opening slide finishes.
  const current=getComputedStyle(dialog);
  const exit=dialogExit=dialog.animate([
    {transform:current.transform,opacity:current.opacity},
    {transform:'translateX(min(18vw,90px))',opacity:0}
  ],{duration:180,easing:'cubic-bezier(.36,0,.68,.55)',fill:'forwards'});
  dialog.classList.add('leaving');
  exit.onfinish=()=>{
    if(dialogExit!==exit)return;
    resetDialogExit();
    dialog.close();
  };
}
function reveal(title,body){
  if(dialogExit)resetDialogExit();
  $('dialogTitle').textContent=title;$('content').innerHTML=body;
  if(!$('dialog').open)$('dialog').showModal();
  else gpcMotion.enter($('content'),1,$('content').clientWidth*.64,310);
  $('dialog').scrollTop=0;
}
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
function navigatePage(target,{sport=game,group=null,section,source,course=false,back=false,search=''}={}){
  const dir=navOrder.indexOf(target)-navOrder.indexOf(tab);
  const saved=back?positions.get(history.state?.visit):null;
  if(pendingGame){++serial;pendingGame=null}
  return gpcMotion.page(dir<0?-1:1,async()=>{
    const prepare=()=>{
      rememberPosition();
      tab=target;filter=group;
      $('search').value=saved?.search??search;
    };
    if(sport!==game){
      if(!await load(sport,false,prepare))return;
    }else{
      prepare();
      render();
    }
    if(back)return restorePosition(saved);
    if(section)return jumpInfo(section,source,true);
    if(course){
      $('rankings').scrollIntoView({block:'start'});
      gpcMotion.indicate($('course'));
    }else{
      window.scrollTo(0,0);
      gpcMotion.indicate($('title'));
    }
  });
}
function guide(section){
  if($('dialog').open)$('dialog').close();
  return navigatePage(guidePageFor(section)||'guide',{section});
}
async function lock(button,fn){
  button.disabled=true;
  try{await fn()}catch(e){fail(e)}finally{button.disabled=false}
}
async function act(a,source){
  if(a==='back-top')return gpcMotion.scrollHome();
  if(a==='statistics')return reveal('방문 통계 · 쿠키 안내',
    '<p>GAME PLAZA는 공식 홈페이지 이용 현황을 파악하기 위해 Google 애널리틱스를 사용합니다. Google은 쿠키를 통해 방문을 구분하고 기기와 브라우저 정보, 메뉴별 조회 수, 종목별 참가신청 버튼 클릭 수를 수집·처리합니다.</p>'+
    '<p>선수 검색어와 구글폼 응답은 방문 통계에 보내지 않습니다. 브라우저 설정에서 쿠키를 차단하거나 삭제할 수 있습니다.</p>'+
    '<p><a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener noreferrer"><strong>Google의 정보 수집 및 이용 방법 ↗</strong></a></p>');
  if(a.startsWith('go-'))return jumpInfo(a.slice(3),source);
  if(a==='close')return dismissDialog();
  if(a==='rules')return guide(tab==='final'?'venue':tab==='qual'&&filter!=='ch'?'qualRules':'routes');
  if(a==='guide')return guide(tab==='final'?'venue':tab==='qual'?'online':'apply');
  if(a==='refresh'){await load();notify('현재 공개 자료를 다시 표시했습니다.');return}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  stopInfoScroll();
  if(d.tab===tab||d.filter===filter||d.game)gpcMotion.stopSlide();
  if(d.act)return lock(b,()=>act(d.act,b));
  if(d.detail)return showScore(+d.detail);
  if(!data)return;
  if(d.tab){
    if(d.tab===tab)return d.section?jumpInfo(d.section,b):gpcMotion.scrollHome();
    return navigatePage(d.tab,{sport:d.sport??d.course,group:d.group,section:d.section,course:!!d.course}).catch(fail);
  }
  if(d.filter&&hasBoardJumps()){
    gpcMotion.stopSlide();
    return jumpBoard(d.filter);
  }
  if(d.filter&&d.filter!==filter){
    const options=Array.from($('choices').querySelectorAll('button'));
    const dir=options.indexOf(b)-options.findIndex(v=>v.getAttribute('aria-pressed')==='true');
    gpcMotion.section(dir<0?-1:1,()=>{
      filter=d.filter;$('search').value='';render();
    });
    return;
  }
  if(d.game&&(d.game!==game||pendingGame)){
    $('search').value='';
    return load(d.game,true,()=>{if(hasBoardJumps()&&!showingNonParticipants())filter='all'}).catch(fail);
  }
});
$('dialog').addEventListener('cancel',e=>{
  if(!e.cancelable)return;
  e.preventDefault();
  dismissDialog();
});
$('dialog').addEventListener('close',()=>{
  if($('dialog').open)return;
  resetDialogExit();
  $('content').replaceChildren();
});
$('search').oninput=()=>{
  if(hasBoardJumps()&&!showingNonParticipants()&&filter!=='all'){
    filter='all';
    if(tab==='rating')markGroup(filter);
    syncHistory();
  }
  draw();
};
window.addEventListener('scroll',syncFinalTabs,{passive:true});
window.addEventListener('resize',syncFinalTabs);
shortScreen.addEventListener?.('change',()=>{
  if($('info').hidden)draw();
  else renderInfo(tab);
});
window.addEventListener('popstate',e=>{
  stopInfoScroll();
  const state=e.state;
  if(!state||!navOrder.includes(state.tab))return;
  if($('dialog').open)$('dialog').close();
  if(isGuidePage(tab)&&state.tab===tab&&game===state.game){
    rememberPosition();
    visit=state.visit;
    return restorePosition(positions.get(visit));
  }
  navigatePage(state.tab,{sport:state.game,group:state.group,back:true}).catch(fail);
});
async function start(){
  if(previewLayout)document.documentElement.classList.add('mobilePreview');
  $('footerVenue').innerHTML=venueAddress();
  setupEntryButtons();
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.scrollTo(0,0);
  await load();
}
start().catch(e=>{
  document.body.classList.remove('loading');
  $('board').innerHTML='<div class="empty">대회 데이터를 표시할 수 없습니다. <button data-act="refresh">다시 시도</button></div>';
  fail(e);
});

