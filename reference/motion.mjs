// Independently testable motion model. Angles are degrees about the card center.
export const clamp = v => Math.min(1, Math.max(0,v));
export const ease = p => { const x=clamp(p); return x*x*(3-2*x); };
export const wrap = (index,n=3) => ((index%n)+n)%n;
export function pose(spec, mode, progress) {
  const u=ease(progress), m=spec[mode];
  return Object.fromEntries(Object.keys(m.closed).map(k=>[k,m.closed[k].map((v,i)=>v+(m.open[k][i]-v)*u)]));
}
export function detailOpacity(progress) {
  return clamp((progress-.1)/.65);
}
export function pageIntent(currentTarget, delta, count=3) {
  return wrap(currentTarget+delta,count);
}
export function motionSegments(current, target, open, reduce=false) {
  // Each segment is one action. No route mutation until the stack is closed.
  const p=clamp(current.progress), to=open?1:0;
  const seg=[];
  const move=(from,dst)=>{if(Math.abs(from-dst)>1e-8)seg.push({kind:'move',to:dst,duration:reduce?0:Math.round(Math.abs(from-dst)*1000)});};
  if(current.route!==target) {
    move(p,0); seg.push({kind:'route',route:target}); move(0,to);
  } else move(p,to);
  return seg;
}
