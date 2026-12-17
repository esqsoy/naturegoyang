// 73~80번. 보이는 현상과 그 까닭을 단계별로 잇는다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#20364b',blue='#20568a',teal='#08675d',red='#a13d1b',gold='#ffcd80',pale='#cfe5ff',mint='#d9eee7';
  story('c-kinetics','잘라서 드러나는 면',[
    ['한 덩어리','산이 대리석과 처음 만나는 곳은 어디일까?','Where does the acid first come into contact with the marble?','한 변이 1 cm인 정육면체라면 넓이가 각각 1 cm²인 여섯 면이 드러나 있다.'],
    ['나누기','가로, 세로, 높이를 모두 반으로 나누면 몇 조각일까?','How many cubes do you get by halving all three dimensions?','작은 정육면체 8개가 된다. 서로 떼어 놓으면 한 조각의 겉넓이는 1.5 cm², 여덟 조각의 겉넓이는 모두 12 cm²다.'],
    ['더 잘게','부피를 그대로 두고 조각 수를 늘리면?','What happens as you make more pieces without changing the total volume?','62번의 세포처럼 작게 나눌수록 겉넓이의 합이 커진다. 가루가 뭉치지 않으면 산과 한꺼번에 만나는 면이 늘어난다.']
  ],(i,k=10)=>{
    const n=i===2?k:i?2:1,s=110/n;
    const svg=txt(170,26,'맨 앞 한 층 · 모두 '+n+'층',16)
      +many(n*n,p=>rect(105+(p%n)*130/n,44+Math.floor(p/n)*130/n,s,s,mint,1,teal,1.2))
      +txt(170,196,'한 변 '+(n===1?'1':'1/'+n)+' cm · '+n**3+'조각',16)+txt(170,225,'겉넓이의 합  '+6*n+' cm²',18,teal);
    return {svg,alt:'각 모서리를 '+n+'등분하면 총 '+n**3+'조각, 총넓이 '+6*n+'제곱센티미터.',
      control:i===2?{label:'한 모서리',min:1,max:10,value:k,text:k+'등분'}:null};
  });
  story('b-evolution','섬에 닿은 두 마리',[
    ['본토','본토에서 드문 대립유전자를 가진 도마뱀은 몇 마리일까?','How many mainland lizards carry the rare allele in this example?','점 하나가 한 마리다. 예시로 20마리 중 2마리만 드문 대립유전자를 가졌다고 하자.'],
    ['섬으로','우연히 건너간 두 마리가 모두 그 대립유전자를 갖고 있지 않다면?','What if neither of the two founders happens to carry that allele?','섬에 도착한 두 마리에 그 대립유전자가 없다. 섬에서 살아남기에 불리해서 빠진 것인지 이 장면만으로는 알 수 없다.'],
    ['다시 뽑기','출발한 두 마리가 달랐다면 어떤 결과도 가능할까?','Could a different pair of founders have produced a different outcome?','처음 도착한 소수의 구성이 달라지는 것만으로도 새 집단이 달라진다. 두 가지 가능성을 비교했다. 두 경우의 확률이 같다는 뜻은 아니다.']
  ],i=>{
    const rare=p=>p===7||p===16,pair=i===2?[6,7]:[5,6];
    const dot=(x,y,p)=>circle(x,y,10,rare(p)?gold:teal)+(rare(p)?txt(x,y+5,'r',14,ink):'');
    const svg=txt(92,32,'본토',16)+txt(273,32,'섬',16)+rect(13,52,159,132,mint,20)+circle(270,118,52,mint)
      +many(20,p=>{const x=34+p%5*29,y=73+Math.floor(p/5)*30;return dot(x,y,p)+(i&&pair.includes(p)?circle(x,y,13,'none',red,2):'')})
      +(i?arrow(176,118,222,118,red)+many(2,j=>dot(252+36*j,118,pair[j])):'')
      +txt(170,218,i?'두 마리 중 r을 가진 개체 '+(i-1)+'마리':'노란 점은 r을 가진 개체',16);
    return {svg,alt:'본토의 20마리 중 2마리가 드문 대립유전자를 지녔다.'+(i?' 섬에 온 두 마리 중 '+(i-1)+'마리가 지녔다.':'')};
  });
  story('c-equilibrium','멈춘 수면, 오가는 물',[
    ['물과 수증기','마개를 닫아도 물 분자가 수면 위로 나갈 수 있을까?','Can molecules escape the liquid surface even when the bottle is sealed?','물 분자는 수면을 떠나 수증기가 되기도 하고 수증기에서 액체로 돌아오기도 한다.'],
    ['두 방향','같은 시간에 나간 수가 돌아온 수보다 많으면?','What happens if more molecules leave the liquid than return in the same time?','액체의 양이 줄어든다. 두 화살표 옆에 같은 시간 동안 이동한 분자 수를 예로 적었다.'],
    ['평형','수면이 그대로라면 분자가 오가는 수도 0일까?','Does a steady water level mean that no molecules cross the surface?','같은 온도에서 증발 속도와 응결 속도가 같아진다. 긴 시간의 평균을 생각하자. 짧은 순간에는 조금씩 다를 수 있다.']
  ],i=>{
    const svg=rect(58,30,224,161,'white',10,ink,2)+rect(60,115,220,74,pale,6)+rect(50,16,240,20,teal,6)
      +many(8,j=>circle(81+(j%4)*58,54+33*Math.floor(j/4),4,blue))
      +many(26,j=>circle(74+(j%13)*16,162+15*Math.floor(j/13),5,blue))
      +(i?arrow(119,143,119,75,red)+arrow(217,75,217,143,teal)+txt(91,114,'3',18,red)+txt(243,114,i===1?'1':'3',18,teal):txt(170,79,'수증기',15)+txt(170,144,'물',16))
      +txt(170,222,['물이 오갈 수 있는 수면','증발 3개 · 응결 1개','증발 3개 · 응결 3개'][i],16);
    return {svg,alt:['닫힌 병의 수면 위에는 수증기가 있다.','세 개가 올라가고 하나가 내려온다.','세 개가 올라가고 세 개가 내려온다.'][i]};
  });
  story('b-immune','같은 항원을 다시 만날 때',[
    ['첫 만남','처음 만난 항원에 대한 항체는 언제 늘어날까?','How soon do antibody levels rise after a first encounter?','항원 A를 처음 만나고 시간이 좀 지나서야 항체가 눈에 띄게 늘어난다. 그래프는 반응 모양을 비교하는 예시다.'],
    ['두 번째','같은 항원 A를 다시 만나면 어느 부분이 달라질까?','How does the response change when antigen A returns?','A를 알아보는 기억 세포가 남아 있다. A에 대한 항체가 더 빨리, 더 많이 늘어난다.'],
    ['다른 항원','그때 전혀 다른 항원 B도 처음 만난다면?','What if an unrelated antigen B appears for the first time at that same moment?','기억은 항원에 따라 다르다. B에 대한 항체는 A에 대한 첫 반응처럼 천천히 늘어난다.']
  ],i=>{
    const svg=line(24,35,24,177)+line(24,177,315,177)+txt(74,25,'항체의 양',15)+txt(296,227,'시간',14)
      +path('M40 174C78 174 66 125 99 125S123 168 170 168'+(i?'C190 168 177 49 217 49S255 123 311 126':''),'none',teal,4)
      +txt(96,108,'A 항체',15,teal)+txt(58,201,'A 처음',15)+line(40,178,40,185)
      +(i?txt(176,201,'A 다시',15)+line(170,178,170,185):'')
      +(i===2?path('M170 175C213 175 203 126 236 126S267 169 311 169','none',red,3,'stroke-dasharray="5 3"')+txt(243,154,'B 항체',15,red)+txt(176,224,'B 처음',15,red):'');
    return {svg,alt:['A의 첫 항체 반응은 늦다.','같은 항원에 대한 두 번째 반응은 빠르고 크다.','다른 항원에 대한 첫 반응은 느리다.'][i]};
  });
  story('c-organic','원자 수는 같은데',[
    ['분자식','두 분자의 원자를 종류별로 세어 보자.','Count the atoms of each element in the two molecules.','각각 탄소 2개, 수소 6개, 산소 1개다. 원자의 수만 적어서는 둘을 구분할 수 없다.'],
    ['연결 순서','산소에 직접 붙은 원자는 각각 무엇일까?','Which atoms are bonded directly to oxygen in each molecule?','에탄올의 산소는 탄소 하나와 수소 하나에 붙어 있다. 다이메틸 에테르의 산소 양쪽에는 탄소가 하나씩 붙어 있다.'],
    ['끓는점','같은 물질의 분자끼리 수소 결합을 할 수 있는 쪽은?','Which compound can form hydrogen bonds between its own molecules?','에탄올에는 O–H 결합이 있어 이웃 분자의 산소와 수소 결합을 할 수 있다. 액체에서 떨어져 나오려면 더 큰 에너지가 필요하다.']
  ],i=>{
    let svg='';
    for(let j=0;j<2;j++){
      const y=53+113*j;
      svg+=txt(170,y-28,j?'다이메틸 에테르':'에탄올',16);
      if(!i)svg+=many(9,k=>circle(42+32*k,y+9,13,k<2?pale:k===8?gold:mint)+txt(42+32*k,y+14,k<2?'C':k===8?'O':'H',15));
      else svg+=txt(170,y+12,j?'CH₃ — O — CH₃':'CH₃ — CH₂ — O — H',21,ink);
      svg+=txt(170,y+47,!i?'C₂H₆O':i===1?j?'C–O–C':'C–O–H':j?'1 atm에서 −24.8 °C':'1 atm에서 78.3 °C',16,j?blue:red);
    }
    return {svg,alt:['두 분자 모두 탄소 둘, 수소 여섯, 산소 하나.','에탄올만 산소에 수소가 직접 결합한다.','1기압에서 에탄올이 103.1도 더 높은 온도에 끓는다.'][i]};
  });
  story('b-regulation','같은 유전자, 다른 쓰임',[
    ['같은 출발','두 세포가 물려받은 유전자 목록은 얼마나 다를까?','How different are the sets of genes these two cells inherit?','같은 수정란에서 나온 신경 세포와 간세포다. 설명을 위해 두 세포에 공통으로 있는 유전자 세 개만 보자.'],
    ['읽는 양','유전자가 같으면 만들어지는 RNA의 양도 같을까?','Do the same genes always produce the same amounts of RNA?','막대 길이는 유전자마다 만들어진 RNA의 양을 나타낸 예다. 두 세포에서 공통으로 많이 읽는 유전자도 있다.'],
    ['하는 일','어떤 단백질을 얼마나 만드느냐에 따라 무엇이 달라질까?','How can different amounts of particular proteins affect cell function?','세포마다 만들어지는 단백질의 종류와 양이 달라진다. RNA가 단백질로 번역되는 단계에서도 조절이 일어난다.']
  ],i=>{
    const svg=many(2,j=>{
      const x=12+j*164,c=j?blue:teal;
      return txt(x+76,25,j?'간세포':'신경 세포',17,c)+rect(x,44,152,127,j?pale:mint,10)
        +many(3,p=>txt(x+25,74+p*37,'ABC'[p],16,c)+(i?rect(x+45,59+p*37,[78,j?15:90,j?90:15][p],18,c,3):rect(x+45,59+p*37,83,18,'white',3,c)))
        +txt(x+76,207,i===2?j?'영양소 대사':'신호 전달':i?'RNA의 양':'유전자 목록',16,c);
    });
    return {svg,alt:i?'A의 RNA는 둘 다 많고 B는 신경 세포, C는 간세포에서 더 많다는 예시다.':'두 세포 모두 A, B, C를 가진다.'};
  });
})();
