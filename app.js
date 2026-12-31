'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const header=$('.hero'),air=$('#air'),flower=$('.bloom');
let burst=-20, visible=true;
function scaleCanvas(c){
  const {width:w,height:h}=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return [g,w,h]
}
function breeze(t){
 const [g,w,h]=scaleCanvas(air),m=Math.min(1,w/1050),total=w<720?24:43;
 const boost=Math.max(0,1-(t-burst)/2.4);
 for(let side=0;side<2;side++){
  g.save();if(side){g.translate(w,0);g.scale(-1,1)}
  const end=w*.49, grad=g.createLinearGradient(0,0,end,0);
  const col=side?'94,114,224':'188,84,183';
  grad.addColorStop(0,'rgba('+col+',.35)');grad.addColorStop(.50,'rgba('+col+',.17)');grad.addColorStop(.84,'rgba('+col+',0)');
  g.strokeStyle=grad;g.lineWidth=.85;
  const line=(x,k)=>{
   const u=x/end,phase=t*.56+side*2+u*5;
   const a=62*Math.cos(4.1*u+side*1.5-.7+t*.24)+49*Math.sin(9*u+phase*.8+k);
   const b=(k-.5)*(104+86*Math.sin(6.5*u+phase))+35*Math.sin(19*u+k*1.8-t*.7)*boost;
   return Math.min(159,h*.37)*m+22+Math.max(.39,m)*(a+b)*(1-u*.63)
  };
  for(let i=0;i<total;i++){
   const k=i/(total-1);
   g.beginPath();for(let x=-2;x<=end;x+=4)g.lineTo(x,line(x,k));g.stroke();
  }
  for(let j=0;j<67;j++){
   const u=(j*.73856+t*(.016+.001*(j%11)))%.97, x=u*end;
   let y=line(x,((j*43)%67)/67)+(j%5===0?Math.cos(j*3)*53:0)*m;
   g.save();g.translate(x,y);g.rotate(t*.33+j);g.globalAlpha=Math.min(.76,Math.max(0,1-u*1.32)**1.6*.98);
   const r=(1+(j%7)*.23)*(.68+m*.3);
   g.fillStyle=j%3===0?'#d47cc6':side?'#8298e6':'#ad74db';
   if(j%9===1&&flower.firstElementChild.naturalWidth){const s=((j%4)*5+9)*m+6;g.drawImage(flower.firstElementChild,-s/2,-s/2,s,s)}
   else{g.beginPath();g.ellipse(0,0,r*(j%6?1:3),r,0,0,Math.PI*2);g.fill()}g.restore()
  }g.restore()
 }
}
flower.onclick=()=>{burst=performance.now()/1000;if(!reduce.matches)flower.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:1550,easing:'cubic-bezier(.2,.7,.1,1)'})};
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(header);
let drawn=-1;
function wind(ms){if(visible&&!reduce.matches&&ms-drawn>40){breeze(ms/1000);drawn=ms}requestAnimationFrame(wind)}
breeze(0);requestAnimationFrame(wind);
window.addEventListener('resize',()=>breeze(0));
flower.firstElementChild.onload=()=>breeze(0);

