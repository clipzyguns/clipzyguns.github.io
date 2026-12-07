/* Deterministic ASCII bouquet, petal burst, and heart choreography. */
const bouquetArt = (() => {
 const TAU=Math.PI*2, blooms=[], greenery=[], petals=[];
 let seed=1210;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const heads=[[-.78,1.04,.18],[.02,1.30,-.12],[.82,1.02,.12],[-1.30,.30,.16],[-.43,.40,.42],[.46,.38,.48],[1.30,.27,.12]];
 for(let flower=0;flower<heads.length;flower++){
  const [cx,cy,cz]=heads[flower];
  for(let layer=0;layer<6;layer++){
   const count=layer<2?4:6,rad=.09+layer*.092;
   for(let p=0;p<count;p++)for(let ti=0;ti<=15;ti++)for(let si=0;si<=12;si++){
    const t=ti/15,s=si/12*2-1,a=p/count*TAU+layer*.66+flower*.9+s*.64*Math.sin(Math.PI*t/2);
    const r=.035+rad*Math.sin(t*1.48),z=.17*(1-t)+.12*Math.cos(s*1.8)*t-layer*.023;
    blooms.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a),z:cz+z,light:.23+.12*t+.55*Math.pow(t,8)+.08*Math.cos(s*2),kind:0,tone:flower%3});
   }
  }
  // Bright curling edges make each blossom read as a rose.
  for(let arm=0;arm<3;arm++)for(let n=0;n<150;n++){
   const t=n/149,a=arm/3*TAU+t*TAU*1.1+flower*.9,r=.035+.48*t;
   blooms.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a),z:cz+.22,light:.72+.22*t,kind:0,tone:flower%3});
  }
  for(let i=0;i<100;i++)for(let k=0;k<3;k++){
   const t=i/99;greenery.push({x:cx*t+(k-1)*.018,y:-2.05+(cy+2.05)*t,z:cz*t-.12,light:.55,kind:1});
  }
 }
 for(const side of [-1,1])for(let l=0;l<3;l++)for(let i=0;i<36;i++)for(let k=0;k<13;k++){
  const t=i/35,s=k/12*2-1;
  greenery.push({x:side*(.12+t*(1.0+l*.14)),y:-1.55+l*.4+t*.68+s*Math.sin(t*Math.PI)*.19,z:-.12+Math.sin(t*Math.PI)*.1,kind:1,light:.35+.4*(1-Math.abs(s))});
 }
 // A little ribbon binding the stems.
 for(let i=0;i<180;i++){
  const a=i/180*TAU;greenery.push({x:.43*Math.sin(a),y:-1.5+.15*Math.sin(a*2),z:.24,kind:0,light:.8,tone:2});
 }
 for(let i=0;i<1100;i++){
  const origin=blooms[Math.floor(random()*blooms.length)],a=random()*TAU,elevation=random()*2-1,speed=.7+random()*1.2;
  const heartAngle=i/1100*TAU,fill=.32+.68*Math.sqrt(random());
  const hx=16*Math.pow(Math.sin(heartAngle),3)/9.8*fill;
  const hy=(13*Math.cos(heartAngle)-5*Math.cos(2*heartAngle)-2*Math.cos(3*heartAngle)-Math.cos(4*heartAngle))/9.8*fill+.22;
  petals.push({...origin,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed*.5-.35,vz:elevation*1.7,hx,hy,hz:(random()-.5)*.22,phase:random()*TAU,size:.035+random()*.035,delay:random()*.75});
 }
 function render(ctx,w,h,time,reduced){
  const mobile=w<700,cell=mobile?3.8:4.4,line=cell*1.35,scale=Math.min(w/5.4,h*.108),cx=w/2,cy=h*.35;
  const grid=new Map(),cols=Math.ceil(w/cell),turn=reduced?0:Math.sin(time*.5)*.11;
  const burst=smooth((time-5)/1.2),gather=smooth((time-9)/5),settled=time>=14;
  function dot(x,y,z,kind,light,tone=0){
   const rx=x*Math.cos(turn)+z*Math.sin(turn),zz=-x*Math.sin(turn)+z*Math.cos(turn),persp=1+zz*.035;
   const gx=Math.round((cx+rx*scale*persp)/cell),gy=Math.round((cy-y*scale*persp)/line);
   if(gx<0||gx>=cols||gy<0||gy*line>=h)return;
   const key=gy*cols+gx,old=grid.get(key);if(!old||zz>old.z)grid.set(key,{x:gx,y:gy,z:zz,kind,light,tone});
  }
  const gentle=reduced?0:Math.sin(time*.8)*.025;
  if(time<5){for(const p of blooms)dot(p.x,p.y+gentle,p.z,p.kind,p.light,p.tone);}
  if(time<6.1){const alpha=1-smooth((time-5)/1.1);for(const p of greenery)dot(p.x,p.y,p.z,p.kind,p.light*alpha,p.tone);}
  if(time>=5){
   for(const p of petals){
    const flight=Math.max(0,time-5),out=1-Math.exp(-flight*2.4),swirl=Math.max(0,flight-.6);
    const px=p.x+p.vx*out+Math.sin(swirl*1.1+p.phase)*.22*out;
    const py=p.y+p.vy*out-.13*swirl+Math.cos(swirl+p.phase)*.18*out;
    const pz=p.z+p.vz*out;
    const g=smooth((time-8.7-p.delay)/4.8);
    const beat=settled&&!reduced?1+.035*Math.pow(Math.sin((time-14)*2.2),4):1;
    const x=px*(1-g)+p.hx*g*beat,y=py*(1-g)+p.hy*g*beat,z=pz*(1-g)+p.hz*g;
    const angle=p.phase+(reduced?0:flight*1.7)*(1-g),len=p.size*(1+.7*(1-g));
    for(let k=-1;k<=1;k++)dot(x+Math.cos(angle)*len*k,y+Math.sin(angle)*len*k,z,p.kind,Math.min(1,.6+p.light*.4),p.tone);
   }
  }
  ctx.font=`${cell*1.4}px "Courier New",monospace`;ctx.textBaseline='top';
  for(const p of grid.values()){
   const a=Math.max(0,Math.min(1,p.light));if(a<.04)continue;
   const palette=p.kind===1?[108,179,122]:p.tone===1?[255,174,194]:p.tone===2?[227,109,157]:[248,139,177];
   ctx.fillStyle=`rgba(${palette.join(',')},${a})`;
   ctx.fillText('.,:;+*#%@'[Math.min(8,Math.floor(a*9))],p.x*cell,p.y*line);
  }
 }
 return {render};
})();
