// Only page numbers, numeric practice results and intervals cross devices.
// Drafts, typed answers, notes, PDF data and the previous app's records stay out.
const studyRecords=(()=>{
 const key='ng.learning.v1', toggle='ng.sync.v1';
 let values={},enabled=false,timer,busy=false,again=false,dirty=false,status='이 기기에 저장';
 try{ values=JSON.parse(localStorage.getItem(key))||{};enabled=localStorage.getItem(toggle)==='on' }catch{}
 function message(s){
   status=s;
   document.querySelectorAll('[data-sync-status]').forEach(el=>el.textContent=s);
 }
 function persist(){
   try{localStorage.setItem(key,JSON.stringify(values));return true}
   catch{message('기기 저장 실패 · 저장 공간 확인');return false}
 }
 function merge(other){
   let changed=false;
   for(const [k,v] of Object.entries(other)){
     if(!Array.isArray(v)||!v.every(Number.isFinite)||!valid(k,v))continue;
     if(!values[k]||values[k][0]<v[0]){values[k]=v;changed=true}
   }
   return changed;
 }
 function valid(k,v){
   const [what,u,id]=k.split('/');
   if(!Object.hasOwn(studyPages,u)||v[0]<0||v[0]>Date.now()+86400000)return false;
   switch(what){
     case 'p':return v.length===2&&Number.isSafeInteger(v[1])&&v[1]>=0;
     case 'c':return v.length===8&&CARDS[u].some(c=>c.id===id);
     case 'q':return v.length===2&&QUIZ_BANK[u]?.some(q=>q.id===id);
     case 'b':return v.length===2&&probList(u).some(p=>p.k===id);
     default:return false;
   }
 }
 function restore(){
   for(const [k,v] of Object.entries(values)){
     const [what,u,id]=k.split('/');
     if(!Object.hasOwn(studyPages,u))continue;
     if(what==='c'&&CARDS[u].some(c=>c.id===id))cst(u)[id]=v.slice(1);
     if(what==='p')places[u]={i:v[1]};
   }
 }
 function get(k){return values[k]?.[1]}
 function set(k,...data){
   if(values[k]&&JSON.stringify(values[k].slice(1))===JSON.stringify(data)&&!k.startsWith('p/'))return;
   values[k]=[Date.now(),...data];dirty=true;
   if(persist()&&enabled){message('저장 중');clearTimeout(timer);timer=setTimeout(sync,900)}
 }
 function last(){return Object.keys(values).filter(k=>k.startsWith('p/')).sort((a,b)=>values[b][0]-values[a][0])[0]?.slice(2)}
 async function sync(){
   if(!enabled)return;
   if(busy){again=true;return}
   busy=true;
   try{
     const url='/api/progress';
     for(let n=0;n<3;n++){
       const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
       if(!res.ok)throw Error();
       const {revision,data}=await res.json();
       if(!enabled)return;
       if(merge(data)){persist();restore();studyTools.nav()}
       if(Object.keys(values).some(k=>!data[k]||data[k][0]<values[k][0])){
         const reply=await fetch(url,{method:'PUT',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,data:values})});
         if(reply.status===409)continue;
         if(!reply.ok)throw Error();
       }
       dirty=false;
       if(enabled)message('동기화 완료');
       return;
     }
     throw Error();
   }catch{if(enabled)message('동기화 대기 · 기기에 저장')}
   finally{busy=false;if(again){again=false;sync()}}
 }
 async function connect(on){
   try{localStorage.setItem(toggle,on?'on':'off')}catch{message('이 기기에서 저장을 허용해 줘.');return}
   enabled=on;
   if(on){message('연결 중');await sync()}else message('이 기기에 저장');
 }
 window.addEventListener('online',sync);
 window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){merge(JSON.parse(e.newValue));restore()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||dirty)sync()});
 return {restore,set,get,last,sync,connect,get enabled(){return enabled},get status(){return status}};
})();
