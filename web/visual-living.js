// 66~71번. 그림에서 세는 단위와 생략한 부분을 구별한다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#20364b',blue='#20568a',teal='#08675d',red='#a13d1b',gold='#ffcd80',pale='#cfe5ff',mint='#d9eee7';
  story('b-enzyme','녹말이 끊어진 자리',[
    ['처음','두 그릇에 같은 온도의 녹말풀이 있다. 무엇을 다르게 넣을까?','Both bowls contain starch paste at the same temperature. What will we add to each?','왼쪽에는 물을, 오른쪽에는 침을 섞는다. 사슬의 동그라미 하나가 포도당 한 단위를 나타낸다.'],
    ['몇 분 뒤','어느 쪽에서 두 단위가 붙은 조각을 볼 수 있을까?','Where can you see a fragment made of two linked units?','침 속 아밀레이스가 녹말의 일부 결합을 끊는 반응을 돕는다. 여러 분해 산물 중 엿당 하나만 강조했다.'],
    ['반응 경로','처음과 끝이 같은데도 왜 더 빠를까?','How can a reaction go faster if it starts and ends at the same energy levels?','효소가 있으면 넘어야 할 에너지 장벽이 낮은 길을 거칠 수 있다. 선은 경로를 보여 주려고 그린 예시다.']
  ],i=>{
    let svg='';
    if(i<2)svg=many(2,j=>{
      const x=11+164*j,cut=i&&j;
      return txt(x+77,31,j?'침을 섞은 쪽':'물을 섞은 쪽',16)+path('M'+x+' 61h154q-5 95 -77 95T'+x+' 61Z',pale,blue)
        +many(6,p=>circle(x+26+p*20,cut&&p>3?121:87,9,cut&&p>3?gold:mint,teal,2))
        +(cut?line(x+114,134,x+114,168,red)+txt(x+114,190,'엿당',16,red):'');
    });
    else svg=line(29,23,29,182)+line(29,182,315,182)+txt(68,28,'에너지',14)
      +path('M35 130C115 130 96 39 168 39S216 159 310 159','none',red,3)
      +path('M35 130C115 130 120 95 168 95S222 159 310 159','none',teal,3)
      +txt(255,42,'효소 없음',15,red)+txt(158,125,'효소 있음',15,teal)+txt(267,203,'반응 진행',14);
    return {svg:svg+txt(170,230,['똑같은 녹말 사슬','끊어져 나온 작은 조각','낮아진 에너지 장벽'][i],16),alt:['두 사슬의 길이가 같다.','오른쪽 사슬에서 두 단위가 붙은 조각이 떨어져 나왔다.','초록색 경로의 봉우리가 낮고 양 끝은 같다.'][i]};
  });
  story('b-respiration','포도당 한 분자로 얻는 ATP',[
    ['공통 출발','두 경로에서 처음으로 ATP를 얻는 단계는?','Where do both pathways first yield ATP?','세포질에서 포도당을 쪼개는 해당 과정이다. 처음에 쓴 양을 빼면 ATP 두 분자가 남는다.'],
    ['발효','효모의 알코올 발효에서는 여기에 ATP가 더해질까?','Does alcoholic fermentation in yeast add any more ATP after glycolysis?','발효는 해당 과정에 필요한 물질을 다시 쓸 수 있게 한다. 이 뒤에 ATP가 더 생기지는 않는다.'],
    ['산소 호흡','산소 호흡은 어느 단계에서 ATP를 많이 얻을까?','Which stage of aerobic respiration supplies most of the ATP?','교재의 진핵 세포 계산 예다. 미토콘드리아 내막에서 대다수를 만든다. 실제 수율은 세포와 조건에 따라 달라진다.']
  ],i=>{
    let svg=txt(170,25,'동그라미 하나가 ATP 한 분자',15);
    for(let j=0;j<2;j++){
      const y=69+88*j;
      svg+=txt(79,y-14,j?'산소 호흡':'알코올 발효',16)+txt(253,y-14,j&&i===2?'약 30~32개':!j&&i?'모두 2개':'해당 과정 2개',15,teal);
      svg+=many(i===2&&j?32:2,p=>circle(28+p%16*19,y+20*Math.floor(p/16),7,p<2?teal:p<30?pale:'none',blue,1.2));
    }
    return {svg:svg+txt(170,228,i===2?'빈 원 두 개는 수율에 따라 달라진다':'초록색은 해당 과정에서 남은 ATP',15),alt:i===2?'발효는 2개, 산소 호흡의 계산 예는 약 30~32개다.':'두 경로 모두 해당 과정에서 2개씩 얻는다.'};
  });
  story('b-division','한 쌍의 염색체를 따라가면',[
    ['복제','염색체를 복제하면 염색체 수도 바로 두 배가 될까?','Does copying the DNA immediately double the chromosome count?','사람의 23쌍 가운데 한 쌍만 보자. 같은 색 두 가닥은 복제 후 아직 붙어 있어 염색체 하나로 센다.'],
    ['체세포 분열','두 딸세포는 각각 어떤 색을 받을까?','Which colors does each daughter cell receive?','각 염색체에서 복제된 두 가닥이 갈라진다. 각 딸세포에는 이 한 쌍이 모두 있다. 사람의 피부 세포라면 보통 46개다.'],
    ['감수 분열','먼저 한 쌍이 갈라지면 마지막에는 무엇이 남을까?','If the paired chromosomes separate first, what is left after the second division?','먼저 짝이, 그다음 복제된 가닥이 갈라진다. 교차와 세포 크기 차이는 생략했다. 사람의 생식세포에는 보통 23개가 남는다.']
  ],i=>{
    const chr=(x,y,c,double)=>line(x-5,y-11,x+5,y+11,c,5)+(double?line(x+5,y-11,x-5,y+11,c,5):'');
    const cell=(x,y,colors,d)=>circle(x,y,29,'white','#8aa5a0',1.5)+colors.map((c,j)=>chr(x+17*(j-(colors.length-1)/2),y,c,d)).join('');
    let svg=txt(170,23,'23쌍 중 한 쌍만 보자',16);
    if(!i)svg+=cell(77,114,[red,blue],false)+arrow(118,114,222,114,ink)+txt(170,97,'복제',15)+cell(263,114,[red,blue],true);
    else svg+=cell(170,62,[red,blue],true)+many(2,j=>{
      const x=86+168*j;
      return arrow(149+42*j,89,x,108,ink,2)+cell(x,140,i===1?[red,blue]:[j?blue:red],i===2)
        +(i===2?many(2,p=>cell(x-37+74*p,207,[j?blue:red],false)):'');
    });
    if(i!==2)svg+=txt(170,215,i?'각 세포에 빨강 하나, 파랑 하나':'복제 전 2개 → 복제 후에도 2개',16,teal);
    return {svg,alt:['한 쌍은 복제 후에도 한 쌍이다.','두 세포 각각에 두 색이 모두 남았다.','먼저 두 색이 나뉘고 다시 같은 색의 가닥이 갈라진다.'][i]};
  });
  story('b-mendel','다시 나타난 주름진 완두',[
    ['순종끼리','둥근 씨와 주름진 씨에서 하나씩 물려받으면?','What happens when the offspring inherit one allele from each true-breeding parent?','둥근 씨를 만드는 쪽을 R, 주름진 씨를 만드는 쪽을 r로 적자. 첫 세대는 모두 Rr이고 둥글다.'],
    ['자가 수분','둥근 첫 세대가 다음 세대로 보낼 수 있는 것은?','Which alleles can the round first generation pass on?','Rr에서 만들어지는 생식세포에는 R과 r 중 하나가 들어간다. 양쪽에서 r이 올 수도 있다.'],
    ['다음 세대','네 가지 조합 중 주름진 씨는 어느 것일까?','Which of the four equally likely combinations produces a wrinkled seed?','r을 두 개 받은 rr만 주름진다. 각 조합의 확률이 같다면 1/4이다. 씨 네 개마다 꼭 하나씩 나온다는 뜻은 아니다.']
  ],i=>{
    const seed=(x,y,g)=> (g==='rr'?path('M'+(x-25)+' '+y+'q-5 -29 18 -22q13 -11 25 5q16 3 7 21q-5 26 -25 17q-22 8 -25 -21Z',gold,red):circle(x,y,25,mint,teal,2))+txt(x,y+6,g,18);
    let svg='';
    if(!i)svg=seed(82,55,'RR')+seed(258,55,'rr')+arrow(99,83,146,131,teal)+arrow(241,83,194,131,red)+seed(170,158,'Rr')+txt(170,222,'첫 세대는 모두 둥글다',17);
    else svg=many(2,j=>seed(89+j*162,44,'Rr')+many(2,p=>txt(62+162*j+p*54,113,p?'r':'R',19,p?red:teal)+arrow(89+j*162,73,62+162*j+p*54,92,ink,1.6)))
      +txt(170,49,'×',23)+(i===2?many(4,j=>seed(47+82*j,166,['RR','Rr','rR','rr'][j]))+txt(170,226,'둥글 확률 3/4 · 주름질 확률 1/4',16):txt(170,175,'각각 R 또는 r을 보낸다',17));
    return {svg,alt:['RR과 rr에서 Rr이 태어난다.','두 쪽 모두 R 또는 r을 보낸다.','RR, Rr, rR, rr 중 rr만 주름진다.'][i]};
  });
  story('b-dna','한 글자를 바꿔 읽기',[
    ['세 글자','DNA의 정보를 읽을 때 몇 글자씩 묶을까?','How many letters make up one word in the genetic code?','단백질로 번역하는 구간 중 한 묶음이다. 위에는 DNA에서 mRNA와 같은 방향의 가닥을, 아래에는 mRNA를 적었다. 둘 다 왼쪽이 5′ 끝이다.'],
    ['끝 글자','끝 글자가 달라지면 아미노산도 바뀔까?','Does changing the last letter necessarily change the amino acid?','표준 유전부호에서 GAA와 GAG는 모두 글루탐산을 가리킨다.'],
    ['가운데','가운데 글자를 바꾸면 이 예에서는 어떻게 될까?','What happens in this example if we change the middle letter instead?','DNA의 GTA에 대응하는 mRNA는 GUA다. 표준 유전부호에서 GUA는 발린을 가리킨다.']
  ],i=>{
    let svg=txt(58,89,'DNA',16)+txt(58,145,'mRNA',16);
    for(let j=0;j<2;j++){
      const x=148+124*j;
      svg+=txt(x,33,j?i?'변화 후':'같은 정보':'처음',16);
      for(let row=0;row<2;row++){
        const code=j?['GAA','GAG',row?'GUA':'GTA'][i]:'GAA';
        svg+=many(3,p=>rect(x-51+35*p,63+56*row,32,38,j&&i&&p===3-i?gold:pale,6)+txt(x-35+35*p,89+56*row,code[p],19));
      }
      svg+=arrow(x,166,x,186,teal,2)+txt(x,214,j&&i===2?'발린':'글루탐산',16,teal);
    }
    return {svg,alt:['GAA는 글루탐산이다.','GAA와 GAG 모두 글루탐산이다.','GAA는 글루탐산, GUA는 발린이다.'][i]};
  });
  story('b-body','떨림은 언제 멎을까?',[
    ['추운 곳','차가운 공기 속에서 몸의 열은 어디로 갈까?','Which way does heat flow in cold air?','몸에서 주위로 열이 빠져나간다. 열을 만드는 양보다 빠져나가는 양이 더 많으면 체온이 내려간다.'],
    ['떨림','근육이 떨리면 열의 출입 중 어느 쪽이 달라질까?','Which part of the heat balance changes when muscles shiver?','근육이 수축하며 열을 더 낸다. 체온이 내려가는 것을 막는 방향의 반응이다.'],
    ['따뜻한 방','몸에서 빠져나가는 열이 줄면 왜 떨림이 멎을까?','Why does shivering stop as the body loses less heat?','체온이 조절 범위로 돌아오면 열을 더 만들게 하던 신호가 약해진다. 결과가 처음 변화를 줄이는 음성 되먹임이다.']
  ],i=>{
    const a=[1,3,1][i],b=i===2?1:3;
    let svg=txt(170,27,'같은 시간에 만든 열과 잃은 열',16)+rect(10,46,202,133,mint,28,teal,2)+txt(166,120,'몸속',18,teal)
      +txt(69,70,'만든 열',16,red)+txt(272,70,'잃은 열',16,blue);
    svg+=many(a,j=>arrow(27,96+j*23,118,96+j*23,red))+many(b,j=>arrow(221,96+j*23,312,96+j*23,blue));
    return {svg:svg+txt(170,216,['열 손실이 더 크다','떨림으로 열을 더 낸다','떨지 않아도 균형이 맞는다'][i],16),alt:'예시에서 열 생산 화살표 '+a+'개, 열 손실 화살표 '+b+'개.'};
  });
})();
