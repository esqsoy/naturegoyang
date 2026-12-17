// 45·47·50번. 본문 예제의 조건과 수치를 같은 그림에서 따라간다.
(()=>{
  const {rect,line,circle,txt,path,register}=ngVisual;
  const ink='#213c51',mint='#d4f1e5',water='#b5e0f0',blue='#195b8b',green='#146c5a',orange='#aa451d',dash='stroke-dasharray="4 4"';
  register('p-rotation',{
    title:'빙판을 위에서 보면',height:232,
    steps:['팔을 펴고','팔을 모아','에너지는'],
    frame(i){
      const rink=(x,r,a,active)=>{
        let s=circle(x,102,68,active?mint:'#edf1f2','#bdd1cf')
          +circle(x,102,r,'none',green,1.5,dash);
        s+=line(x-r,102,x+r,102,ink,10)+circle(x,102,19,ink)+circle(x,102,12,'#f1cea8')
          +circle(x-r,102,7,orange)+circle(x+r,102,7,orange)
          +circle(x,102,3.4,ink);
        const X=x+61*Math.cos(a),Y=102-61*Math.sin(a);
        s+=path('M'+(x+61)+' 102 A61 61 0 0 0 '+X+' '+Y,'none',orange,4)
          +circle(X,Y,4,orange);
        return s;
      };
      let svg=txt(170,22,'같은 0.5초 동안 돈 각도',16)
        +rink(86,49,1,!i)+txt(86,195,'1 라디안',17,green);
      if(i)svg+=rink(254,27,2.5,true)+txt(254,195,'2.5 라디안',17,green);
      else svg+=txt(251,90,'팔을 모으면',16)+txt(251,117,'얼마나 돌까?',16);
      if(i===2)svg+=txt(86,217,'6 J',17,orange)+txt(254,217,'15 J',17,orange);
      return {svg,ask:['팔을 쭉 펴고 도는 스케이터를 위에서 보자. 두 손은 회전축에서 얼마나 멀리 있을까?',
        '팔을 모으고 나서 같은 시간 동안 얼마나 돌았을까? 주황색 호를 비교해 보자.',
        '돌아가는 데 쓰인 에너지가 6 J에서 15 J로 늘었다. 누가 일을 했을까?'][i],
        note:['가운데 점이 회전축이다. 두 손은 바깥쪽의 큰 원을 따라 움직인다. 본문 예제에서 처음에는 1초에 2 라디안을 돈다.',
          '밖에서 돌리는 효과가 없을 때, 질량이 축에 가까워지면 더 빨리 돈다. 예제에서는 초당 5 라디안으로 빨라진다.',
          '스케이터가 팔을 안으로 당기며 일을 했다. 이 예에서 회전 운동 에너지는 9 J 늘었다.'][i],
        alt:'팔을 펼쳤을 때 반 초에 1 라디안을 돈다.'+(i?' 팔을 모으고 난 뒤에는 같은 시간에 2.5 라디안을 돈다.':'')};
    }
  });
  register('p-heat',{
    title:'두 컵에 담긴 물',height:224,
    steps:['같은 온도','녹이는 데','섞인 뒤'],
    frame(i,k=20){
      const g=i===2?k:20,T=m=>(200*4.18*25-334*m)/(220*4.18);
      const cup=(x,m,final)=>{
        let s=path('M'+(x-50)+' 75l8 88h84l8 -88','none',ink,3)
          +path('M'+(x-46)+' 102l6 59h80l6 -59Z',water);
        if(final){
          s+=txt(x,140,T(m).toFixed(1)+' °C',19,blue);
        }else{
          s+=txt(x,138,'25 °C',17,blue)+txt(x,156,'200 g',14,blue);
          if(m)s+=rect(x-19,43,38,38,'#fff',6,blue,2,'transform="rotate(12 '+x+' 62)"')
            +line(x-12,68,x+1,54,'#a0d4e6',4);
          else s+=path('M'+x+' 38q-32 38 0 43q32 -5 0 -43Z',water,blue,2);
        }
        return s;
      };
      let svg=txt(85,24,'얼음 '+g+' g',16)
        +txt(254,24,'물 20 g',16)+cup(85,g,i===2)+cup(254,0,i===2);
      if(i<2){
        svg+=txt(85,100,'0 °C',15,ink)+txt(254,100,'0 °C',15,ink);
        svg+=i?txt(170,191,'얼음 20 g을 녹이는 데만',16,orange)+txt(170,215,'20 × 334 = 6,680 J',18,orange)
          :txt(170,198,'담긴 물도, 넣는 양도 같다.',16,green);
      }else{
        svg+=txt(85,52,'물 '+(20-g)+' g',14,'#53687a')+txt(254,52,'얼음 0 g',14,'#53687a')
          +txt(170,197,'얼음을 녹이는 데 쓴 열량',15,ink)
          +txt(170,218,(g*334).toLocaleString('en-US')+' J',18,orange);
      }
      return {svg,control:i===2?{label:'왼쪽에 넣는 20 g 중 얼음',min:0,max:20,value:g,text:g+' g'}:null,
        ask:['똑같은 두 컵에 각각 0 °C인 얼음과 물을 넣는다. 나중 온도도 같을까?',
          '얼음이 녹는 동안 온도가 그대로라면, 열도 받지 않았을까?',
          '왼쪽에 넣는 얼음의 일부를 같은 온도의 물로 바꾸면 어떻게 될까?'][i],
        note:['두 컵은 밖과 열을 주고받지 않는다. 컵 자체가 주고받는 열도 무시한다.',
          '얼음이 다 녹기까지 온도는 0 °C에 머문다. 얼음을 녹이는 열은 처음에 담겨 있던 따뜻한 물이 내놓는다.',
          '두 컵에는 결국 물이 220 g씩 남는다. 처음 넣은 얼음이 많을수록 녹이는 데 열이 더 들어 마지막 온도가 낮다.'][i],
        alt:i===2?'왼쪽 '+T(g).toFixed(1)+' °C, 오른쪽 '+T(0).toFixed(1)+' °C.':'두 컵에 25 °C 물이 200 g씩 있다. 왼쪽에는 얼음, 오른쪽에는 물을 0 °C에서 20 g씩 넣는다.'};
    }
  });

  register('p-fluid',{
    title:'철 5만 톤이 뜨려면',height:216,
    steps:['쇳덩이','빈 배','물의 자리'],
    frame(i){
      const draft=5e7/1025/100/50,s=4,deck=114+draft*s-80;
      const area=5e7/7870/100,wall=(90-Math.sqrt(90**2-8*area))/4*s;
      let svg=rect(12,114,316,60,water,4)+txt(170,27,'길이 100 m인 물체의 단면',16,ink);
      if(!i){
        const side=Math.sqrt(area)*s;
        svg+=rect(170-side/2,130,side,side,ink,1)+txt(170,83,'속이 꽉 찬 철',16)
          +line(170,91,170,125,ink,1.4,dash)+txt(170,202,'밀어낸 바닷물 약 6,510톤',17,blue);
      }else{
        svg+=rect(70,deck,200,80,ink)+rect(70+wall,deck,200-2*wall,80-wall,'#fbfaf5')
          +txt(170,93,'빈 공간',17,ink);
        if(i===2)svg+=rect(70,114,200,s*draft,'#f8d49d',0,orange,1.6,dash)+txt(170,139,'바닷물 5만 톤의 자리',16,orange);
        svg+=txt(170,202,i===2?'밀어낸 물의 무게 = 배의 무게':'같은 양의 철로 만든 배',17,green);
      }
      svg+=line(12,114,i?68:328,114,blue,1.7)+(i?line(272,114,328,114,blue,1.7):'');
      return {svg,ask:['쇳덩이가 물에 완전히 잠겼다. 그 자리에 있던 바닷물은 쇳덩이만큼 무거울까?',
        '같은 철로 바닥이 넓은 배를 만들었다. 물이 들어올 수 없는 공간은 어떻게 달라졌을까?',
        '배가 가만히 떠 있다. 물에 잠긴 부분을 바닷물로 채운다면 그 질량은 얼마일까?'][i],
        note:['철은 같은 부피의 바닷물보다 무겁다. 쇳덩이가 다 잠겨도 물이 떠받치는 힘이 모자란다.',
          '속이 비어 있어도 배 안으로 물이 들어오지 않으면 그만큼 더 많은 물을 밀어낼 수 있다.',
          '주황색은 배가 밀어낸 물의 자리다. 떠 있는 배는 자기 무게만큼의 물을 밀어낸다.'][i],
        alt:['단단한 철 5만 톤은 완전히 잠겨도 바닷물 약 6510톤만 밀어낸다.','같은 철을 펴서 속이 빈 배를 만들면 선체가 일부만 잠긴 채 뜬다.','수면 아래 선체의 부피를 채울 바닷물은 5만 톤이다.'][i]};
    }
  });
})();
