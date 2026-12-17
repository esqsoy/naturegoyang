// 36~42, 44. 한 조각, 한 이온, 한 지점을 계속 따라간다.
(()=>{
 const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
 const blue='#205c95',teal='#046654',rust='#a33d18',gray='#72818d',sky='#c8e2f4',sun='#ffd180',mint='#c9e9de',dash='stroke-dasharray="4 4"';
 const fmt=x=>Number(x.toFixed(3)).toString().replace('-','−');
 story('f-intapp','물 한 층과 종이 한 띠',[
  ['원뿔 컵','컵의 옆선을 따라가면 높이보다 얼마나 더 길까?','How much longer is the sloping side than the height?','반지름 4 cm와 높이 3 cm가 직각을 이룬다. 빗변은 5 cm다. 그림은 원뿔의 중심을 지나는 단면이다.'],
  ['물 한 층','물의 부피를 잴 때 층의 두께는 어느 방향으로 잴까?','In which direction do we measure the thickness of a layer of water?','수평으로 자른 원판의 넓이에 수직 두께를 곱해 더한다. 층을 한없이 얇게 나누어 더한 부피는 16π cm³다.'],
  ['종이 한 띠','같은 높이 구간을 감싼 종이의 폭도 수직 두께와 같을까?','Is the width of the paper band the vertical thickness of the same layer?','종이의 폭은 기울어진 옆선을 따라 잰다. 수직 두께의 5/3배다. 원둘레에 이 폭을 곱해 한없이 얇은 띠들을 합하면 옆넓이는 20π cm²다.']
 ],i=>{
  const svg=path('M58 66H282L170 150Z',i?sky:'#f7ead0',gray)+line(170,66,170,150,blue,2,dash)
   +path('M170 76H180V66','none',gray,1.4)+txt(225,52,'4 cm',16)+txt(141,100,'3 cm',15,blue)+txt(269,120,'5 cm',16,rust)
   +(i?path('M90 90H250L226 108H114Z','#83c5bd')+(i===1?line(170,90,170,108,blue,5):line(250,90,226,108,rust,6)):'')
   +txt(170,194,['중심을 지나는 단면','수직 두께 × 원판의 넓이','비스듬한 폭 × 원둘레'][i],16,i===1?blue:rust)
   +txt(170,222,['높이 3 cm · 옆선 5 cm','한 층의 부피 어림하기','한 띠의 넓이 어림하기'][i],15);
  return {svg,alt:['높이 3, 반지름 4, 옆선 5인 원뿔의 단면.','수평으로 자른 한 층에서 수직 두께를 강조했다.','같은 층에서 비스듬한 옆선을 강조했다.'][i]};
 });
 story('c-acid','pH가 내려가도 같을 수 있는 것',[
  ['25 °C','두 이온의 농도는 어떻게 다를까?','How do the concentrations of the two ions compare?','순수한 물에서는 물 분자 사이에 양성자가 오갈 때 두 이온이 하나씩 함께 생긴다. 두 농도가 같다.'],
  ['60 °C','따뜻해진 물에서 한쪽만 늘어났을까?','Does only one ion become more abundant as the water warms?','이 온도에서는 물이 더 많이 이온화한다. 막대는 25 °C일 때의 농도를 1로 잡은 어림값이다. 두 이온이 함께 늘어 여전히 중성이다.'],
  ['산을 넣으면','같은 온도에서 산성인 물은 어떻게 다를까?','At the same temperature, what would an acidic solution look like?','60 °C의 묽은 산성 수용액을 예로 들었다. 하이드로늄 이온의 농도가 수산화 이온의 농도보다 높다. 그 온도에서 두 농도가 같을 때의 pH를 기준으로 삼자.']
 ],i=>{
  const pair=[[1,1],[3.1,3.1],[6.2,1.55]][i];
  const svg=txt(170,28,['25 °C · 순수한 물','60 °C · 순수한 물','60 °C · 산성 수용액'][i])
   +many(2,j=>txt(47,83+62*j,j?'OH⁻':'H₃O⁺',17,j?blue:rust)+rect(88,63+62*j,36*pair[j],28,j?blue:rust,3))
   +txt(170,188,'두 이온의 상대 농도',14)+txt(170,224,['pH 7.0 · 중성','pH 약 6.5 · 중성','H₃O⁺ 쪽이 더 진하다'][i]);
  return {svg,alt:i===2?'하이드로늄 이온 농도가 4배다.':'두 이온의 농도는 같다. pH는 '+(i?'약 6.5':'7')+'다.'};
 });
 story('f-space','기울어진 판까지 가장 짧은 길',[
  ['판 위에서','두 화살표를 따라가면 판에서 벗어날 수 있을까?','Can motion along the two arrows take us off the board?','한 화살표를 따라간 다음 다른 화살표를 따라가도 같은 평면 위에 있다. 두 방향은 나란하지 않다.'],
  ['판에 수직으로','두 방향에 모두 직각인 막대는 어디로 뻗을까?','Which way can a rod point to be perpendicular to both arrows?','두 화살표의 벡터곱으로 구한 방향과 그 반대 방향은 모두 판에 수직이다. 비스듬히 본 그림에서 직각이 화면에서도 직각으로 보일 필요는 없다.'],
  ['옆에서 보기','추에서 비스듬히 내려가면 더 짧아질까?','Could an oblique path from the weight be shorter?','수선을 포함하도록 자른 단면이다. 수직 거리는 직각삼각형의 한 변이고 다른 길은 빗변이므로 더 길다.']
 ],i=>{
  const svg=i<2?path('M25 175L224 107L317 139L118 207Z',mint,teal)
    +arrow(151,158,255,123,blue,4)+arrow(151,158,92,137,teal,4)
    +(i?arrow(151,158,122,43,rust,4)+txt(184,46,'수직 방향',15,rust):'')+circle(151,158,4,'#213449')
    +txt(170,232,'판 위의 두 방향',15)
   :path('M25 208L313 112','none',teal,3)+line(125,48,280,123,gray,2,dash)
    +line(125,48,163,162,rust,4)+path('M159 150L171 146L175 158','none',rust,1.5)
    +circle(125,48,9,sun,rust)+txt(101,46,'추')+txt(93,116,'수직 거리',15,rust)+txt(245,81,'빗변',15)+txt(170,228,'판을 옆에서 본 단면');
  return {svg,alt:['비스듬한 판 위에 나란하지 않은 두 화살표가 있다.','막대가 두 화살표 모두와 직각을 이룬다.','추와 판을 잇는 길 가운데 수선이 가장 짧다.'][i]};
 });
 story('c-redox','산소가 처음과 끝에 만난 원자',[
  ['산소 분자','산소 원자 둘 사이의 전자는 누구 몫으로 셀까?','How do we assign electrons shared between two oxygen atoms?','산화수를 셀 때 같은 원자끼리 공유하는 전자는 반씩 나눈다. 산소 분자 속 두 원자의 산화수는 각각 0이다.'],
  ['물 분자','산소와 수소가 공유하는 전자는 누구 몫으로 셀까?','To which atom do we assign the electrons in an O–H bond?','공유 전자를 더 세게 끌어당기는 산소에 모두 배정해 본다. 수소 둘에서 하나씩 더 가져온 셈이라 산소의 산화수는 −2다. 실제로 물속 산소가 −2의 이온이라는 뜻은 아니다.'],
  ['세 반응','녹이 슬 때도 불이 탈 때도 산소의 산화수는 어떻게 변할까?','How does the oxidation number of oxygen change in rusting and burning?','녹 속 산화물, 메테인의 연소로 생긴 물과 이산화 탄소, 세포 호흡에서 산소가 받아들인 전자로 만들어진 물을 보자. 모두 산소의 산화수가 낮아졌다. 이를 환원이라 한다.']
 ],i=>{
  const atom=(x,y,t)=>circle(x,y,t==='O'?28:20,t==='O'?sun:sky)+txt(x,y+6,t,18);
  let svg=txt(170,30,['O₂','H₂O','산소 원자 하나의 산화수'][i],18);
  if(!i)svg+=line(115,94,225,94,gray,3)+line(115,108,225,108,gray,3)+atom(115,101,'O')+atom(225,101,'O')+line(170,59,170,143,teal,2,dash)+txt(115,163,'0')+txt(225,163,'0');
  if(i===1)svg+=arrow(101,151,146,113,rust)+arrow(239,151,194,113,rust)+atom(170,94,'O')+atom(88,162,'H')+atom(252,162,'H')+txt(170,54,'−2',16,rust)+txt(48,166,'+1')+txt(292,166,'+1');
  if(i===2)svg+=many(3,j=>txt(84,77+48*j,['쇠못이 녹슬 때','메테인이 탈 때','세포 호흡'][j],15)+txt(177,77+48*j,'0')+arrow(198,71+48*j,250,71+48*j,teal)+txt(280,77+48*j,'−2',17,teal));
  return {svg:svg+txt(170,223,['공유 전자를 반씩','공유 전자를 산소 쪽으로','0에서 −2로 · 환원'][i]),alt:['산소끼리 같은 몫을 받는다.','산화수를 정할 때 두 결합의 전자를 산소에 배정한다.','세 경우 모두 산소가 환원된다.'][i]};
 });
 story('e-surface','석영 알갱이를 따라가 보자',[
  ['제자리','바위에 금이 가고 벌어져도 조각이 그 자리에 있다면?','What if the rock cracks but the pieces stay in place?','바위가 제자리에서 부서지거나 화학적으로 변하는 일을 풍화라 한다. 밝은 석영 한 알을 눈여겨보자.'],
  ['물길로','물살이 조각을 떼어 내고 실어 가면?','What happens when flowing water loosens and carries a grain away?','물살에 깎여 떨어져 나가는 일이 침식이다. 떨어진 알갱이가 물길을 따라 이동하는 일은 운반이다.'],
  ['굽이에서','위에서 내려다본 개울이다. 모래가 쌓이기 쉬운 곳은?','Looking down on a stream bend, where is sand likely to settle?','대체로 물살이 빠른 바깥쪽은 깎이고, 느린 안쪽에 모래가 쌓인다. 알갱이가 내려앉는 일이 퇴적이다.']
 ],i=>{
  const stone=(x,y)=>path('M'+x+' '+y+'l8 -5l6 8l-6 7l-9 -3Z','#fff5c6','#935327',1.5);
  let svg;
  if(i<2)svg=path('M24 177L50 70L123 47L178 92L143 178Z','#a4a7aa',gray)+many(36,j=>circle(58+j*19%84,82+j*47%87,j%3+1,j%2?'#687680':'#ddcab9'))
   +path('M120 49L111 80L139 107L114 132L122 178','none','#435160',4)
   +path('M139 107L168 112L157 146L122 144Z','#c3b4a4',gray)
   +(i?path('M175 22Q158 151 323 145V198Q97 202 175 22Z',sky)
    +arrow(199,128,246,155,blue)+stone(256,158)+txt(251,93,'물의 흐름',15,blue):stone(140,123)+txt(238,114,'석영 한 알',15,rust)+line(189,118,157,123,rust,1.5));
  else svg=path('M13 45H182A84 78 0 0 1 182 201H13V149H182A32 26 0 0 0 182 97H13Z',sky)
    +path('M148 97Q243 121 140 149H182A32 26 0 0 0 182 97Z',sun)+stone(193,117)
    +arrow(34,68,130,68,blue)+arrow(134,177,38,177,blue)+txt(115,128,'안쪽',15,rust)+txt(297,131,'바깥쪽',14,blue)
    +path('M184 55A74 68 0 0 1 184 191','none',blue,2,dash);
  return {svg:svg+txt(170,230,['풍화','침식과 운반','안쪽에 퇴적'][i]),alt:['갈라진 바위 안의 밝은 석영.','알갱이가 떨어져 물을 따라간다.','위에서 본 굽이 안쪽 모래톱에 석영이 남는다.'][i]};
 });
 const X=x=>66+143*x,Y=y=>189-y*43;
 const curve=()=>line(23,189,294,189,gray)+line(66,21,66,197,gray)+path(many(151,j=>{
   const x=j/100-.25;return (j?'L':'M')+X(x)+' '+Y(Math.exp(x));
 }),'none',teal,3)+circle(66,Y(1),4,teal)+txt(39,137,'(0, 1)',14);
 story('f-expo','높이를 따라 달라지는 기울기',[
  ['높이 1','지금 이 점의 높이와 기울기는 얼마일까?','What are the height and slope at this point?','가로로 1만큼 가면 접선은 1만큼 올라간다. 곡선을 따라가면 더 많이 올라간다.'],
  ['다른 높이','점의 높이가 바뀌면 접선도 얼마나 가팔라질까?','How does the slope of the tangent change with the height?','점에서 접선을 따라 왼쪽으로 1만큼 가면 가로축에 닿는다. 같은 가로 거리에 대한 높이의 변화가 그 점의 높이와 같다.'],
  ['차가 식을 때','실온이 20 °C라면 차가 80 °C일 때와 50 °C일 때 어느 쪽이 더 빨리 식을까?','At a room temperature of 20 °C, does tea cool faster at 80 °C or at 50 °C?','식는 빠르기가 실온과의 차이에 비례한다고 가정했다. 차이가 60 °C에서 30 °C로 줄면 그 순간 식는 빠르기도 절반이 된다.']
 ],(i,k=3)=>{
  const h=i===1?k:1,a=Math.log(h);
  let svg;
  if(!i)svg=curve()+line(X(-.25),Y(.75),X(1),Y(2),rust,2)+path('M66 146H209V103','none',blue,2,dash)+txt(138,166,'1',15,blue)+txt(226,128,'1',15,blue);
  if(i===1){
   const base=X(a)-143;
   svg=curve()+line(base,189,X(a),Y(h),rust,2)+line(X(a),Y(h),X(a),189,blue,1.8,dash)+circle(X(a),Y(h),5,rust)+txt(X(a)+20,(189+Y(h))/2+5,h,15,blue)+txt(base+71,208,'1',15,blue);
  }
  if(i===2)svg=txt(170,33,'실온과의 차이')+many(2,j=>txt(51,86+j*72,j?'50 °C':'80 °C')+rect(93,64+j*72,j?108:216,32,j?blue:rust,4)+txt(147,86+j*72,j?'30 °C':'60 °C',15,'white'));
  return {svg:svg+txt(170,234,i===2?'식는 빠르기의 비  2 대 1':'높이 '+h+'  ·  접선의 기울기 '+h,15),alt:i===2?'두 온도 차가 60도와 30도다.':'높이가 '+h+'인 점의 기울기가 '+h+'다.',control:i===1?{min:2,max:3,value:k,text:String(k),label:'점의 높이'}:null};
 });
 story('p-momentum','두 수레를 한꺼번에 보자',[
  ['충돌 전','각각 1 kg인 두 수레 중 누가 움직일까?','Which of the two 1 kg carts is moving?','오른쪽을 양의 방향으로 정하자. 한 수레만 오른쪽으로 초속 2 m로 간다. 두 수레의 운동량을 더하면 2 kg·m/s다.'],
  ['튕길 때','충돌 후 어느 수레가 운동량을 가지고 갈까?','Which cart carries the momentum after the impact?','질량이 같은 두 수레가 정면으로 탄성 충돌했다. 달리던 수레는 서고 다른 수레가 같은 속도로 떠난다.'],
  ['붙을 때','둘이 붙어 함께 움직이면 속도는 어떻게 될까?','How fast do the carts move if they stick together?','질량이 두 배이므로 속도는 절반이다. 두 경우 모두 수평 방향으로 외부에서 받은 충격량이 0이라 전체 운동량이 같다.']
 ],i=>{
  let svg=line(21,157,320,157,gray)+txt(170,29,'한 대에 1 kg');
  for(let j=0;j<2;j++){
   const x=i===2?136+68*j:62+150*j,c=j?rust:blue,v=i===2?1:j===i?2:0;
   svg+=rect(x-34,102,68,39,c,5)+circle(x-20,148,8,gray)+circle(x+20,148,8,gray)+txt(x,127,'1 kg',16,'white')+txt(x,65,v+' m/s',15,c);
   if(v)svg+=arrow(x-14,84,x-14+v*38,84,c,3);
  }
  return {svg:svg+txt(170,192,['1 × 2 + 1 × 0','1 × 0 + 1 × 2','(1 + 1) × 1'][i])+txt(170,222,'전체 운동량  2 kg·m/s'),alt:['왼쪽 수레만 오른쪽으로 초속 2 m.','오른쪽 수레만 오른쪽으로 초속 2 m.','두 수레가 모두 오른쪽으로 초속 1 m.'][i]};
 });
 story('f-hyper','곡선의 높이와 접선 위의 틈',[
  ['곡선의 상승','오른쪽으로 h만큼 가면 곡선은 얼마나 올라갈까?','How far does the curve rise over a horizontal step h?','파란 선은 출발한 높이 1에서 곡선까지다. 그 길이는 eʰ − 1이다.'],
  ['접선과의 틈','접선도 함께 올라갔다. 접선 위로 남은 길이는?','The tangent rises too. How much of the rise remains above it?','기울기가 1인 접선은 h만큼 올라간다. 주황색 틈의 길이는 전체 올라간 높이에서 h를 뺀 eʰ − 1 − h다.'],
  ['가까이','두 길이를 각각 h로 나누고 h를 줄여 보자. 어디에 가까워질까?','Divide each length by h and decrease h. What does each ratio approach?','곡선의 상승을 h로 나눈 값은 접선의 기울기 1로 가까워진다. 틈을 h로 나눈 값은 거기서 1을 뺀 값이므로 0에 가까워진다.']
 ],(i,k=5)=>{
  const h=i===2?k/10:1,x=X(h),rise=Math.expm1(h);
  const svg=curve()+line(X(-.25),Y(.75),X(1.25),Y(2.25),gray,2)
    +line(66,Y(1),x,Y(1),blue,1.5,dash)+line(x,Y(1),x,Y(1+rise),blue,3)+txt(170,26,'h = '+fmt(h))
    +(i?line(x,Y(1+h),x,Y(1+rise),rust,5):'')
    +txt(170,211,i===2?'상승 ÷ h ≈ '+fmt(rise/h):'상승 ≈ '+fmt(rise),15,blue)
    +(i?txt(170,233,i===2?'틈 ÷ h ≈ '+fmt(rise/h-1):'틈 ≈ '+fmt(rise-h),15,rust):'');
  return {svg,alt:'가로로 '+fmt(h)+'만큼 갈 때 곡선의 상승은 약 '+fmt(rise)+', 접선 위의 틈은 약 '+fmt(rise-h)+'이다.',control:i===2?{min:1,max:10,value:k,text:fmt(h),label:'가로 거리 h'}:null};
 });
})();
