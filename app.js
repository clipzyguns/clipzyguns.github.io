// Replace this text with your personal birthday letter when it is ready.
const PERSONAL_MESSAGE = "Happy birthday to my amazing princess. We might have our rough days and we might not always see eye to eye, but I’m so glad I met you and have been able to make memories with you. Not a day goes by that I’m not thankful to have met you. In a way, you existing is the biggest gift I could receive, and I know there’s no way I can offer something that big. I hope you like the art and the site; it took a little while.\n\nI love you so much, you couldn’t imagine. I love the way you try and help even if you’re busy or not in the mood. I love the way you try your best to get along with my friends despite them being slow. I love the way you act when you are passionate about something. I love that despite how much you have to deal with on a daily basis, you never give up. I love the way you try so hard for me even though you don’t care for romance and closeness. I love how you deal with all my imperfections and bad wording even though I bug you. I love that even though I annoy you, you continue to love me. I love our pet names and silly memories we’ve made, your laugh and your voice. I love that you accept I’m not a huge talker 24/7 and let me listen. I love that you pay attention to things I am passionate about even if you don’t have the same interests. I love that you always try to help out with everything I do, whether it’s making a game or any of the other things I do.\n\nI really am so incredibly grateful to have you in my life, and I grow more proud of you every single day. I look forward to spending more birthdays together. I can’t wait for the day you, me, and our 20 dogs and cats get to feast on some birthday cake.\n\nHappy birthday, princess,\n\nFrom your biggest fan and Flash, of course.";
const canvas = document.querySelector('#rose'), ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);
$('personalMessage').textContent = PERSONAL_MESSAGE;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let width=0,height=0,dpr=1,playing=false,elapsed=0,last=0,rotation=.4,dragging=false,dragX=0,chapter=-1;
const points=[];
// Layered cupped petals: each point becomes one depth-tested ASCII character.
for(let layer=0;layer<5;layer++){
 const count=5+layer, radius=.24+layer*.27, tall=1.18-layer*.095;
 for(let petal=0;petal<count;petal++){
  const angle=petal/count*Math.PI*2+layer*1.19;
  for(let ti=0;ti<=30;ti++)for(let si=0;si<=24;si++){
   const t=ti/30,s=si/24*2-1,spread=Math.pow(Math.sin(Math.PI*t),.55)*(.38+layer*.05);
   const r=.10+radius*Math.sin(t*1.58)+.12*s*s*t;
   const a=angle+s*spread;
   const y=.15+t*tall-.24*Math.pow(t,5)*(layer/4)+.10*s*s;
   points.push({x:r*Math.cos(a),y:y+.35,z:r*Math.sin(a),kind:0,light:.4+.5*(1-Math.abs(s))+.15*t,phase:angle,t});
  }
 }
}
for(let j=0;j<160;j++)for(let k=0;k<7;k++){
 const y=-2.25+j/160*2.85,a=k/7*Math.PI*2;
 points.push({x:.05*Math.cos(a)+.07*Math.sin(y*1.5),y,z:.05*Math.sin(a),kind:1,light:.6});
}
for(const [side,base,ang] of [[1,-1.35,.2],[-1,-.65,2.7],[1,-.2,1.6]]){
 for(let i=0;i<48;i++)for(let j=0;j<18;j++){
  const t=i/47,s=j/17*2-1,r=t*.95,w=Math.sin(t*Math.PI)*.26*s;
  points.push({x:Math.cos(ang)*r+Math.sin(ang)*w,y:base+t*.46,z:Math.sin(ang)*r-Math.cos(ang)*w,kind:1,light:.4+.45*(1-Math.abs(s))});
 }
}
function resize(){width=innerWidth;height=Math.max(innerHeight,width<700?600:650);dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
addEventListener('resize',resize);resize();
const scenes=[['A LITTLE SOMETHING FOR YOU','Some flowers for my pretty girl.','This one gets to stay, just like me.'],['EVERY LITTLE CHARACTER','A thousand tiny petals.','Coming together to show my love for you.'],['DECEMBER 10','Today belongs to you.','im so proud of you, my sweet girl.'],['WITH LOVE, ALWAYS','Happy birthday, Karila.','a bouquet of special flowers just for you.']];
function updateStory(){const ch=Math.min(3,Math.floor(elapsed/8));if(ch!==chapter){chapter=ch;const s=scenes[ch];$('chapter').textContent=s[0];$('line').textContent=s[1];$('detail').textContent=s[2];} $('progress').style.width=Math.min(100,elapsed/28*100)+'%';if(elapsed>=24){$('end').hidden=false;$('skip').hidden=true;}}
function start(){document.querySelector('.corner-clip').hidden=true;$('cornerVideo').pause();playing=true;elapsed=0;chapter=-1;$('intro').hidden=true;$('story').hidden=false;$('end').hidden=true;$('skip').hidden=false;updateStory();}
$('start').onclick=start;$('replay').onclick=start;
$('skip').onclick=()=>{elapsed=24;updateStory();};
$('letterButton').onclick=()=>{$('letter').showModal();};$('close').onclick=()=>{$('letter').close();};
canvas.addEventListener('pointerdown',e=>{dragging=true;dragX=e.clientX;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(dragging){rotation+=(e.clientX-dragX)*.012;dragX=e.clientX;}});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
document.addEventListener('visibilitychange',()=>{last=0;});
function frame(now){requestAnimationFrame(frame);const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(document.hidden)return;if(!reduced&&!dragging)rotation+=dt*.28;if(playing){if(!window.artPreviewPaused)elapsed+=dt;updateStory();}ctx.clearRect(0,0,width,height);
 if(playing){bouquetArt.render(ctx,width,height,elapsed,reduced);return;}
 const mobile=width<700,centerX=playing?width*.5:width*(mobile?.67:.73),centerY=playing?height*.40:height*(mobile?.62:.49);
 const scale=Math.min(width*(mobile?.23:.17),height*(playing?.125:.195));
 const cell=mobile?5.7:7, row=cell*1.45, cols=Math.ceil(width/cell), grid=new Map();
 const bloom=playing?Math.min(1,.12+elapsed/6):1, ca=Math.cos(rotation),sa=Math.sin(rotation);
 function plot(x,y,z,kind,light){const rx=x*ca+z*sa,rz=-x*sa+z*ca,ry=y*.94-rz*.342,zz=y*.342+rz*.94,perspective=5/(5-zz*.25);const sx=Math.floor((centerX+rx*scale*perspective)/cell),sy=Math.floor((centerY-ry*scale*perspective)/row);if(sx<0||sx>=cols||sy<0||sy*row>height)return;const key=sy*cols+sx;if(!grid.has(key)||grid.get(key).z<zz)grid.set(key,{x:sx,y:sy,z:zz,kind,light});}
 for(const p of points){const b=p.kind===0?bloom:1;plot(p.x*b,p.y,p.z*b,p.kind,p.light);}
 if(!reduced)for(let i=0;i<22;i++){const t=rotation*.6+i*2.399,r=1.6+(i%4)*.23,y=((i*.69-rotation*.6)%4.9+4.9)%4.9-2.3;for(let j=0;j<12;j++)plot(Math.cos(t)*r+(j%3)*.04,y+Math.floor(j/3)*.04,Math.sin(t)*r,0,.55);}
 ctx.font=`${cell*1.38}px "Courier New",monospace`;ctx.textBaseline='top';const chars='.,:;+=*#%@';
 for(const p of grid.values()){const light=Math.max(.18,Math.min(1,p.light*(.7+(p.z+2)/9)));ctx.fillStyle=p.kind===1?`rgba(112,183,113,${light})`:`rgba(246,${Math.round(100+light*65)},${Math.round(155+light*48)},${light})`;ctx.fillText(chars[Math.min(9,Math.floor(light*10))],p.x*cell,p.y*row);}
}
requestAnimationFrame(frame);

