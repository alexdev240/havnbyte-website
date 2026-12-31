const $=q=>document.querySelector(q);
const menu=$('#menu'),links=$('#links');
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!links.classList.contains('open'));
links.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const canvas=$('canvas');
if(canvas){
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2);
  canvas.width=w*r;canvas.height=h*r;
  const c=canvas.getContext('2d');c.scale(r,r);
  for(const side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   const grad=c.createLinearGradient(0,0,w*.46,0);
   grad.addColorStop(0,'#7771fd');grad.addColorStop(.45,'#7268ff');grad.addColorStop(1,'#5954db00');
   c.strokeStyle=grad;c.fillStyle=grad;
   for(let j=0;j<68;j++){
    c.globalAlpha=(.12+.55*Math.pow(Math.sin(j*.047),6))*(w<700?.5:1);
    c.beginPath();
    for(let i=0;i<130;i++){
     let t=i/130,x=t*w*.46,y=h*(.41+.36*t+.095*Math.sin(6*t+side*2.7+j*.038)+.0035*j-.16*Math.exp(-Math.pow((t-.24)*5,2)));
     c.lineTo(x,y);if(i%2===0&&j%2===0)c.fillRect(x,y,1.3,1.3)
    }
    c.lineWidth=.45;c.stroke()
   }
   c.restore()
  }
 }
 draw();window.addEventListener('resize',draw);
 const screen=$('#screen'),lab=$('#lab'),run=$('#run'),source=$('#source'),status=$('#state'),meter=$('progress');
 let timer=0;
 function render(){
  const size=source.selectedIndex===1?4.8:18.4;
  const n=meter.value;
  $('#file').textContent=source.value.split(' · ')[1];
  $('#cached').textContent=n===100?'0 GB':size+' GB';
  $('#sent').textContent=(size*Math.min(n/92,1)).toFixed(1)+' GB';
  $('#pct').textContent=n+'%';
  $('#count').textContent=n===100?'1 of 1':'0 of 1';
  lab.classList.toggle('idle',!timer);
  lab.classList.toggle('done',n===100);
 }
 function pause(){clearInterval(timer);timer=0;run.textContent='Resume';status.textContent='Paused at '+meter.value+(meter.value>=92?'%. Verification is still pending.':'%. The cache holds the unverified copy.');render()}
 function reset(){clearInterval(timer);timer=0;meter.value=0;run.textContent='Start backup';status.textContent='Ready to receive the backup.';$('#client').textContent=source.value.split(' ')[0];render()}
 source.onchange=reset;reset();$('#reset').onclick=reset;
 run.onclick=()=>{
  if(timer)return pause();
  if(meter.value===100)reset();
  run.textContent='Pause';status.textContent='Uploading from the local cache…';
  timer=setInterval(()=>{
   meter.value++;
   if(meter.value>=92 && meter.value<100)status.textContent='Comparing the remote checksum…';
   if(meter.value===100){clearInterval(timer);timer=0;run.textContent='Replay';status.textContent='✓ Verified in Drive · '+source.value;}
   render();
  },92)
 };
 document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
  document.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  const mode=button.dataset.mode;
  lab.hidden=mode!=='interactive';screen.hidden=!lab.hidden;
  if(lab.hidden){
   if(timer)pause();
   screen.src=mode==='desktop'?'/overview-dark.png':'/mobile-light.png';
   screen.alt=mode==='desktop'?'Desktop dashboard concept':'Mobile overview and file browser concepts'
  }
  $('.bar small').textContent=lab.hidden?'Design preview':'Simulation'
 });
 $('.hero a[href="#demo"]').onclick=()=>$('[data-mode=interactive]').click()
}
document.querySelectorAll('[data-copy]').forEach(button=>{
 button.addEventListener('click',async()=>{
  const block=document.getElementById(button.dataset.copy);
  try{
   await navigator.clipboard.writeText(block.textContent);
   button.textContent='Copied';
  }catch{
   const range=document.createRange();
   range.selectNodeContents(block);
   const selection=window.getSelection();
   selection.removeAllRanges();
   selection.addRange(range);
   button.textContent='Selected';
  }
  setTimeout(()=>{button.textContent='Copy'},2000)
 })
});
if($('#releases')){
 fetch('https://api.github.com/repos/alexdev240/Havnbyte/releases?per_page=5',{referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():[]).then(list=>{
  for(const release of list){
   if(release.tag_name==='v1.0.0-beta.1')continue;
   if(!release.html_url.startsWith('https://github.com/alexdev240/Havnbyte/releases/'))continue;
   const a=document.createElement('a');a.textContent=(release.prerelease?'Preview · ':'Release · ')+release.tag_name+' ↗';a.href=release.html_url;
   $('#releases').append(a,document.createElement('br'))
  }
 }).catch(()=>{})
}
