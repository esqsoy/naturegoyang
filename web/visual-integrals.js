// 같은 넓이를 다른 방향으로 읽고, 변화율과 누적량을 구별한다.
(()=>{
  const {rect,line,circle,txt,path,register}=ngVisual;
  const green='#086d63',mint='#b2e3d2',ink='#213c51',orange='#aa451d',peach='#ffd5ab',
        gray='#53687a',grid='#c4cfce',paper='#fbfaf5',dash='stroke-dasharray="5 5"';
  const dot=(x,y,c)=>circle(x,y,4.4,c,paper,1.5);
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function curve(X,Y,F,start,end,n=100){
    return repeat(n+1,j=>{
      const x=start+(end-start)*j/n;
      return (j?'L':'M')+X(x).toFixed(2)+' '+Y(F(x)).toFixed(2);
    });
  }
  register('f-techn',{
    title:'같은 넓이, 다른 방향',height:212,
    steps:['세로로','가로로','빼기'],
    frame(i,k=5){
      const E=Math.E,X=x=>38+96*x,Y=y=>148-96*y,h=k/10,w=Math.exp(h);
      const edge=curve(X,Y,Math.log,1,E),right=X(E);
      const target=edge+'V148Z',other=edge+'H38V148Z';
      let svg=path(other,i?peach:'#edf0ef')+path(target,mint)
        +path('M38 148V52H'+right+'V148Z','none',ink,1.6)
        +path(edge,'none',green,2.7)
        +txt(22,58,'1')+txt(25,154,'0')+txt(134,169,'1')+txt(right,169,'e')
        +txt(319,154,'x',17)+txt(38,33,'y',17);
      let control;
      if(!i){
        svg+=txt(174,29,'y = ln x',19,green)
          +repeat(7,j=>{const x=1.2+j*.22;return line(X(x),146,X(x),Y(Math.log(x))+1,green,3)})
          +txt(170,198,'세로 띠의 높이  ln x',17,green);
      }else if(i===1){
        svg+=txt(175,29,'y = ln x    ⇔    x = eʸ',18,ink)
          +line(38,Y(h),X(w),Y(h),orange,5)+dot(X(w),Y(h),orange)
          +txt(170,198,'가로 띠의 너비  eʸ ≈ '+w.toFixed(2),17,orange);
        control={label:'가로 띠의 높이',value:k,min:0,max:10,text:'y = '+h.toFixed(1)};
      }else{
        svg+=txt(170,29,'직사각형의 넓이  e × 1',18)
          +txt(96,95,'e − 1',20,orange)+txt(247,126,'1',21,green)
          +txt(170,198,'e − (e − 1) = 1',19,green);
      }
      return {svg,control,
        ask:['초록색 부분을 세로로 가늘게 자르면 띠마다 높이가 다르다. 그 높이는 얼마일까?',
          '반대편을 가로로 잘라 보자. 왼쪽 변에서 곡선까지의 거리는 얼마일까?',
          '직사각형에서 주황색 부분을 빼면 초록색 부분의 넓이는 얼마일까?'][i],
        note:['x가 1에서 e까지 커지면서 높이는 0에서 1까지 커진다. 로그를 적분할 방법이 필요하다.',
          '가로 띠를 아래부터 위까지 모으면 주황색 넓이가 된다. 지수함수는 적분해도 그대로다.',
          '주황색 넓이는 지수함수의 두 끝값을 뺀 e − 1이다. 적분하기 쉬운 쪽을 먼저 구했다.'][i],
        alt:['밑변 e, 높이 1인 직사각형에서 x가 1부터 e까지인 로그 곡선 아래를 초록색 세로 띠로 나눈다.',
          '높이 '+h.toFixed(1)+'에서 왼쪽 변부터 로그 곡선까지 가로로 그은 선의 길이는 약 '+w.toFixed(2)+'이다.',
          '전체 넓이 e는 왼쪽 넓이 e − 1과 오른쪽 넓이 1의 합이다.'][i]};
    }
  });

  register('f-improp',{
    title:'끝없이 식는 물',height:252,
    steps:['1분','3분','7분 이후'],
    frame(i,k=7){
      const t=[1,3,k][i],q=t/(1+t),rate=x=>1/(1+x)**2;
      const X=x=>38+34*x,Y=y=>145-103*y;
      let svg=txt(17,24,'열이 빠져나가는 속도 (kJ/분)',16,ink,600,'start')
        +path(curve(X,Y,rate,0,Math.min(8,t))+'V145H38Z',mint)
        +line(38,42,38,145,ink,1.6)+line(38,145,310,145,ink,1.6)
        +txt(22,48,'1')+txt(23,151,'0')
        +repeat(4,j=>{const x=2*j+1;return line(X(x),146,X(x),151,ink,1.4)+txt(X(x),168,x)})
        +txt(315,168,'분',15)+path(curve(X,Y,rate,0,8),'none',green,2.8);
      svg+=line(X(t),Y(rate(t)),X(t),145,orange,2.5)+dot(X(t),Y(rate(t)),orange)
        +txt(216,75,t+'분까지의 넓이',16,green)+txt(216,99,t+'/'+(1+t)+' kJ',20,green);
      svg+=txt(23,202,'빠져나간 열량',15,ink,600,'start')+txt(316,202,'1 kJ',15,ink,600,'end')
        +rect(24,214,292,21,'#f1e2ca',4)+rect(24,214,292*q,21,green,4)
        +line(316,209,316,240,ink,1.8);
      return {svg,control:i===2?{label:'경과 시간',value:t,min:1,max:8,text:t+'분'}:null,
        ask:['처음 1분 동안 물에서 열이 얼마나 빠져나갔을까?',
          '시간이 세 배로 늘면 빠져나간 열량도 세 배가 될까?',
          '시간을 한없이 늘리면 이 막대가 1 kJ 눈금을 넘어설까?'][i],
        note:['이 그림은 한 가지 모형이다. 떨어지는 곡선의 높이는 열이 빠져나가는 속도다. 처음 1분 동안 곡선 아래 넓이는 1/2 kJ이다.',
          '3분까지 모두 3/4 kJ이다. 뒤의 2분 동안 더 빠져나간 열량은 1/4 kJ에 그친다.',
          '이 모형에서 '+t+'분까지 빠져나간 열량은 1 kJ보다 1/'+(1+t)+' kJ 적다. 몇 번의 측정만으로 이런 규칙이 계속된다고 말할 수 있을까?'][i],
        alt:'점점 낮아지는 곡선 아래에서 처음 '+t+'분에 해당하는 넓이를 칠했다. 아래 막대에서 1 kJ 중 '+t+'/'+(t+1)+'만큼이 찼다.'};
    }
  });

  register('f-ode',{
    title:'따뜻한 차 한 잔',height:243,
    steps:['처음 속도','두 걸음','더 잘게'],
    frame(i,k=4){
      const ns=[1,2,4,5,10,20],n=[1,2,ns[k]][i],h=10/n;
      const X=x=>42+26*x,Y=y=>182-(y-20)*2.2,T=t=>20+60*Math.exp(-t/10);
      let svg=txt(18,25,'차의 온도 (°C)',16,ink,600,'start')
        +repeat(3,j=>{const v=80-30*j,y=Y(v);return txt(22,y+5,v,15)+line(42,y,302,y,grid,1.4,dash)})
        +line(42,44,42,182,ink,1.6)+line(42,182,305,182,ink,1.6)
        +txt(42,203,'0')+txt(172,203,'5')+txt(299,203,'10분')
        +txt(50,174,'실내 온도',14,gray,600,'start');
      if(i)svg+=path(curve(X,Y,T,0,10),'none',green,3);
      let v=80,points=dot(X(0),Y(80),orange);
      for(let j=0;j<n;j++){
        const u=v-(v-20)*h/10;
        svg+=line(X(j*h),Y(v),X((j+1)*h),Y(u),orange,2.5);
        points+=dot(X((j+1)*h),Y(u),orange);
        v=u;
      }
      svg+=points+txt(170,233,'10분 뒤 어림값  '+Number(v.toFixed(1))+' °C',17,orange);
      if(i)svg+=txt(313,25,'모형의 해',15,green,700,'end')+line(215,20,232,20,green,3)
        +dot(X(10),Y(T(10)),green);
      else svg+=txt(224,71,'1분에 6 °C씩',16,orange);
      return {svg,control:i===2?{label:'걸음 수',min:0,max:5,value:k,text:n+'걸음 · 한 번에 '+h+'분'}:null,
        ask:['처음에는 1분에 6 °C씩 식는다. 10분 뒤엔 정말 실내 온도와 같아질까?',
          '5분 뒤 어림한 온도에서 식는 속도를 다시 계산하면 어떻게 될까?',
          '속도를 더 자주 고쳐 잡으면 주황색 선이 초록색 곡선에 가까워질까?'][i],
        note:['처음의 기울기를 그대로 연장하면 80 °C에서 20 °C까지 내려간다. 그런데 온도 차가 줄면 식는 속도도 느려진다.',
          '5분 뒤 어림값은 50 °C다. 방보다 30 °C 높으니 그때부터는 1분에 3 °C씩 내려간다고 잡는다. 초록색 곡선은 매 순간 속도를 고쳐 잡은 모형의 해다.',
          '이 모형의 해는 10분 뒤 약 42.1 °C다. '+n+'걸음으로 어림하면 그보다 약 '+(T(10)-v).toFixed(1)+' °C 낮다.'][i],
        alt:'20 °C인 방에서 80 °C인 차가 식는다. '+h+'분마다 기울기를 갱신한 꺾은선은 10분 뒤 '+v.toFixed(1)+' °C에 닿는다.'+(i?' 해 곡선은 약 42.1 °C에 닿는다.':'')};
    }
  });
})();
