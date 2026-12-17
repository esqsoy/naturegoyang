// 40번. 같은 굽이에서 무엇을 관찰할 수 있고 무엇은 더 조사해야 할까?
(()=>{
 const {story,line,rect,path,txt,circle,many}=ngVisual;
 const ink='#153346',yellow='#ffe794';
 function tag(x,y,w,s){
  return rect(x-w/2,y-16,w,26,ink,7)+txt(x,y+2,s,15,'white');
 }
 function landscape(){
  return rect(0,0,340,227,'#97b254')+path('M110 24Q161 -4 243 18Q344 47 309 155L244 128Z','#ac712e')
    +path('M0 23C365 19 441 209 0 219V164Q340 88 0 46Z','#187888')
    +path('M75 53Q277 97 60 151Q343 104 75 53Z','#edc77d')
    +many(13,j=>circle(158+j*31%40,94+j*17%26,1.6,'#997638'));
 }
 document.addEventListener('error',ev=>{
  const el=ev.target;
  if(el?.matches?.('image[data-bend]')){ngVisual.bend=false;el.remove()}
  if(el?.matches?.('image[data-mamore]')&&ngVisual.mamore){
   ngVisual.mamore=false;
   // 두 자료 중 하나라도 없으면 날짜가 붙은 비교 전체를 설명용 그림으로 바꾼다.
   const panel=el.closest('.see');
   panel?.querySelector('.see-step[aria-pressed=true]')?.click();
  }
 },true);
 story('e-surface/모래톱과 깎인 둑','같은 굽이의 두 얼굴',[
  ['먼저 보기','물가에서 모래가 쌓인 곳과 흙이 깎인 곳을 찾아보자.','Where has sand accumulated, and where has the stream cut into the bank?','도입에서 내려다본 굽이를 비스듬히 보도록 그린 모식도다. 양쪽 물가의 색과 비탈의 기울기를 비교해 보자.'],
  ['모래가 쌓인 곳','모래톱을 따라 물가로 내려가면 비탈은 얼마나 가파를까?','How steep is the slope down to the water on the sandbar?','짧게 돌아가는 안쪽에 완만한 모래톱이 있다. 물살이 느려지면 흐르는 물이 실어 온 알갱이가 이곳에 쌓이기 쉽다.'],
  ['둑이 깎인 곳','맞은편 물가는 어떻게 다를까?','How does the opposite bank differ?','길게 돌아가는 바깥쪽은 물살이 빨라 둑이 깎이기 쉽다. 가파른 흙벽과 안쪽의 모래톱을 다시 찾아보자.']
 ],i=>{
  let svg=landscape()+(ngVisual.bend?'<image data-bend="" width="340" height="226.667" href="img/bend.png"/>':'');
  if(i)svg+=line(104,102,184,106,ink,2)+circle(184,106,5,yellow,ink,2)+tag(70,105,116,'안쪽 · 모래톱');
  if(i===2)svg+=line(227,39,266,48,'white',2.5)+circle(266,48,5,yellow,ink,2)+tag(162,35,143,'바깥쪽 · 깎인 둑');
  return {svg,alt:'굽이 안쪽의 완만한 모래톱과 바깥쪽의 가파른 흙벽을 마주 보게 그렸다.'};
 },227);

 // 원본 2000×3000. 두 날짜에 똑같은 범위를 확대한다. 관찰 시점 사이의 모습을 만들어 내지 않는다.
 function reach(date){
  return '<image data-mamore="" href="img/mamore'+date+'.jpg" x="-340" y="-390.37" width="1133.3333" height="1700"/>';
 }
 function model(later){
  const water=later?'M68 -5Q180 55 153 89C132 135 88 95 119 147Q148 167 156 231':'M68 -5Q83 55 153 89C248 156 226 194 163 147Q122 121 156 231';
  return rect(0,0,340,227,'#436b54')+path('M173 27Q225 6 219 46Q212 60 174 38','none','#1b3339',7)
    +path(water,'none',later?'#fbd596':'#fffcdf',12);
 }
 ngVisual.scenes.get('e-surface/모래톱과 깎인 둑').anchor='river-bend';
 const label='e-surface/두 시기에 본 물길';
 const qs=[
  ['먼저 찾기','오른쪽 아래를 향해 크게 휘어진 밝은 물길을 따라가 보자.','Trace the bright bend that bulges toward the lower right.'],
  ['다시 찾기','같은 자리에 밝은 물길이 이어질까?','Does the bright channel still run through the same spot?'],
  ['겹쳐 보기','가운데 선을 좌우로 끌자. 물길은 어디서 가장 크게 달라졌을까?','Drag the divider. Where has the river changed course most?']
 ];
 ngVisual.register(label,{anchor:'mamore',title:'물길이 옮겨 간 자리',height:269,steps:qs.map(q=>q[0]),prompts:qs.map(q=>q[2]),
  // 손으로 경계를 밀 때 이미 들인 두 영상을 그대로 두고 보이는 영역만 바꾼다.
  slide(svg,k){
   const crop=svg.querySelector('[data-crop]');
   if(!crop)return false;
   const x=k*3.4;
   crop.setAttribute('width',x);
   svg.querySelector('[data-divider]').setAttribute('transform','translate('+x+' 0)');
   svg.querySelector('[data-before]').setAttribute('opacity',x>=90?1:0);
   svg.querySelector('[data-after]').setAttribute('opacity',x<=247?1:0);
   return true;
  },
  frame(i,k=50){
   const photos=!!ngVisual.mamore,x=k*3.4;
   const before=photos?'1985년':'처음',after=photos?'2014년':'나중';
   const one=photos?reach('85'):model(false),two=photos?reach('14'):model(true);
   let svg='<svg width="340" height="227" viewBox="0 0 340 227">';
   if(i===2){
    svg+=two+'<svg data-crop="" width="'+x+'" height="227" overflow="hidden">'+one+'</svg>'
     +'<g data-divider="" transform="translate('+x+' 0)">'+line(0,0,0,227,'white',3)+circle(0,112,16,ink,'white',2)
     +path('M-3 106l-6 6 6 6M3 106l6 6 -6 6','none','white',2)+'</g>';
   }else{
    svg+=(i?two:one)+'<ellipse cx="196" cy="145" rx="42" ry="30" fill="none" stroke="#ffdf7a" stroke-width="2.5" stroke-dasharray="5 4"/>';
   }
   svg+='</svg>';
   if(i!==1)svg+='<g data-before="" opacity="'+(i===0||x>=90?1:0)+'">'+tag(50,27,76,before)+'</g>';
   if(i!==0)svg+='<g data-after="" opacity="'+(i===1||x<=247?1:0)+'">'+tag(287,200,76,after)+'</g>';
   svg+=txt(170,245,photos?'마모레강 · 같은 구간의 위성 영상':'물길의 변화를 단순화한 모식도',14)
    +txt(170,262,photos?'NASA Earth Observatory · Jesse Allen / USGS':'밝은 선이 그때의 물길이다',13,ink,500);
   const note=photos?['1985년 6월 11일에 촬영한 볼리비아의 마모레강이다. 오른쪽 위에 보이는 어두운 고리를 기준으로 삼고 점선 안쪽 물길의 모양을 기억해 두자.','2014년 7월 13일의 같은 구간이다. 점선 안에는 옛 굽이의 흔적이 남아 있고 밝은 본류는 그 왼쪽으로 지난다.','왼쪽은 1985년, 오른쪽은 2014년이다. 색만 보면 계절이나 촬영 조건에 따라 달라 보일 수 있다. 밝은 물길이 어디로 이어지는지 비교하자.'][i]
    :['오른쪽 위의 어두운 고리를 기준으로 밝은 물길이 어디로 이어지는지 보자.','밝은 물길이 점선 왼쪽으로 지나간다.','두 시기를 나란히 놓았다. 왼쪽은 처음, 오른쪽은 나중 모습이다. 이 그림은 설명용이다.'][i];
   return {svg,note,ask:qs[i][1],alt:note,control:i===2?{label:'왼쪽 그림이 보이는 폭',min:0,max:100,value:k,text:k+'%',track:[0,112,340,112]}:null};
  }
 });
})();
