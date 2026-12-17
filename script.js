$(function(){
  const $world=$("#world"), $player=$("#player"), $overlay=$("#overlay");
  let running=false, paused=false, x=70, y=0, vy=0, speed=0, score=0, coins=0, level=1;
  let platforms=[], coinItems=[], enemies=[], keys={}, goalX=0, worldWidth=1900, camera=0;
  let audioCtx=null, soundOn=true, lastTime=0, animationId=null;

  function beep(freq=550,duration=.09,type="sine"){
    if(!soundOn)return;
    try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=.045;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.stop(audioCtx.currentTime+duration)}catch(e){}
  }
  function buildLevel(){
    $world.empty().append($player);
    platforms=[];coinItems=[];enemies=[];
    worldWidth=1900+(level-1)*350; goalX=worldWidth-105;
    const platformData=[[260,300,120],[470,250,130],[700,315,150],[950,260,130],[1190,310,150],[1450,245,145],[1680,300,120]];
    platformData.forEach((p,i)=>{let el=$('<div class="platform">').css({left:p[0],bottom:p[1],width:p[2]});$world.append(el);platforms.push({x:p[0],y:430-p[1],w:p[2],h:15})});
    for(let i=0;i<16+level*2;i++){
      let cx=190+i*95, cy=(i%3===0?245:(i%3===1?310:190));
      let el=$('<div class="coin">').css({left:cx,top:cy});$world.append(el);coinItems.push({x:cx,y:cy,el,got:false});
    }
    for(let i=0;i<5+level;i++){
      let ex=390+i*260, el=$('<div class="enemy">').css({left:ex,bottom:48});$world.append(el);
      enemies.push({x:ex,start:ex,min:ex-45,max:ex+65,dir:1,el});
    }
    $world.append($('<div class="flag">').css("left",goalX));
    $world.css("width",worldWidth+"px");
    x=70;y=0;vy=0;camera=0;render();
  }
  function render(){
    $player.css({left:x, bottom:48+y});
    $("#world").css("transform","translateX("+(-camera)+"px)");
    $("#score").text(score);$("#coins").text(coins);$("#level").text(level);
  }
  function start(){
    if(animationId)cancelAnimationFrame(animationId);
    score=0;coins=0;level=1;buildLevel();running=true;paused=false;
    $overlay.hide();$("#pause-btn").text("Ⅱ Pause");lastTime=performance.now();animationId=requestAnimationFrame(loop);beep(660,.12);
  }
  function showMessage(title,msg,button){
    running=false;paused=false;
    $("#overlay-title").text(title);$("#overlay-text").text(msg);$("#start-btn").text(button||"Play Again");$overlay.css("display","grid");
  }
  function loop(now){
    if(!running||paused)return;
    let dt=Math.min((now-lastTime)/16.67,2);lastTime=now;
    let direction=(keys.ArrowRight||keys.right?1:0)-(keys.ArrowLeft||keys.left?1:0);
    speed=direction*4.1; x=Math.max(0,Math.min(worldWidth-35,x+speed*dt));
    if((keys.Space||keys.ArrowUp||keys.jump)&&y<=1){vy=11.5;beep(390,.08)}
    vy-=.58*dt;y+=vy*dt;
    let groundY=0;
    // Land on the ground or on a platform while falling.
    if(y<0){y=0;vy=0}
    const feet=430-(48+y);
    platforms.forEach(p=>{
      let playerLeft=x+camera, playerRight=playerLeft+30;
      if(vy<=0&&playerRight>p.x&&playerLeft<p.x+p.w&&feet<=p.y+4&&feet>=p.y-13){y=430-48-p.y;vy=0}
    });
    coinItems.forEach(c=>{
      if(!c.got&&Math.abs((x+camera+17)-(c.x+10))<27&&Math.abs((430-(48+y+22))-(c.y+10))<30){
        c.got=true;c.el.remove();coins++;score+=10;beep(880,.1,"triangle");
      }
    });
    enemies.forEach(e=>{
      e.x+=e.dir*(1.15+level*.15)*dt;if(e.x<e.min||e.x>e.max)e.dir*=-1;e.el.css("left",e.x);
      let px=x+camera;
      if(Math.abs(px+17-(e.x+15))<27&&Math.abs(y)<25){showMessage("Game Over!","A little creature caught you. Give it another try!","Try Again");beep(130,.4,"sawtooth")}
    });
    camera=Math.max(0,Math.min(worldWidth-$("#game").width(),x-$("#game").width()*.35));
    if(x+camera>=goalX-25){score+=coins*5; if(level<3){level++;buildLevel();beep(720,.18,"triangle")}else{showMessage("You Win!","Amazing adventure! Final score: "+score,"Play Again");beep(980,.35,"triangle")}}
    render();animationId=requestAnimationFrame(loop);
  }
  $("#start-btn").on("click",start);
  $("#restart-btn").on("click",start);
  $("#pause-btn").on("click",function(){
    if(!running)return;
    paused=!paused;$(this).text(paused?"▶ Resume":"Ⅱ Pause");
    if(!paused){lastTime=performance.now();animationId=requestAnimationFrame(loop)}
  });
  $("#sound-btn").on("click",function(){soundOn=!soundOn;$(this).text("♫ Sound: "+(soundOn?"On":"Off"));if(soundOn)beep()});
  $(document).on("keydown",function(e){
    if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();
    keys[e.code]=true;
    if(e.code==="KeyP"&&running)$("#pause-btn").trigger("click");
  }).on("keyup",e=>{keys[e.code]=false});
  function holdButton(selector,key){$(selector).on("pointerdown",e=>{e.preventDefault();keys[key]=true}).on("pointerup pointerleave pointercancel",()=>{keys[key]=false})}
  holdButton("#left-btn","left");holdButton("#right-btn","right");holdButton("#jump-btn","jump");
  buildLevel();
});
