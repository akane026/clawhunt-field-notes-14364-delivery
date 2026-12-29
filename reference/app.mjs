import {clamp,pose,detailOpacity,pageIntent,motionSegments} from './motion.mjs';
const q=id=>document.getElementById(id);
const stage=q('stage'), container=q('stage-wrap'), clock=q('clock');
const spec=await fetch('./assets/motion-spec.json').then(r=>{if(!r.ok)throw Error('Motion specification unavailable');return r.json();});
const routes=spec.routes;
const els={back:q('back'),front:q('front'),detail:q('detail')};
const M={route:0,target:0,progress:0,open:false,mode:'desktop',epoch:0,animation:null,busy:false};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const forceReduced=()=>reduced.matches||q('reduce').checked;
const publishRoute=()=>{
  const r=routes[M.route];
  q('cover-image').src='./assets/'+r.image;
  q('cover-image').alt=r.title+' — original illustrated landscape';
  for(const [id,value] of Object.entries({'cover-index':r.index,'cover-title':r.title,'cover-tag':r.tag,'detail-location':r.location,'detail-index':r.index+' / 03','detail-title':r.title,'detail-subtitle':r.subtitle,'detail-copy':r.copy,'route-caption':r.index+' / 03 — '+r.location}))q(id).textContent=value;
  document.documentElement.style.setProperty('--accent',r.accent);
  document.querySelectorAll('.pages button').forEach((b,i)=>b.setAttribute('aria-current',String(i===M.target)));
};
function render() {
  const coords=pose(spec,M.mode,M.progress);
  for(const [k,a] of Object.entries(coords)) {
    els[k].style.transform='translate('+a[0]+'px,'+a[1]+'px) rotate('+a[2]+'deg)';
    els[k].dataset.x=a[0].toFixed(3);els[k].dataset.y=a[1].toFixed(3);els[k].dataset.angle=a[2].toFixed(3);
  }
  const opacity=detailOpacity(M.progress);
  q('detail-content').style.opacity=opacity;
  q('detail').setAttribute('aria-hidden',String(opacity<.9));
  const pct=Math.round(100*M.progress);
  q('progress').value=pct;q('progress-value').value=pct+'%';q('progress-value').textContent=pct+'%';
  q('toggle').innerHTML=M.open?'Close album <span aria-hidden="true">↙</span>':'Open album <span aria-hidden="true">↗</span>';
  q('toggle').setAttribute('aria-pressed',String(M.open));
  stage.dataset.route=String(M.route);stage.dataset.progress=M.progress.toFixed(4);stage.dataset.busy=String(M.busy);
}
function resize(){
  M.mode=window.innerWidth<=spec.breakpoint?'mobile':'desktop';
  const [w,h]=spec.stage[M.mode];
  container.style.aspectRatio=w+'/'+h;
  stage.dataset.mode=M.mode;
  stage.style.transform='scale('+container.clientWidth/w+')';
  render();
}
new ResizeObserver(resize).observe(container);
window.addEventListener('resize',resize);
function stop(){
  M.epoch++;if(M.animation){M.animation.cancel();M.animation=null;}
  M.busy=false;
}
function animateSegment(to,duration,epoch) {
  if(!duration||forceReduced()){M.progress=to;render();return Promise.resolve(epoch===M.epoch);}
  const from=M.progress;
  // WAAPI provides the shared linear timebase; pose() supplies the reference easing.
  const a=clock.animate([{opacity:0},{opacity:1}],{duration,easing:'linear',fill:'both'});
  M.animation=a;
  return new Promise(resolve=>{
    const tick=()=>{
      if(epoch!==M.epoch){resolve(false);return;}
      const t=typeof a.currentTime==='number'?a.currentTime:0;
      M.progress=from+(to-from)*clamp(t/duration);
      render();
      if(t>=duration||a.playState==='finished'){M.progress=to;M.animation=null;a.cancel();render();resolve(true);}
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
async function go(target,open) {
  stop(); const epoch=M.epoch; M.target=target;M.open=open;
  const plan=motionSegments({route:M.route,progress:M.progress},target,open,forceReduced());
  M.busy=plan.some(s=>s.kind==='move'&&s.duration>0);
  document.querySelectorAll('.pages button').forEach((b,i)=>b.setAttribute('aria-current',String(i===target)));
  render();
  for(const step of plan){
    if(epoch!==M.epoch)return;
    if(step.kind==='route'){M.route=step.route;publishRoute();render();}
    else if(!await animateSegment(step.to,step.duration,epoch))return;
  }
  if(epoch===M.epoch){M.busy=false;render();}
}
function seek(val){
  stop();M.target=M.route;M.progress=clamp(val);M.open=M.progress>=.5;publishRoute();render();
}
q('toggle').addEventListener('click',()=>go(M.target,!M.open));
q('prev').addEventListener('click',()=>go(pageIntent(M.target,-1),M.open));
q('next').addEventListener('click',()=>go(pageIntent(M.target,1),M.open));
document.querySelectorAll('.pages button').forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.route),M.open)));
q('progress').addEventListener('input',e=>seek(Number(e.target.value)/100));
q('reduce').addEventListener('change',()=>go(M.target,M.open));
reduced.addEventListener('change',()=>go(M.target,M.open));
q('reset').addEventListener('click',()=>{stop();M.route=M.target=0;M.progress=0;M.open=false;publishRoute();render();});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target===q('progress')||e.target instanceof HTMLInputElement)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(pageIntent(M.target,e.key==='ArrowLeft'?-1:1),M.open);}
  if(e.key==='Escape')go(M.target,false);
});
publishRoute();resize();stage.dataset.ready='true';