const scenes=[
 {slug:'direction',title:'Direction',main:['Doorbell','Footsteps'],icon:['bell','walk'],q:'Which side does the doorbell ring from?',opts:['Behind you','Your left','Your right','Straight ahead'],correct:[2,1],sounds:['Knocks and a ticking clock','A doorbell and footsteps','Typing and a microwave beep','A fan and running water'],first:1,
 explain:['The bell rings on your right as the footsteps move across the room.','The bell has moved to your left. The footsteps follow the same path.'],intervals:v=>[[1,2.48],[.36,.92,1.53,2.21,3.05,4.65,5.26,5.84,6.49,7.08,7.67,8.23,8.84]],
 points:(v,t)=>[[v?121:419,74],[93+354*Math.max(0,Math.min(1,(t-.36)/8.48)),183]]},
 {slug:'order',title:'Order',main:['Doorbell','Microwave','Footsteps'],icon:['bell','beep','walk'],q:'Which comes first, the bell or the beep?',opts:['The doorbell','The microwave beep','Both start together','Neither sound occurs'],correct:[0,1],sounds:['A kettle, typing and speech','A doorbell, laughter and typing','A microwave beep and knocks','Footsteps, a doorbell and a microwave beep'],first:3,
 explain:['The doorbell starts at 0.6 s. The microwave beeps later, at 6.3 s.','The microwave beeps at 1.1 s, before the doorbell starts at 5.6 s.'],intervals:v=>[v?[5.55,7.03]:[.58,2.06],v?[1.1]:[6.32],[.36,.92,1.53,2.21,3.05,4.65,5.26,5.84,6.49,7.08,7.67,8.23,8.84]],
 points:(v,t)=>[[416,78],[267,65],[93+354*Math.max(0,Math.min(1,(t-.36)/8.48)),183]]},
 {slug:'count',title:'Counting',main:['Knocks','Keyboard'],icon:['door','key'],q:'How many knocks do you hear?',opts:['Three','Five','Six','Seven'],correct:[1,3],sounds:['Keyboard typing and knocks','Footsteps and a doorbell','Knocks and running water','Typing and a ringing phone'],first:0,
 explain:['Two knocks are followed by three more. The quicker clicks come from the keyboard.','Two extra knocks bring the total to seven. The typing is unchanged.'],intervals:v=>[v?[2.34,2.71,3.19,4.83,5.38,5.82,6.41]:[2.34,2.71,5.38,5.82,6.41],[.28,3.15,7.77]],
 points:()=>[[433,86],[131,152]]}
];
let mode=0,v=0,step=0,answers=[-1,-1],audio=$('#audio'),play=$('#play'),seek=$('#seek'),next=$('#next'),canvas=$('#waveform'),hidden=false,session=0;
const scene=()=>scenes[mode],key=()=>scene().slug+'-'+(v?'b':'a');
const marks=Array.from({length:96},(_,i)=>{const a=i*Math.PI/48,r=i%4?1.02:1.045;return '<path d="M'+219*Math.cos(a)+' '+101*Math.sin(a)+'L'+219*r*Math.cos(a)+' '+101*r*Math.sin(a)+'"/>'}).join('');
$('#ticks').innerHTML=marks;
function map(){
 $('#routes').innerHTML=mode===2?'':'<path stroke="#297e9e" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 6" d="M93 183H447"/><path d="m440 177 7 6-7 6" stroke="#297e9e" stroke-width="1.6" fill="none"/>';
 $('#emitters').innerHTML=scene().main.map((label,i)=>{
  const color=scene().icon[i]==='beep'?'#b55726':i===0?'#863ace':'#087795';
  return '<g class="source" style="color:'+color+'"><circle class="rad" r="29"/><circle class="pulse" r="26"/><circle r="18" fill="currentColor"/><svg class="glyph" x="-11" y="-11" width="22" height="22" viewBox="0 0 24 24"><use href="#i-'+scene().icon[i]+'" width="24" height="24"/></svg><text y="-32">'+label+'</text></g>'
 }).join('');
 $('#space').setAttribute('aria-label','Illustration with '+scene().main.join(', ')+'. Hide the map for audio only.');
 paint()
}
function paint(){
 const t=Math.min(10,audio.currentTime||0),d=scene(),points=d.points(v,t),times=d.intervals(v);
 const els=$$('.source');
 els.forEach((node,i)=>{
  const p=points[i],at=times[i].filter(e=>e<=t).pop();
  let dt=t-at;
  if(d.icon[i]==='key'&&dt<[1.66,2.96,1.88][times[i].indexOf(at)]) dt%=.205;
  const strength=Number.isFinite(dt)?Math.max(0,1-dt/(d.icon[i]==='bell'?1.25:d.icon[i]==='beep'?1.04:.46)):0;
  node.setAttribute('transform','translate('+p.join(' ')+')');
  const u=reduce.matches?0:strength;
  node.querySelector('.pulse').setAttribute('r',22+25*(1-u));
  node.querySelector('.pulse').style.opacity=u;
  node.querySelector('.rad').setAttribute('r',27+9*u);
  node.querySelector('.rad').style.opacity=.12+.26*strength;
  node.querySelector('text').setAttribute('y',p[1]>120?36:(p[0]===267?-25:-31));
 });
 const [g,w,h]=scaleCanvas(canvas),arr=waves[key()],n=Math.floor(w/3);
 for(let i=0;i<n;i++){
  let height=Math.max(2.5,arr[Math.floor(i*arr.length/n)]*.37);
  g.fillStyle=(i/n)<t/10?'#6640ba':'#a397c9';
  g.fillRect(i*w/n,(h-height)/2,1.9,height)
 }
 g.fillStyle='#6943bb';g.fillRect(Math.min(w-2,t*w/10),0,2,h);
 seek.value=t;$('#time').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:10'
}
new ResizeObserver(paint).observe(canvas);
let frame;
function tick(){paint();if(!audio.paused)frame=requestAnimationFrame(tick)}
function playback(){const is=!audio.paused;play.setAttribute('aria-label',is?'Pause audio':'Play audio');play.innerHTML='<svg><use href="#i-'+(is?'pause':'play')+'"/></svg>';cancelAnimationFrame(frame);tick()}
audio.onplay=audio.onpause=audio.onended=playback;audio.ontimeupdate=()=>{if(audio.paused)paint()};
play.onclick=async()=>{if(!audio.paused){audio.pause();return}if(audio.ended||audio.currentTime>=9.99)audio.currentTime=0;const id=session;try{await audio.play()}catch(e){if(id===session&&e.name!=='AbortError')$('#time').textContent='Retry playback'}};
seek.oninput=()=>{audio.currentTime=+seek.value;paint()};
$('#view').onclick=()=>{hidden=!hidden;$('#space').style.visibility=hidden?'hidden':'visible';$('#blind').hidden=!hidden;$('#view span').textContent=hidden?'Show map':'Hide map';$('#view').setAttribute('aria-pressed',!hidden)};
function renderQuiz(){
 const d=scene(),correct=[d.first,d.correct[v]],opts=[d.sounds,d.opts],done=step===2;
 $('#progress').textContent=['Stage 1 · Recognition','Stage 2 · '+d.title,'Scene '+(v?'B':'A')+' · Answers'][step];
 $('#question').textContent=done?(answers.includes(-1)?'What happened in this scene?':(answers.filter((a,i)=>a===correct[i]).length+' of 2 correct')):step?d.q:'Which sounds do you hear?';
 $('#choices').replaceChildren();$('#review').replaceChildren();
 $('#reveal').hidden=done;next.disabled=!done&&answers[step]<0;
 next.textContent=done?(v?'Next task →':'Try scene B →'):step?'Check answers →':'Next question →';
 if(done){
  $('#review').innerHTML=correct.map((c,i)=>'<div class="answer"><strong>'+ (i+1)+'. '+opts[i][c]+'</strong><small>'+(answers[i]===-1?(i?d.q:'Which sounds do you hear?'):answers[i]===c?'Correct':'Your choice: '+opts[i][answers[i]])+'</small></div>').join('')+'<p>'+d.explain[v]+'</p>'
 }else{
  opts[step].forEach((s,i)=>{const b=document.createElement('button');b.innerHTML='<b>'+('ABCD'[i])+'</b><span>'+s+'</span>';b.setAttribute('aria-pressed',answers[step]===i);b.onclick=()=>{answers[step]=i;$$('#choices button').forEach(o=>o.setAttribute('aria-pressed',o===b));next.disabled=false};$('#choices').appendChild(b)})
 }
}
function reset(){step=0;answers=[-1,-1];renderQuiz()}
function load(m,k){
 session++;audio.pause();mode=m;v=k;const file=key();
 audio.src=typeof embeddedAudio==='undefined'?'assets/'+file+'.mp3':embeddedAudio[file];
 audio.load();$$('[data-id]').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));$$('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',i===v));reset();map();playback()
}
next.onclick=()=>{if(step===2){load(v?(mode+1)%3:mode,v?0:1);if(innerWidth<761)$('.lab').scrollIntoView();play.focus({preventScroll:true})}else if(answers[step]!==-1){step++;renderQuiz();$('#choices button')?.focus({preventScroll:true})}};
$('#reveal').onclick=()=>{step=2;renderQuiz()};$('#reset').onclick=()=>{audio.pause();audio.currentTime=0;paint();reset()};
$$('[data-scene]').forEach((b,i)=>b.onclick=()=>{if(i!==v)load(mode,i)});
$$('[data-id]').forEach((b,i)=>b.onclick=()=>{if(i!==mode)load(i,0)});
load(0,0);
