'use strict';

const gpcMotion=(()=>{
  const intro=document.getElementById('opening');
  const root=document.documentElement;
  const hiddenDuringIntro=[...document.querySelectorAll('header, main, footer, #backTop')];
  const ease='cubic-bezier(.2,.76,.17,1)';
  let endTimer,focusBefore,boardAnimation;
  let started=false;

  // The marker belongs to the group, so it travels between buttons of unequal sizes.
  function mark(button){
    if(!button||!button.offsetWidth)return;
    const group=button.parentElement;
    let marker=group.querySelector(':scope > .moveMark');
    if(!marker){
      group.classList.add('tracked');
      marker=document.createElement('i');
      marker.className='moveMark';
      marker.setAttribute('aria-hidden','true');
    }
    const line=group.matches('nav,.games');
    const x=button.offsetLeft,y=line?group.clientHeight-2:button.offsetTop;
    const width=button.offsetWidth,height=line?3:button.offsetHeight;
    const key=[x,y,width,height].join(',');
    if(marker.dataset.box===key)return;
    marker.dataset.box=key;
    Object.assign(marker.style,{transform:'translate('+x+'px,'+y+'px)',width:width+'px',height:height+'px'});
    if(!marker.isConnected)group.appendChild(marker);
  }
  function realign(){
    document.querySelectorAll('.tracked').forEach(group=>{
      mark(group.querySelector(':scope > [aria-current],:scope > [aria-pressed=true]')||group.querySelector('input:checked')?.parentElement);
    });
  }
  window.addEventListener('resize',realign,{passive:true});
  document.fonts?.ready.then(realign);

  function start(){
    if(started)return;
    started=true;
    if(document.hidden){
      document.addEventListener('visibilitychange',function show(){
        if(document.hidden)return;
        document.removeEventListener('visibilitychange',show);
        play();
      });
    }else play();
  }

  function dismiss(){
    if(intro.hidden)return;
    clearTimeout(endTimer);
    intro.hidden=true;
    intro.classList.remove('priming');
    hiddenDuringIntro.forEach(el=>el.inert=false);
    root.classList.remove('watching');
    if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
  }
  function play(){
    // Each new document plays once. Background data refreshes never replay it.
    if(!intro.hidden)return;
    focusBefore=document.activeElement;
    hiddenDuringIntro.forEach(el=>el.inert=true);
    root.classList.add('watching');
    intro.classList.add('priming');
    intro.hidden=false;
    intro.focus({preventScroll:true});
    // Leave the animation clock paused during initial rasterisation. Two
    // callbacks alone can arrive before the first frame reaches the screen.
    function begin(){
      if(intro.hidden)return;
      clearTimeout(endTimer);
      intro.classList.remove('priming');
      endTimer=setTimeout(dismiss,3000);
    }
    if(!window.requestAnimationFrame)return begin();
    const since=performance.now();
    let previous=since,steadySince;
    function ready(){
      if(intro.hidden)return;
      const now=performance.now();
      if(steadySince==null||now-previous>55)steadySince=now;
      previous=now;
      if(now-steadySince>=110||now-since>=1600)begin();
      else requestAnimationFrame(ready);
    }
    endTimer=setTimeout(dismiss,5000);
    requestAnimationFrame(ready);
  }
  intro.addEventListener('click',dismiss);
  intro.addEventListener('animationend',e=>{if(e.animationName==='gpcExit')dismiss()});
  document.addEventListener('keydown',e=>{
    if(intro.hidden)return;
    if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();dismiss()}
  });
  function enter(el,dir=1,travel=30,duration=270){
    if(!el?.animate)return;
    return el.animate([{transform:'translateX('+(dir*travel)+'px)',opacity:0},{transform:'translateX(0)',opacity:1}],
      {duration,easing:ease});
  }
  function stopSlide(){
    boardAnimation?.cancel?.();
    boardAnimation=null;
  }
  // Animate the live panel on every browser, including long standings.
  // The banner and navigation stay put. A newer tap supersedes the previous one.
  let slideId=0;
  async function slide(scope,dir,update,target){
    stopSlide();
    const id=++slideId;
    const panel=scope==='board';
    const el=document.getElementById(target||(panel?'results':'pageContent'));
    if(document.hidden||!el?.animate)return update();
    if(el.clientWidth){
      const outgoing=boardAnimation=el.animate([
        {transform:'translateX(0)',opacity:1},
        {transform:'translateX('+(-dir*18)+'%)',opacity:.1}
      ],{duration:105,easing:'ease-in',fill:'forwards'});
      try{await outgoing.finished}catch{return}
      if(boardAnimation!==outgoing)return;
    }
    try{
      await update();
    }finally{
      if(id===slideId){
        stopSlide();
        if(!document.hidden)boardAnimation=enter(el,dir,(el.clientWidth||innerWidth)*.85,panel?320:360);
      }
    }
  }
  const page=(dir,update)=>slide('page',dir,update);
  const section=(dir,update,target)=>slide('board',dir,update,target);
  let destination=null;
  function clearDestination(){
    if(!destination)return;
    for(const el of destination)el.classList.remove('destinationCue');
    destination=null;
  }
  function indicate(...targets){
    clearDestination();
    if(document.hidden||!targets.length)return;
    destination=targets;
    // A page update installs its incoming slide after rendering the target.
    requestAnimationFrame(async()=>{
      if(destination!==targets)return;
      try{await boardAnimation?.finished}catch{return}
      if(destination!==targets||document.hidden)return;
      for(const el of targets){
        if(el.isConnected)el.classList.add('destinationCue');
      }
    });
  }
  document.addEventListener('animationend',e=>{
    if(e.animationName==='gpcDestination'||e.animationName==='gpcHeadingCue')e.target.classList.remove('destinationCue');
  });
  function scrollHome(){
    window.scrollTo({top:0,behavior:'smooth'});
  }
  const topButton=document.getElementById('backTop');
  const showTop=()=>{topButton.hidden=scrollY<innerHeight*.75};
  window.addEventListener('scroll',showTop,{passive:true});
  showTop();
  return {start,enter,page,section,mark,stopSlide,scrollHome,indicate,clearDestination};
})();
