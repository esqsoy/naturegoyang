// 60~65번. 높이와 온도, 전하, 막의 넓이, 해안의 물, 밀도를 비교한다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#193650',blue='#20568a',teal='#096b60',red='#a13d1b',gold='#ffd389',pale='#cfe5ff',mint='#dcf0e6';
  story('e-atmos','산을 넘는 공기',[
    ['바닷가','공기가 산을 오르는 동안 기온과 이슬점은 언제 같아질까?','At what height does the rising air cool to its dew point?','이 모형에서는 100 m 올라갈 때 기온은 1 °C, 이슬점은 0.2 °C씩 내려간다. 처음의 8 °C 차이가 1000 m에서 사라진다.'],
    ['구름과 비','구름이 생긴 뒤에는 왜 더 천천히 식을까?','Why does the air cool more slowly once a cloud forms?','수증기가 물방울이 될 때 열을 내놓는다. 구름 속에서 100 m 오를 때 0.5 °C씩 식는다고 놓으면 정상에서는 5 °C다.'],
    ['다른 해안','양쪽 해안에서 기온과 상대 습도를 비교해 보자.','Compare the temperature and relative humidity on the two coasts.','비가 내린 뒤 물방울이 남지 않았다고 하자. 2000 m를 내려오는 동안 20 °C 올라 처음보다 따뜻하고 건조해진다.']
  ],i=>{
    let svg=rect(0,163,340,14,pale)+path('M36 163L170 35L304 163Z',mint,teal,2)
      +txt(170,23,'2000 m',15)+txt(170,83,i?'5 °C':'?',16,teal)+txt(57,199,'20 °C',17)+txt(57,222,i===2?'약 59%':'이슬점 12 °C',14)
      +circle(36,163,5,blue)+arrow(43,145,94,96,blue)+circle(103,99,5,blue)+txt(53,87,'1000 m',14)+txt(53,108,'10 °C',16,blue);
    if(i)svg+=many(3,j=>circle(86+20*j,50-8*(j%2),16,'#bacce0'))+many(4,j=>line(79+j*13,65,76+j*13,72,blue))
      +arrow(110,81,157,36,blue);
    if(i===2)svg+=arrow(182,33,307,152,red)+circle(304,163,5,red)+txt(283,199,'25 °C',17,red)+txt(283,222,'약 35%',15,red);
    return {svg,alt:['해안의 공기 20도, 1000 m에서 기온과 이슬점 모두 10도.','구름 속에서 공기가 더 천천히 식어 정상에서 5도다.','반대 해안에서 기온 25도, 상대 습도 약 35%다.'][i]};
  });
  story('c-solution','물속에서 누가 전하를 나를까?',[
    ['물에 녹이기','소금과 설탕 알갱이가 사라져 보인다. 물속에는 무엇이 남았을까?','The grains disappear. What is left in the water?','두 물질 모두 물속에 흩어져 있다. 눈으로 구별하기 힘든 입자를 크게 그려 보자.'],
    ['입자 확대','전하를 띤 채로 움직일 수 있는 입자는 어느 쪽에 있을까?','Which solution contains mobile charged particles from the solute?','소금은 양이온과 음이온으로 나뉜다. 설탕은 분자가 전기적으로 중성인 채로 흩어진다. 물 분자는 생략했다.'],
    ['전기장','양이온과 음이온은 어느 쪽으로 이동하는 경향이 있을까?','Which way do the positive and negative ions tend to move in an electric field?','전기장이 오른쪽을 향할 때 양이온은 오른쪽, 음이온은 왼쪽으로 쏠린다. 두 움직임 모두 같은 방향의 전류에 기여한다.']
  ],i=>{
    let svg='';
    for(let j=0;j<2;j++){
      const x=21+162*j;
      svg+=txt(x+68,27,j?'설탕물':'소금물',17)+rect(x,74,136,112,pale)+path('M'+x+' 49v137h136V49','none',blue,2);
      if(i)svg+=many(4,n=>{
        const plus=n%2===0,u=x+35+66*(n%2),y=103+53*Math.floor(n/2);
        if(j)return rect(u-16,y-13,32,26,'white',8,teal,1.5)+txt(u,y+5,'분자',13,teal);
        return circle(u,y,14,plus?gold:'white',plus?red:blue,1.5)+txt(u,y+5,plus?'+':'−',18,plus?red:blue)
          +(i===2?arrow(u+(plus?16:-16),y,u+(plus?29:-29),y,plus?red:blue,2):'');
      });
      if(i===2)svg+=txt(x+37,57,'전기장',14)+arrow(x+69,52,x+116,52,ink,2);
      svg+=txt(x+68,218,!i?'투명하다':j?'중성 분자':'Na⁺ 와 Cl⁻',16,j?teal:blue);
    }
    return {svg,alt:['두 잔 모두 투명하다.','소금물에는 전하가 있는 이온, 설탕물에는 중성인 설탕 분자가 있다.','전기장이 오른쪽일 때 양이온은 오른쪽, 음이온은 왼쪽으로 쏠린다.'][i]};
  });
  story('b-cell','세포를 잘게 나누면',[
    ['한 변','한 변이 10배가 되면 겉넓이도 10배일까?','If the side length increases tenfold, does the surface area do the same?','정육면체의 면은 여섯 개다. 한 면의 가로와 세로가 각각 10배이므로 겉넓이는 100배다.'],
    ['같은 부피','큰 세포 하나를 작은 세포 1000개로 나누면 무엇이 늘어날까?','What increases if one large cell is replaced by 1,000 small cells of the same total volume?','가로, 세로, 높이로 각각 10개씩 나눈다. 서로 맞닿았던 면까지 밖으로 드러나도록 떼어 놓으면 막의 총넓이는 10배가 된다.'],
    ['비율','한 변을 바꿔 보자. 부피 1 μm³당 막의 넓이는 어떻게 변할까?','Vary the side length. How much membrane is there per cubic micrometer of volume?','한 변의 길이가 a라면 겉넓이 6a²를 부피 a³으로 나눈 값은 6/a다. 작을수록 같은 부피당 더 넓은 막을 쓸 수 있다.']
  ],(i,k=2)=>{
    function cube(x,y,s){
      const a=s*.35,b=s*.23;
      return rect(x,y,s,s,mint,0,teal,1.4)+path('M'+x+' '+y+'l'+a+' -'+b+'h'+s+'l-'+a+' '+b+'Z','#b1dcd5',teal,1.4)
        +path('M'+(x+s)+' '+y+'l'+a+' -'+b+'v'+s+'l-'+a+' '+b+'Z','#87c5b9',teal,1.4);
    }
    let svg=txt(170,26,i===2?'한 변 '+k+' μm':'같은 비율로 그린 두 세포',16)+cube(179,64,100)
      +cube(84-3.375*k,164-5*k,5*k)+txt(84,190,k+' μm',16,teal)+txt(247,190,'20 μm',16);
    if(i===1)svg+=many(9,j=>line(189+j*10,64,189+j*10,164,teal,1)+line(179,74+j*10,279,74+j*10,teal,1));
    svg+=txt(170,225,[ '한 변 10배 → 겉넓이 100배','한 층에 100개씩 모두 10층','왼쪽 겉넓이 ÷ 부피 ≈ '+Number((6/k).toFixed(3))+' /μm'][i],16,teal);
    return {svg,alt:'왼쪽 세포 한 변 '+k+' μm, 오른쪽 20 μm.'+(i===1?' 오른쪽 앞면을 가로세로 10칸씩 나눴다.':''),
      control:i===2?{label:'왼쪽 한 변',min:2,max:20,value:k,text:k+' μm'}:null};
  });
  story('e-ocean','해안에서 차가운 물이 올라온다',[
    ['위에서','동해안에서 바람이 북쪽으로 분다. 육지는 어느 쪽일까?','A wind blows north along Korea’s east coast. Which side is land on?','지도의 위쪽이 북쪽이다. 육지는 서쪽에, 바다는 동쪽에 있다.'],
    ['먼바다로','바람이 며칠 이어지면 표층 전체의 물은 어느 쪽으로 옮겨 갈까?','After days of wind, which way is water transported overall in the surface layer?','북반구에서 바람의 영향을 받는 층 전체를 합하면 바람의 오른쪽으로 물이 옮겨 간다. 여기서는 동쪽 먼바다다.'],
    ['옆에서','해안에서 빠져나간 물의 자리를 무엇이 채울까?','What replaces the water moving away from shore?','바다를 옆에서 잘라 보자. 아래에 있던 찬물이 해안 가까이에서 올라온다. 이 현상이 용승이다.']
  ],i=>{
    let svg=txt(170,26,i===2?'서쪽에서 동쪽으로 자른 단면':'북쪽이 위인 지도',16)
      +rect(11,44,318,157,pale)+path(i===2?'M11 41H78L107 129L208 201H11Z':'M11 44H99L111 111L90 145L108 201H11Z',mint,teal)
      +txt(49,89,'육지',16,teal);
    if(i<2)svg+=arrow(144,175,144,74,teal)+txt(144,64,'북',15)+txt(181,139,'바람',15,teal)
      +(i?arrow(157,102,299,102,red)+txt(235,85,'물의 이동',15,red):'')+txt(260,170,'동해',16,blue);
    else svg+=path('M91 49H329V94Q185 100 91 49',gold)+arrow(157,68,300,68,red)+txt(234,59,'따뜻한 물',14,red)
      +path('M288 169Q128 171 128 96','none',blue,4)+arrow(128,99,128,79,blue)+txt(240,151,'찬물',16,blue);
    return {svg:svg+txt(170,230,['바람은 남쪽에서 북쪽으로','바람의 오른쪽은 동쪽','물은 아래에서 위로'][i],16),alt:['육지가 서쪽, 바다가 동쪽이고 해안을 따라 북쪽으로 바람이 분다.','물은 동쪽으로 이동한다.','표층수가 동쪽으로 떠나면 해안에서 깊은 곳의 찬물이 올라온다.'][i]};
  });
  story('b-membrane','물이 들어오는 두 세포',[
    ['증류수','물은 두 세포의 막을 어느 방향으로 더 많이 통과할까?','Which way does more water cross the membranes of these two cells?','증류수보다 세포 안에 녹아 있는 물질이 많다. 물은 양쪽으로 움직이지만 들어가는 양이 더 많다.'],
    ['부풀기','양파 세포에서 초록색 두꺼운 테두리가 하는 일은?','What does the thick green outline of the onion cell do?','부푼 내용물이 세포벽을 밀면 벽도 안쪽으로 밀어 준다. 적혈구에는 이런 벽이 없다.'],
    ['그 뒤','물이 계속 들어올 때 두 세포는 어떻게 달라질까?','What happens as more water enters each cell?','적혈구는 터질 수 있다. 양파 세포에서는 벽이 버티면서 내부 압력이 높아져 물의 순이동이 멎을 수 있다.']
  ],i=>{
    let svg=txt(83,29,'적혈구',17,red)+txt(254,29,'양파 표피 세포',17,teal)
      +rect(13,50,314,147,'#e0f2fd',12)+rect(202,70,105,108,'none',5,teal,5)
      +rect(i?206:216,i?74:84,i?97:77,i?100:80,mint,10,blue,2);
    svg+=i===2?path('M105 84A46 46 0 1 0 121 146','none',red,4)+many(6,j=>circle(119+j*9,102+j%3*13,4,red)):circle(83,124,i?47:29,'#facbbc',red,2);
    if(!i)svg+=many(2,j=>arrow(21+157*j,124,50+157*j,124,blue)+arrow(146+175*j,124,117+175*j,124,blue));
    if(i===1)svg+=arrow(253,74,253,102,teal)+arrow(253,174,253,146,teal);
    return {svg:svg+txt(170,227,['파란 화살표는 물의 순이동','초록 화살표는 벽이 미는 방향','세포벽이 터지는 것을 막는다'][i],16),alt:['두 세포 모두 안으로 물이 들어간다.','세포벽이 양파 세포의 막을 안으로 민다.','적혈구 막이 갈라지고 양파 세포는 벽 안에서 부풀어 있다.'][i]};
  });
  story('e-solar','큰 행성은 더 빽빽할까?',[
    ['크기','토성의 지름이 더 크면 평균 밀도도 더 클까?','Does Saturn’s greater diameter imply a higher mean density?','두 행성의 지름을 대략 같은 비율로 그렸다. 어느 것이 더 빽빽한지 알려면 같은 부피끼리 비교해야 한다.'],
    ['같은 부피','같은 부피의 물과 비교하면 질량이 몇 배일까?','Compare equal volumes. How many times the mass of water would each have?','행성 전체의 평균 밀도다. 지구는 물의 약 5.5배이고 토성은 약 0.69배다.'],
    ['구성 물질','태양에서 멀리 떨어진 차가운 곳에서 무엇이 달라졌을까?','What was different in the colder regions far from the young Sun?','얼음까지 고체로 모일 수 있는 곳에서는 큰 핵이 자라기 쉬웠다. 토성은 수소와 헬륨을 많이 붙잡았다.']
  ],i=>{
    let svg=txt(170,26,['지름 비교 · 고리는 생략','물의 밀도를 1로 놓자','태양에서 멀어질수록 대체로 춥다'][i],16);
    if(i===1)svg+=many(3,j=>txt(42,76+j*55,['지구','물','토성'][j],15)+rect(78,56+j*55,[198,36,24.84][j],24,[teal,blue,red][j],3)+txt(301,75+j*55,['5.5','1','0.69'][j],15));
    else if(!i)svg+=circle(75,119,8,blue)+circle(226,119,75,'#efbd72')+txt(75,223,'지구',17)+txt(226,223,'토성',17);
    else svg+=circle(39,93,28,gold)+txt(39,99,'태양',15)+arrow(81,93,311,93,ink,2)+circle(130,93,11,blue)+circle(264,93,25,'#efbd72')+txt(107,157,'지구',17,blue)+txt(248,157,'토성',17,red)+txt(107,185,'암석과 금속',15)+txt(248,185,'수소와 헬륨이 많다',15)+txt(170,224,'크기와 거리는 실제 비율과 다르다',14);
    return {svg,alt:['지름이 지구보다 약 아홉 배인 토성.','물을 1로 놓을 때 지구는 5.5, 토성은 0.69.','지구는 암석과 금속이 많고, 먼 토성에는 수소와 헬륨이 많다.'][i]};
  });
})();
