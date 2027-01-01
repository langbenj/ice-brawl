const $=i=>document.getElementById(i), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rnd=(a,b)=>a+Math.random()*(b-a), hyp=Math.hypot;
const angD=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};

/* ---------- tuning ---------- */
const TUNE=[['speed','Top speed',6,20,.5,12],['push','Push power',8,50,1,26],['glide','Ice friction',0,2,.05,.3],['grip','Edge grip',.5,10,.25,3.6],['hit','Hit power',.5,2.5,.1,1],['aggro','Enemy aggression',.2,2.5,.1,1],['assist','Aim assist',0,1,.1,.6],['shake','Camera shake',0,2,.1,1],['cine','Camera action',0,1.5,.1,1],['rumble','Rumble',0,1,.1,.8]];
const T={boxes:false,god:false};TUNE.forEach(t=>T[t[0]]=t[5]);
try{Object.assign(T,JSON.parse(localStorage.getItem('icebrawl-tune')||'{}'))}catch(e){}
const saveT=()=>{try{localStorage.setItem('icebrawl-tune',JSON.stringify(T))}catch(e){}};
