// 28~35. 한 장면에서 관찰한 수와 그 수가 뜻하는 바를 구분한다.
(()=>{
 const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
 const blue='#205c95',teal='#056652',rust='#a03b1b',gray='#72818d',sky='#ccdef3',sun='#ffd180',mint='#c9e9de',dash='stroke-dasharray="4 4"';
 story('c-atom','금박을 통과한 입자의 길',[
  ['멀리서','금박을 통과한 입자들은 주로 어디로 갈까?','Where do most particles go after crossing the foil?','대부분은 거의 곧게 나아간다. 아주 드물게 되돌아온 입자 하나를 눈에 띄게 그렸다. 선의 개수는 실제 비율과 다르다.'],
  ['가까이서','입자의 길을 따라가 보자. 어디서 크게 휠까?','Where does the path bend most sharply?','양전하를 띤 입자가 역시 양전하를 띤 원자핵 가까이 오면 큰 힘을 받아 휘어진다. 크기와 거리는 과장했다.'],
  ['정면에서','입자가 원자핵을 정면으로 향하면 어떻게 될까?','What happens on a head-on approach to the nucleus?','가까워질수록 서로 세게 밀어낸다. 무거운 핵은 거의 움직이지 않고, 입자는 핵에 닿기 전에 멈췄다가 되돌아간다. 왕복하는 길을 조금 벌려 그렸다.']
 ],i=>{
  let svg=txt(170,26,['얇은 금박','금 원자핵 하나를 확대','정면으로 다가가는 입자'][i]);
  if(!i)svg+=rect(164,39,12,151,sun,1)+many(7,j=>arrow(24,51+j*21,312,51+j*21+(j%3-1)*3,teal,2))
   +path('M24 127H159Q181 127 147 144L40 204','none',rust,3)+arrow(58,194,40,204,rust);
  else{
   svg+=circle(193,121,19,sun,rust)+txt(193,127,'+',20,rust);
   if(i===1)svg+=path('M23 74Q182 74 223 58L299 39','none',teal,3)+arrow(280,44,299,39,teal)
    +path('M23 139C160 139 175 143 131 180L98 204','none',rust,3)+arrow(118,190,98,204,rust);
   else svg+=arrow(24,116,127,116,teal)+path('M127 116H142Q150 121 142 126H27','none',rust,3)+arrow(53,126,24,126,rust)
    +circle(145,121,7,rust)+txt(81,91,'다가갈 때',15,teal)+txt(81,157,'되돌아갈 때',15,rust)+txt(235,163,'원자핵',15,rust);
  }
  return {svg:svg+txt(170,231,['거의 직진 · 드물게 되돌아옴','가까이 지날수록 크게 휜다','두 양전하 사이의 척력'][i],15),alt:['금박 앞쪽으로 되돌아온 입자는 드물다.','원자핵 근처에서 더 큰 각도로 휜다.','정면으로 향한 입자는 핵에 닿기 전에 되돌아간다.'][i]};
 });
 story('f-count','선 하나에 방향은 몇 개일까?',[
  ['두 곳','가에서 나로 놓은 선을 거꾸로 쓸 수 있을까?','Can we use the same line in reverse?','가와 나를 잇는 선 하나면 두 곳 모두 신호를 보낼 수 있다.'],
  ['모든 쌍','다를 연결하려면 선을 몇 개 더 놓아야 할까?','How many more lines connect the third station to the other two?','가와 다, 나와 다를 이으면 끝이다. 세 곳에서 두 곳을 고르는 조합은 세 가지다.'],
  ['출발과 도착','보내는 곳을 먼저 고르면 도착지는 몇 곳일까?','Once we choose a sender, how many destinations are possible?','출발지 세 곳마다 도착지 두 곳이 있다. 방향을 구별하는 순열은 3 × 2 = 6가지다.']
 ],i=>{
  const pts=[[54,170],[286,170],[170,52]];
  let svg='';
  for(const [a,b] of [[0,1],[1,2],[2,0]].slice(0,i?3:1)){
   const [x,y]=pts[a],[X,Y]=pts[b],d=Math.hypot(X-x,Y-y),u=(X-x)/d,v=(Y-y)/d;
   if(i<2)svg+=line(x,y,X,Y,teal,4);
   else for(const s of [-1,1]){
    const ox=(x+X)/2-7*s*v,oy=(y+Y)/2+7*s*u;
    svg+=arrow(ox-s*u*(d/2-25),oy-s*v*(d/2-25),ox+s*u*(d/2-25),oy+s*v*(d/2-25),s===1?teal:rust);
   }
  }
  svg+=many(3,j=>circle(...pts[j],21,j===2&&!i?'#e0e4e6':mint)+txt(pts[j][0],pts[j][1]+6,'가나다'[j],17));
  return {svg:svg+txt(170,225,['가와 나 사이에 선 1개','선 3개','선 3개 × 두 방향 = 6가지'][i]),alt:['가와 나 사이에 선 하나.','세 변으로 잇는 세 관측소.','각 변에 반대 방향의 두 화살표.'][i]};
 });
 story('c-mole','먼저 다 쓰는 물질',[
  ['반응 전','수소와 산소의 질량은 몇 배 차이일까?','How many times as much oxygen as hydrogen do we have by mass?','작은 칸 하나가 1 g이다. 같은 질량을 나타낼 때 칸의 크기도 같게 그렸다.'],
  ['반응 후','물 9 g을 만든 질량은 어디서 왔을까?','Where did the 9 g of water come from?','수소 1 g과 산소 8 g이 모두 물에 들어갔다. 물 속에서도 각각의 몫을 같은 색으로 표시했다.'],
  ['산소 추가','산소만 더하면 물은 얼마나 더 생길까?','How much extra water forms if we add only oxygen?','이 예의 질량비로 계산하면 수소 1 g과 반응할 산소는 8 g뿐이다. 나머지 산소는 그대로 남는다.']
 ],(i,k=16)=>{
  const n=i===2?k:8;
  const bar=(y,t,m,c,start=0)=>txt(12,y+5,t,14,c,600,'start')+many(m,j=>rect(88+(j+start)*15,y-12,14,24,c,2));
  const svg=bar(38,'수소 1 g',1,blue)+bar(85,'산소 '+n+' g',n,rust)+line(14,115,327,115,gray,1)
    +(i?bar(145,'물 9 g',1,blue)+bar(145,'',8,rust,1):'')+(n>8?bar(185,'산소 '+(n-8)+' g',n-8,rust,8):'')
    +txt(170,226,!i?'한 칸은 1 g':n>8?'남은 산소 '+(n-8)+' g':'남은 산소 0 g');
  return {svg,alt:'수소 1 g, 산소 '+n+' g.'+(i?' 물 9 g이 생기고 산소 '+(n-8)+' g이 남는다.':''),control:i===2?{min:8,max:16,value:n,label:'처음 산소의 질량',text:n+' g'}:null};
 });
 story('f-stats','한 번의 기록과 여러 번의 평균',[
  ['기록 다섯 개','가운데 점에서 양쪽으로 얼마나 떨어져 있을까?','How far is each observation from the middle dot?','다섯 기록이 평균 0.640초의 양쪽으로 두 개씩 있다. 아래에서는 같은 실험을 여러 묶음 되풀이한다고 생각하자.'],
  ['다섯 번씩','기록 하나와 다섯 번의 평균 중 어느 쪽이 덜 흔들릴까?','Which varies less, one reading or a mean of five?','막대 길이는 표준편차에 비례한다. 한 번 잴 때의 표준편차를 0.032초로 가정했다. 다섯 번씩 독립적으로 재면 평균의 표준편차는 그 값의 약 45%다.'],
  ['횟수 바꾸기','한 묶음의 기록 수를 네 배로 늘리면 어느 막대가 절반이 될까?','Which bar halves in length when the group size quadruples?','한 번 재는 방법은 그대로다. 독립적인 기록 n개의 평균을 낼 때마다 생기는 차이는 표준편차로 재면 처음의 1/√n이다.']
 ],(i,k=20)=>{
  const n=i===2?k:5;
  let svg=txt(170,30,'다섯 번의 낙하 시간 (초)')+line(34,116,306,116,gray)+many(5,j=>circle(50+j*60,116,7,j===2?rust:teal)+txt(50+j*60,147,(.60+j*.02).toFixed(2),15))+txt(170,201,'평균 0.640초',17,rust);
  if(i)svg=many(2,j=>{
   const s=j?Math.sqrt(n):1,y=53+j*90;
   return txt(170,y-18,(j?n+'회 평균':'한 번의 기록')+'    '+(.032/s).toFixed(4)+'초',16,j?teal:blue)+rect(40,y,260/s,24,j?teal:blue,4);
  })+txt(170,216,'표준편차의 크기');
  return {svg,alt:i?'한 번의 표준편차는 0.032초, '+n+'회 평균은 약 '+(.032/Math.sqrt(n)).toFixed(4)+'초.':'0.60초부터 0.68초까지 0.02초 간격인 다섯 점.',control:i===2?{min:1,max:20,value:k,label:'한 묶음의 기록 수',text:k+'회'}:null};
 });
 story('c-periodic','맨 바깥 껍질을 찾아서',[
  ['리튬','전자 세 개 중 가장 바깥에 있는 것은 몇 개일까?','How many of lithium’s three electrons are in its outer shell?','안쪽에 둘, 그 바깥에 하나가 있다. 원은 전자 수를 세기 위한 껍질 표시다. 전자가 도는 길을 그린 것은 아니다.'],
  ['나트륨','전자 여덟 개가 더 있는데 바깥에 몇 개가 보일까?','Sodium has eight more electrons. How many are in its outer shell?','두 번째 껍질까지 2개와 8개가 들어 있고 세 번째에 하나가 있다.'],
  ['칼륨','껍질이 하나 더 생겨도 같은 점은 무엇일까?','What stays the same when potassium adds another shell?','바닥상태의 칼륨에서는 세 번째에 8개, 네 번째에 하나가 있다. 세 원자 모두 맨 바깥 전자 하나를 잃으면 바로 앞 비활성 기체와 전자 수가 같아진다.']
 ],i=>{
  const counts=[[2,1],[2,8,1],[2,8,8,1]][i];
  let svg=circle(170,106,10,sun)+txt(170,111,'+',14);
  counts.forEach((m,j)=>{
   const r=25+21*j;
   svg+=circle(170,106,r,'none',m===1?rust:gray,1.5)+many(m,t=>circle(170+r*Math.sin(t*2*Math.PI/m),106-r*Math.cos(t*2*Math.PI/m),5,m===1?rust:blue));
  });
  const cap=['리튬','나트륨','칼륨'][i]+'   '+counts.join(' · ');
  return {svg:svg+txt(170,228,cap),alt:cap+'개 순으로 맨 바깥에 전자 하나.'};
 });
 story('f-infer','60초가 구간에 들어갈까?',[
  ['네 번','평균이 61초라도 60초는 구간 안에 있을까?','With a mean of 61 seconds, is 60 still inside the interval?','시간은 정규분포를 따르고 매번 독립적으로 잰다고 하자. 모표준편차가 2초라고 알려져 있으면 네 번 잰 평균의 표준오차는 1초다.'],
  ['열여섯 번','평균은 같은데 왜 구간이 짧아졌을까?','Why is the interval shorter even though the mean is unchanged?','열여섯 번 잰 평균의 표준오차는 0.5초다. 구간의 왼쪽 끝 60.02초가 60초를 아주 조금 넘어선다. 아래 확대 그림에서 빨간 점선이 60초다. 반올림하기 전에 비교하자.'],
  ['표본으로 추정','같은 2초라도 표본에서 구한 값이라면?','What if we estimated the same 2 seconds from the sample?','모표준편차가 알려져 있지 않아 표본표준편차 2초를 썼다. 자유도 15인 t 분포로 구하면 구간이 조금 더 넓어져 60초가 다시 들어온다.']
 ],i=>{
  const x=t=>170+67*(t-61),half=[1.96,.98,1.0655][i],a=61-half,b=61+half;
  const cap=a+' ~ '+b+'초';
  const detail=i?txt(71,202,'왼쪽 끝 확대',14)+line(152,197,288,197,gray,1)
   +line(220,186,220,208,rust,1.5,dash)+line(220+(a-60)*640,197,288,197,teal,4)+circle(220+(a-60)*640,197,4,teal):'';
  return {svg:detail+txt(170,26,['4회 · σ = 2초','16회 · σ = 2초','16회 · s = 2초'][i])+txt(170,59,'95% 신뢰구간   '+cap,15,teal)
   +line(20,149,320,149,gray)+many(5,j=>line(x(59+j),144,x(59+j),154,gray)+txt(x(59+j),177,j+59,15))
   +line(x(a),109,x(b),109,teal,5)+circle(170,109,6,teal)+line(103,77,103,147,rust,1.2,dash)
   +many(2,j=>line(x(j?b:a),97,x(j?b:a),121,teal,2))+txt(170,232,i===1?'60초는 구간 밖':'60초는 구간 안',16,rust),alt:'95% 신뢰구간 '+cap+'에 60초가 '+(i===1?'포함되지 않는다.':'포함된다.')};
 });
 story('c-bond','전하를 들고 움직일 수 있을까?',[
  ['소금 결정','양쪽에 전압을 걸면 이온이 멀리 움직일 수 있을까?','Can ions travel far through the crystal under a voltage?','양이온과 음이온은 제자리 근처에서 진동한다. 고체 소금 안에서는 전하가 멀리 이동하기 어렵다.'],
  ['소금물','서로 반대 전하를 띤 이온은 어느 쪽으로 갈까?','Which way will ions of opposite charge move in solution?','물에 풀려난 나트륨 이온은 음극 쪽으로, 염화 이온은 양극 쪽으로 움직인다. 물 분자는 생략했다.'],
  ['구리','구리 원자들이 줄지어 움직여야 전기가 통할까?','Must copper atoms travel together for a current to flow?','구리에서 양전하를 띤 이온들은 제자리 근처에 머문다. 금속 전체에 퍼진 전자들이 전기장을 받으면 평균적으로 양극 쪽으로 움직인다.']
 ],i=>{
  const ion=(x,y,p)=>circle(x,y,14,p?sun:sky)+txt(x,y+5,p?'+':'−',16);
  let svg=txt(170,24,['자리 잡은 이온','이동하는 이온','이동하는 전자'][i])+rect(42,44,256,151,i===1?'#edf7fd':'#f1ecde',9)
   +txt(22,125,'+',21,rust)+txt(318,125,'−',21,blue);
  if(i===1)svg+=many(6,j=>{
   const a=91+j%2*120,y=75+Math.floor(j/2)*45,p=[true,false,false,true,true,false][j];
   return ion(a,y,p)+arrow(a+(p?19:-19),y,a+(p?53:-43),y,p?rust:blue,2.5);
  });
  else svg+=many(18,j=>ion(70+j%6*40,70+Math.floor(j/6)*49,i===2||(j+Math.floor(j/6))%2===0));
  if(i===2)svg+=many(6,j=>circle(120+j%3*78,94+Math.floor(j/3)*49,6,blue)+arrow(111+j%3*78,94+Math.floor(j/3)*49,81+j%3*78,94+Math.floor(j/3)*49,blue,2));
  return {svg:svg+txt(170,225,['고체 소금','소금물','고체 구리'][i]),alt:['고체 소금의 이온이 번갈아 놓여 있다.','양이온은 오른쪽 음극으로, 음이온은 왼쪽 양극으로 움직인다.','구리의 전자가 왼쪽 양극으로 이동한다.'][i]};
 });
 story('e-rock','같은 크기의 창으로 본 결정',[
  ['두 표본','같은 면적에서 결정의 경계가 더 잘 보이는 쪽은?','At the same scale, where are the crystal boundaries easier to see?','화성암의 무늬를 단순화한 모식도다. 같은 배율이라면 오른쪽 결정 하나가 훨씬 넓은 자리를 차지한다.'],
  ['식는 시간','서로 비슷한 마그마에서 결정이 자랄 시간이 길었다면?','Which sample had more time for crystals to grow in similar magmas?','다른 조건이 비슷할 때, 천천히 식은 쪽에서 보통 더 큰 결정이 자란다.'],
  ['암석의 이름','결정 크기가 비슷하면 암석의 이름도 같을까?','Do rocks with similar crystal sizes necessarily have the same name?','두 표본 모두 결정이 굵어도 들어 있는 광물의 종류와 비율은 다를 수 있다. 이름을 붙이려면 구성 광물도 살펴야 한다.']
 ],i=>{
  function tile(x,n,dark){
   const w=132/n,P=(a,b)=>(x+a*w+(a&&a<n?Math.sin(8*a+b*2)*w*.26:0))+' '+(49+b*w+(b&&b<n?Math.cos(4*b+a*5)*w*.26:0));
   return many(n*n,j=>{
    const a=j%n,b=Math.floor(j/n),v=(a*13+b*17+a*b)%11;
    return path('M'+P(a,b)+'L'+P(a+1,b)+'L'+P(a+1,b+1)+'L'+P(a,b+1)+'Z',v<(dark?8:2)?'#41485a':v<6?'#c9806d':v<8?'#838a95':'#e9cfad','#766761',n>10 ? .3 : 1);
   });
  }
  return {svg:txt(170,26,'같은 배율로 본 두 표본')+tile(21,i===2?5:26,i===2)+tile(187,5,false)
   +txt(87,215,['가는 결정','빠르게 식음','어두운 광물 ↑'][i],15)+txt(253,215,['굵은 결정','천천히 식음','밝은 광물 ↑'][i],15),alt:i===2?'결정 크기는 비슷하나 광물의 구성은 다르다.':'왼쪽의 작은 결정들과 오른쪽의 굵은 결정들.'};
 });
})();
