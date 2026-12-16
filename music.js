'use strict';
const track=document.querySelector('#first');
const replay=document.querySelector('#again');
const sound=document.querySelector('#sound');

function updateSound(){
  const playing=!track.paused && !track.ended && !track.muted;
  sound.setAttribute('aria-pressed',String(playing));
  sound.title=playing?'بێدەنگکردن':'پەخشکردنی دەنگ';
  replay.hidden=!track.ended;
}
function playSound(){
  track.muted=false;
  track.play().then(updateSound).catch(updateSound);
}
for(const event of ['playing','pause','ended','volumechange','error']){
  track.addEventListener(event,updateSound);
}
sound.onclick=()=>{
  if(track.paused || track.ended){
    if(track.ended)track.currentTime=0;
    playSound();
  }else{
    track.muted=!track.muted;
  }
  updateSound();
};
replay.onclick=()=>{
  start=null;
  burst=-10;
  track.currentTime=0;
  replay.hidden=true;
  track.play().then(updateSound).catch(updateSound);
};
track.src=soundSource;
playSound();
