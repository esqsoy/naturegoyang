// 81~86번. 처음에 같게 두는 것과 바꾸는 것을 같은 그림에 겹쳐 읽는다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#20364b',blue='#235b91',teal='#066859',red='#ac431e',gold='#ffd188',mint='#d9eee7',pale='#d9e8fa',dash='stroke-dasharray="5 4"';
  const fmt=x=>Number(x.toFixed(2)).toString().replace('-','−');
  function springs(u,v,first,second,caption,push){
    const scale=55;
    let svg=line(171,31,171,187,ink,1.3,dash);
    for(const [j,p] of [u,v].entries()){
      const y=59+90*j,x=171+p*scale,c=j?red:teal;
      const coil=many(18,n=>'L'+(33+(x-49)*(n+1)/19)+' '+(y+(n%2?9:-9)));
      svg+=txt(17,y-34,j?second:first,15,c,600,'start')+txt(319,y-34,fmt(p)+' cm',16,c,600,'end')
        +rect(17,y-20,7,40,ink,2)+line(23,y+17,315,y+17,ink,1.5)
        +path('M24 '+y+'H33'+coil+'L'+(x-12)+' '+y,'none',c,2)
        +rect(x-12,y-13,24,29,c,4)+circle(x,y,3,'white');
      if(push&&j)svg+=arrow(x+16,y,x+65,y,red);
    }
    svg+=txt(171,201,'0',14)+txt(170,231,caption,16);
    return svg;
  }
  story('f-odetwo','같은 자리에서 놓은 두 추',[
    ['출발','추가 모두 오른쪽으로 1 cm 나와 있다. 처음에 다른 것은?','Both masses start 1 cm to the right of equilibrium. What differs at release?','위는 가만히 놓고 아래는 오른쪽으로 밀며 놓는다. 화살표는 아래 추의 처음 속도다.'],
    ['잠시 뒤','같은 순간에 같은 위치에서 출발했는데도 함께 움직일까?','Will the masses stay together if they start at the same time and place?','본문에서 쓸 용수철과 추를 골랐다. π/4초 뒤 위의 추는 가운데를 지나지만 아래의 추는 아직 오른쪽에 있다.'],
    ['시간 이동','처음 위치만 알면 이후의 운동을 정할 수 있을까?','Is the initial position enough to predict the later motion?','시간을 움직여 두 추를 따라가 보자. 같은 힘의 법칙을 따라도 처음 속도가 달라서 서로 다른 운동을 한다. 점선은 힘이 0인 자리다.']
  ],(i,k=4)=>{
    const j=i===2?k:i*4,t=Math.PI*j/16,u=Math.cos(2*t),v=u+Math.sin(2*t),time=fmt(t)+'초';
    return {svg:springs(u,v,'처음 속도 0','처음 속도 +2 cm/s',!j?'놓는 순간':j===4?'π/4초 뒤':'약 '+time+' 뒤',!j),
      alt:time+'에 위의 추는 '+fmt(u)+' cm, 아래는 '+fmt(v)+' cm.',
      control:i===2?{label:'놓은 뒤',min:0,max:32,value:k,text:time}:null};
  });
  story('p-osc','두 배 멀리 당겼다 놓으면',[
    ['출발','둘 다 가만히 놓는다. 같은 용수철을 더 많이 당긴 쪽은?','Both masses start from rest. Which spring is stretched farther?','같은 추와 용수철로 두 번 실험한다. 놓는 위치는 1 cm와 2 cm다. 두 경우 모두 마찰은 무시한다.'],
    ['반 바퀴','먼 길을 가야 하는 쪽이 뒤처질까?','Does the mass that travels farther fall behind?','반주기가 지나면 둘 다 왼쪽 끝에 닿는다. 더 많이 늘어난 용수철은 처음에 더 세게 당기므로 추의 속력도 더 크게 변한다.'],
    ['한 주기','어느 쪽이 먼저 출발점에 돌아올까?','Which mass returns to its starting point first?','힘이 변위에 비례하는 이상적인 용수철에서는 같은 시간에 같은 비율로 움직인다. 진폭이 두 배여도 주기는 같다.']
  ],(i,k=16)=>{
    const j=i===2?k:i*8,p=Math.cos(Math.PI*j/8),time=fmt(100*j/16)+'%';
    return {svg:springs(p,2*p,'처음 위치 1 cm','처음 위치 2 cm','한 주기의 '+time+' 경과',false),
      alt:'한 주기의 '+time+' 지점에서 위치는 '+fmt(p)+' cm와 '+fmt(2*p)+' cm.',
      control:i===2?{label:'한 주기 중 지난 시간',min:0,max:16,value:k,text:time}:null};
  });
  story('c-buffer','같은 양의 산을 넣은 두 용액',[
    ['처음','염산을 넣기 전에 pH가 더 낮은 쪽은?','Which solution has the lower pH before we add any acid?','물은 pH 7.00, 아세트산과 아세트산 나트륨을 섞은 용액은 pH 약 4.74다.'],
    ['넣은 뒤','두 눈금 사이의 거리가 더 긴 쪽은 어디일까?','Which pair of marks is farther apart?','같은 양의 염산을 넣어도 물의 pH는 5만큼, 혼합 용액의 pH는 약 0.09만큼 내려간다. 반올림 전의 값으로 차이를 구했다.'],
    ['확대','혼합 용액의 눈금을 확대해서 두 값을 구별해 보자.','Zoom in on the mixture’s scale. Can you distinguish the two values?','아세트산 이온이 들어온 산과 반응한다. 이 용액은 산을 조금 넣어도 pH 변화가 작다. 확대 그림의 가로 눈금은 앞과 다르다.']
  ],i=>{
    let svg='';
    if(i<2){
      svg=txt(170,25,'pH',16)+many(9,j=>txt(30+j*35,53,j,14)+line(30+j*35,63,30+j*35,205,'#b6c4cb',1));
      for(let j=0;j<2;j++){
        const y=100+j*80,x=30+35*(j?4.744727:7),X=30+35*(j?4.657577:2);
        svg+=line(30,y,310,y,ink,1.5)+txt(27,y-16,j?'혼합 용액':'물',15,ink,600,'start')
          +circle(x,y,6,'white',blue,2)+txt(170,y+28,i?j?'4.74 → 4.66':'7.00 → 2.00':j?'4.74':'7.00',16);
        if(i)svg+=(j?'':arrow(x-10,y,X+7,y,red))+circle(X,y,4.5,red);
      }
    }else{
      const X=v=>30+1400*(v-4.6),a=X(4.744727),b=X(4.657577);
      svg=txt(170,27,'혼합 용액의 pH',17)+line(30,129,310,129,ink)
        +many(5,j=>line(30+j*70,123,30+j*70,135,ink)+txt(30+j*70,160,(4.6+j*.05).toFixed(2),14))
        +arrow(a,92,b,92,red)+line(a,92,a,129,blue,1.5,dash)+line(b,92,b,129,red,1.5,dash)
        +circle(a,129,6,'white',blue,2)+circle(b,129,5,red)
        +txt(a,72,'넣기 전',15,blue)+txt(b,72,'넣은 뒤',15,red)+txt(170,209,'약 0.087 감소',17,red);
    }
    return {svg,alt:['처음 pH가 물은 7, 혼합 용액은 약 4.74다.','같은 눈금에서 물은 2로 내려가고 혼합 용액은 거의 그대로다.','혼합 용액의 pH가 약 4.74에서 약 4.66으로 내려갔다.'][i]};
  });
  story('b-micro','겉을 둘러싼 것은 무엇일까?',[
    ['두 구조','세균과 바이러스를 감싸는 구조가 서로 같을까?','Do bacteria and viruses have the same outer structures?','세포벽이 있는 세균과 단백질 껍질을 지닌 바이러스 한 가지씩을 단순화해 그렸다. 서로 크기를 비교하는 그림은 아니다.'],
    ['겉을 확대','바깥층을 따라가 보자. 세포벽은 어느 쪽에 있을까?','Trace the outer layers. Which example has a cell wall?','이 세균은 세포막 바깥에 세포벽이 있다. 오른쪽 바이러스의 단백질 껍질은 세포벽과 구조가 다르다.'],
    ['대상 찾기','세균의 세포벽에만 작용한다면 바이러스에도 같은 효과가 있을까?','Would a substance acting only on the bacterial cell wall have the same effect on this virus?','바이러스에는 세균의 세포벽이 없다. 세포벽을 만드는 과정에만 작용하면 바이러스에는 그 작용을 기대할 수 없다.']
  ],i=>{
    let svg=txt(87,30,'세균의 한 예',16)+txt(251,30,'바이러스의 한 예',16)
      +rect(22,76,130,80,mint,40,teal,7)+rect(30,84,114,64,'white',32,blue,2)
      +path('M44 112q10 -26 26 2t27 1t29 -4q2 31 -40 15t-42 -14','none',blue,2)
      +path('M251 62l47 27v54l-47 27l-47 -27V89Z',pale,blue,5)
      +path('M227 136Q215 94 241 100T268 130T275 89','none',red,3);
    if(i)svg+=txt(87,195,'세포벽',16,teal)+line(87,161,87,178,teal)+txt(251,195,'단백질 껍질',16,blue)+line(251,171,251,178,blue);
    if(i===2)svg+=arrow(89,45,89,69,red);
    return {svg:svg+txt(170,229,i===2?'화살표가 가리키는 층은 왼쪽에만 있다':'크기와 모양을 단순화한 그림',14),
      alt:'세균은 세포막 바깥에 세포벽이 있다. 이 바이러스의 겉에는 단백질 껍질이 있다.'};
  });
  story('f-linalg','같은 자리의 높이를 더하면',[
    ['두 직선','오른쪽으로 한 칸 옮기면 두 높이는 어떻게 변할까?','How do the two heights change as you move one unit to the right?','초록색 선은 1만큼 올라가고 파란색 선은 1만큼 내려간다. 같은 가로 좌표에 있는 두 점을 보자.'],
    ['더하기','두 점의 높이를 더한 값을 새 점으로 찍어 보자.','Plot a new point whose height is the sum of the two heights.','한쪽이 올라간 만큼 다른 쪽이 내려간다. x를 바꿔도 합은 3이다.'],
    ['곱하고 더하기','초록색 높이를 두 배로 한 뒤 파란색 높이를 더하면?','What if we double the green height before adding the blue one?','2p + q는 2(1 + x) + (2 − x) = 4 + x다. 더하기 전에 수를 곱하니 기울기도 바뀐다.']
  ],(i,k=2)=>{
    const t=i?k:0,a=i===2?2:1,X=x=>96+60*x,Y=y=>179-21*y,p=x=>1+x,q=x=>2-x,r=x=>a*p(x)+q(x);
    let svg=line(21,179,254,179,ink,1.4)+line(96,20,96,207,ink,1.4)+txt(264,184,'x',15)
      +line(X(t),Y(-1),X(t),Y(7),ink,1,dash)
      +many(3,j=>txt(308,58+46*j,[a===1?'p':'2p','q','합'][j],15,[teal,blue,red][j])+txt(308,77+46*j,j===2&&!i?'?':[a*p(t),q(t),r(t)][j],16));
    for(const [fn,c] of [[x=>a*p(x),teal],[q,blue],...(i?[[r,red]]:[])]){
      svg+=line(X(-1),Y(fn(-1)),X(2),Y(fn(2)),c,3)+circle(X(t),Y(fn(t)),5,c,'white',1);
    }
    svg+=txt(170,231,'x = '+t+'  ·  '+a*p(t)+' + '+q(t)+' = '+(i?r(t):'?'),17);
    return {svg,alt:'x가 '+t+'일 때 '+(a===2?'2p':'p')+'는 '+a*p(t)+', q는 '+q(t)+(i?', 합은 '+r(t):'')+'이다.',
      control:i?{label:'같은 가로 좌표',min:-1,max:2,value:t,text:'x = '+t}:null};
  });
  story('c-gibbs','같은 평형, 다른 출발',[
    ['처음','A와 B를 합쳐 100개씩 있다. 두 용기의 B와 A의 비는?','Each vessel contains 100 molecules in all. What is the ratio of B to A in each?','위에서는 A와 B가 50개씩이다. 아래에는 A가 10개, B가 90개여서 B가 A의 아홉 배다.'],
    ['도착할 비율','평형에서 B가 A의 네 배라면 어느 용기에서 B가 늘어날까?','At equilibrium there is four times as much B as A. Where will B increase?','100개 가운데 B가 80개인 자리에 점선을 그었다. 위에서는 B가 늘고 아래에서는 줄어야 이 비율에 가까워진다.'],
    ['양방향 반응','비율이 더는 변하지 않으면 무엇이 멈춘 걸까?','What stops changing once the ratio is steady?','평형에서는 두 방향의 반응 속도가 같다. 분자는 서로 바뀌지만 전체 조성에는 순변화가 없다. 개수는 평균적인 비율을 그린 예다.']
  ],i=>{
    let svg=txt(170,24,i===2?'평형에서  B : A = 4 : 1':'한 칸은 분자 열 개',16);
    for(let j=0;j<2;j++){
      const B=i===2?8:j?9:5,y=59+87*j;
      svg+=many(10,n=>rect(25+29*n,y,27,34,n<B?teal:gold,3)+txt(38.5+29*n,y+23,n<B?'B':'A',16,n<B?'white':ink))
        +txt(170,y+58,'B '+10*B+'개   ·   A '+(100-10*B)+'개',16);
      if(i===1)svg+=line(256,y-13,256,y+39,red,2,dash)+arrow(24+B*29,y-9,256,y-9,red,2);
    }
    return {svg:svg+txt(170,232,i===2?'A → B와 B → A의 속도가 같다':i?'점선이 평형의 경계다':'초록색 B의 수를 비교해 보자',15,teal),
      alt:i===2?'두 용기 모두 B 80개와 A 20개다.':'위쪽은 B 50개, 아래쪽은 B 90개다.'+(i?' 위에서는 B가 늘고 아래에서는 줄어든다.':'')};
  });
})();
