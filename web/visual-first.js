(()=>{
 const {rect,line,txt,circle,path,register}=window.ngVisual;
 const ink='#20364b',teal='#09695c',rust='#ae4217',gold='#ffbc33',sand='#edc78e',plum='#6551ab';
 const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const at=(x,y,s,attrs='')=>'<g transform="translate('+x+' '+y+')" '+attrs+'>'+s+'</g>';
 // 자루 수는 포장에 직접 쓴다. 포장 겉에 그린 빗금은 연필로 세지 않는다.
 const packet=rect(0,0,26,50,'#0f7766',3,'#105c53',1.2)+
  rect(2,2,22,46,'#93d5bc',1)+rect(2,6,22,3,'#35907a')+rect(2,41,22,3,'#35907a')+
  rect(0,14,26,22,teal)+txt(13,30,100,14,'#fff',750,'middle','textLength="23" lengthAdjust="spacingAndGlyphs"');
 const pencil=path('M0 8 L3 0 L6 8Z','#efd0a7','#8f5217',.8)+path('M1.8 3.5 L3 0 L4.2 3.5Z',ink)+
  rect(0,8,6,39,gold,0,'#98581e',.8)+rect(1,9,1.7,37,'#ffe993')+rect(4.4,8,1.3,38,'#c9711b')+
  rect(0,46,6,5,'#e87259',1,'#9c4c38',.7)+rect(0,43,6,3,'#455766');
 function box(j,i){
  const x=7+47*j;
  const carton=path('M1 96 L5 87 H41 L45 96Z','#d9aa6f','#91602d',1)+
    rect(0,96,46,74,'#fae8c8',3,'#986631',1.1)+rect(2,98,42,55,'#8c623e',2)+
    rect(2,155,42,13,sand,1)+line(3,154,43,154,'#986631',1)+rect(18,159,10,4,'#8b5f36',2);
  const loose=at(29,100,pencil,'data-pencil=""')+at(37,100,pencil,'data-pencil=""');
  return at(x,0,carton+loose+at(3,i===0?101:29,'<g class="packet">'+packet+'</g>')+
   (i===1?path('M16 136V89M11 94L16 89L21 94','none','#d2f3e5',2.2,'stroke-linecap="round"'):'')+
   (i>=2?rect(26,97,19,56,'none','#fff4c7',2,2)+txt(15,133,'2',20,'#fff',750):'')+
   (i===0?txt(23,191,'102',16,ink,700):'')
  ,'data-box="'+j+'"');
 }
 register('f-algebra',{
  title:'연필이 든 일곱 상자',height:225,
  steps:['처음','꺼내기','남은 수','전체'],
  next:['100자루씩 꺼내기','남은 연필 세기','식으로 모아 보기'],
  animate(el,a,b){
   if((a===0)===(b===0))return;
   el.querySelectorAll('.packet').forEach((g,j)=>g.animate([{transform:'translateY('+(b===0?-72:72)+'px)'},{transform:'translateY(0)'}],{duration:510,delay:j*55,fill:'backwards',easing:'ease-in-out'}));
  },
  frame(i){
   const ask=['상자 일곱 개에 연필이 102자루씩 들어 있다. 한 상자 안을 살펴보자.','상자마다 한 묶음씩 꺼냈다. 상자 안에 남은 연필은 모두 몇 자루일까?','일곱 상자에 두 자루씩 남았다. 노란 연필을 모두 세어 보자.','꺼낸 연필과 남은 연필을 합하면 처음과 같을까?'][i];
   const label=['한 상자에 100자루 + 2자루','꺼낸 연필　7 × 100 = 700자루','꺼낸 연필　700자루','꺼낸 연필　7 × 100 = 700자루'][i];
   const top=i===0?rect(7,27,326,51,'#e1f2ea',9)+txt(170,59,label,19,teal,750):
    txt(170,21,label,17,teal,700)+line(7,83,331,83,'#8db5a9',1,'stroke-dasharray="4 4"');
   const base=i===0?txt(170,215,'일곱 상자에 똑같이 102자루씩',15,ink):
    i===1?txt(170,202,'남은 연필　2자루일까, 14자루일까?',17,rust,700):
    txt(170,192,'남은 연필　7 × 2 = 14자루',17,rust,750)+txt(170,216,i===2?'2 + 2 + 2 + 2 + 2 + 2 + 2 = 14':'7 × 102 = 700 + 14 = 714',17,ink,700);
   const alt=['일곱 상자 각각에 100이라고 쓰인 초록 포장 한 개와 노란 연필 두 자루가 들어 있다.','일곱 포장을 각 상자 바로 위로 옮겼다. 포장마다 100자루가 들어 있다. 상자마다 노란 연필 두 자루가 그대로 남았다.','일곱 상자 안에 2가 하나씩 표시됐다. 남은 연필은 모두 14자루다.','위쪽 일곱 묶음 700자루와 아래쪽 일곱 쌍 14자루를 합하면 처음과 같은 714자루다.'][i];
   return {ask,svg:top+many(7,j=>box(j,i))+base,alt,
    note:['초록 포장 하나에 100자루가 들었다. 그 옆에 낱개 두 자루가 있다.','700자루는 상자 밖으로 꺼낸 것만 센 수다. 이번에는 상자 안을 보자.','2자루는 한 상자에 남은 수다. ‘두 자루씩’이 일곱 번이므로 14자루가 남았다.','7 × (100 + 2) = 7 × 100 + 7 × 2다. 100에도 2에도 상자 수 7을 곱한다.'][i]};
  }
 });
})();
