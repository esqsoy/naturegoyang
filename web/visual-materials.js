// 51·53·54·56·57번. 수치를 나타내는 길이와 입자의 관계를 나타내는 모식도를 구별한다.
(()=>{
  const {register,txt,circle,line,path,rect}=ngVisual;
  const teal='#086e61',mint='#daf0e9',ink='#20364b',gray='#506378',red='#aa401e',orange='#ffdfbf',
    blue='#215b91',ice='#cedff9',paper='#fbfaf5',purple='#704895',dash='stroke-dasharray="5 4"';
  const arrow=(x,y,u,c)=>line(x,y,u,y,c,3.4)+path('M'+u+' '+y+'l'+(x<u?-10:10)+' -6v12Z',c);
  register('c-gas',{
    title:'산에 가져간 과자 봉지',height:236,steps:['바닷가','기압만','기온까지'],
    prompts:['A sealed bag holds half a liter of air. What happens to the air as we climb?',
      'What if only the pressure falls, while the temperature stays the same?',
      'The air in the bag cools as well. Which effect wins?'],
    frame(i,k=7){
      const t=i===2?k:27,v=0.5*(t+273.15)/300.15/(i?0.8:1);
      const bar=(x,title,p,temp,volume,c)=>{
        const h=158*volume;
        return txt(x,24,title,16,c)+txt(x,49,p+' atm',15,ink)+txt(x,70,temp+' °C',15,gray)
          +rect(x-44,182-h,88,h,c,5)+txt(x,174,volume.toFixed(3)+' L',17,'white',700);
      };
      let svg=bar(87,'출발', '1.00',27,.5,teal);
      if(i)svg+=bar(249,i===1?'기온 유지':'산 위','0.800',t,v,blue)+line(37,103,302,103,red,1.8,dash);
      else svg+=path('M176 165L223 85L246 113L264 70L321 165Z',ice,blue,1.5)
        +path('M244 116L264 70L286 108L267 100L260 112L253 105Z','white')
        +txt(248,146,'얼마나 될까?',15,blue);
      svg+=txt(170,215,'막대 높이 = 공기의 부피',16,gray);
      return {svg,control:i===2?{label:'산 위 기온',value:t,min:-3,max:27,text:t+' °C'}:null,
        ask:['공기 반 리터가 든 봉지를 밀봉했다. 산에 올라가면 안의 공기는 어떻게 될까?',
          '온도는 그대로 두고 기압만 낮추면 부피는 어떻게 달라질까?',
          '공기는 차가워지기도 한다. 어느 쪽의 효과가 더 클까?'][i],
        note:['공기가 새지 않고 봉지는 자유롭게 늘어난다고 하자. 봉지 안의 기압과 기온은 바깥과 같다고 본다.',
          '기압만 낮아지면 공기는 더 큰 부피를 차지한다. 점선은 출발할 때의 부피다.',
          '온도가 내려가면 부피도 줄어든다. 그래도 이 범위에서는 출발할 때보다 크다. 온도의 비를 구할 때는 켈빈을 쓴다.'][i],
        alt:'처음 부피는 0.500 L다.'+(i?' 기압이 0.800 atm이고 온도가 '+t+' °C일 때는 '+v.toFixed(3)+' L다.':'')};
    }
  });
  register('p-thermo',{
    title:'따뜻한 방에 놓인 얼음',height:232,steps:['열의 이동','거꾸로','어느 쪽'],
    prompts:['Which way does heat flow between the room and the ice?',
      'If the same amount of heat flowed the other way, would the total energy change?',
      'Which direction increases the total entropy of the room and its contents?'],
    frame(i){
      const back=i===1;
      let svg=rect(16,23,109,105,orange,12)+rect(215,23,109,105,ice,12)
        +txt(70,52,'방',17,red)+txt(70,79,'20 °C',18,red)+txt(269,52,'얼음과 물',16,blue)+txt(269,79,'0 °C',18,blue)
        +txt(70,111,back?'+100 J':'−100 J',17)+txt(269,111,back?'−100 J':'+100 J',17)
        +arrow(back?209:131,78,back?131:209,back?blue:red)+txt(170,59,'열',16);
      if(i===2){
        svg+=txt(170,156,'엔트로피 변화 (J/K)',15,gray)
          +txt(70,183,'−0.341',18,red)+txt(269,183,'+0.366',18,blue)
          +txt(170,216,'합계 약 +0.025 J/K',18,teal);
      }else svg+=txt(170,163,'두 곳의 에너지 변화 합계',16)+txt(170,193,'0 J',22,teal)
        +txt(170,220,back?'이 방향도 저절로 가능할까?':'방이 잃은 만큼 얼음이 받는다.',15,gray);
      return {svg,ask:['따뜻한 방에 얼음이 있다. 열은 어느 쪽으로 이동할까?',
        '같은 양의 열이 반대로 이동한다고 상상하자. 에너지 총량이 달라질까?',
        '어느 방향으로 열이 흘러야 방과 그 안의 얼음·물을 합친 엔트로피가 늘어날까?'][i],
        note:['큰 방의 온도는 거의 일정하고 얼음 일부가 녹아 물과 섞여 있다. 방에서 열 100 J이 옮겨 갔다고 하자.',
          '거꾸로 그려도 두 변화의 합은 0이다. 에너지 보존만으로는 저절로 일어나는 방향을 고를 수 없다.',
          '받거나 잃은 열량을 각각의 절대 온도로 나눴다. 차가운 쪽에서 늘어난 양이 따뜻한 쪽에서 줄어든 양보다 크다.'][i],
        alt:back?'얼음과 물에서 방으로 열 100 J이 옮겨 간다고 가정해도 에너지 변화의 합은 0이다.':'방에서 얼음과 물 쪽으로 열 100 J이 옮겨 간다.'+(i?' 전체 엔트로피는 약 0.025 J/K 증가한다.':'')};
    }
  });
  register('c-thermochem',{
    title:'열을 받아도 저절로 될까?',height:231,steps:['열의 출처','두 양 비교','온도 바꾸기'],
    prompts:['Why does a cold pack feel cold to the touch?',
      'At constant temperature and pressure, what can offset an increase in enthalpy?',
      'What changes when the temperature rises?'],
    frame(i,k=400){
      const t=i===1?200:k,term=t*.03,g=9-term;
      let svg='';
      if(!i){
        svg+=rect(14,62,94,87,orange,18)+txt(61,112,'따뜻한 손',16,red)+arrow(119,106,209,red)+txt(164,86,'열',16,red)
          +rect(217,40,106,132,ice,16,blue,2)+line(227,53,313,53,blue,1.2)+line(227,159,313,159,blue,1.2)+txt(270,112,'냉각 팩',17,blue)
          +txt(170,207,'팩이 받은 만큼 손이 잃는다.',16);
      }else{
        svg+=txt(170,25,'가상의 변화 · '+t+' K',16)
          +txt(18,59,'ΔH',18,red,700,'start')+rect(78,41,108,24,red,4)+txt(317,59,'9 kJ',16,red,650,'end')
          +txt(18,102,'TΔS',18,teal,700,'start')+rect(78,84,term*12,24,teal,4)+txt(317,102,Number(term.toFixed(1))+' kJ',16,teal,650,'end')
          +line(186,34,186,121,gray,1.3,dash)
          +txt(170,158,'ΔG = ΔH − TΔS',19,ink)
          +txt(170,195,'ΔG = '+Number(g.toFixed(1))+' kJ',21,g<0?teal:red);
      }
      return {svg,control:i===2?{label:'절대 온도',min:150,max:450,step:10,value:t,text:t+' K'}:null,
        ask:['냉각 팩에 손을 대면 왜 차갑게 느껴질까?',
          '온도와 압력이 일정할 때, 엔탈피가 늘어도 무엇이 그 증가분을 상쇄할 수 있을까?',
          '더 높은 온도에서 같은 변화를 생각하면 어느 항이 더 커질까?'][i],
        note:['팩 안에서 물질이 녹는 동안 주변의 열을 흡수한다. 손은 열을 잃는다.',
          '설명을 위한 가상의 값이다. 엔탈피가 9 kJ, 엔트로피가 0.030 kJ/K 늘어난다면 200 K에서는 온도와 엔트로피 변화의 곱이 6 kJ이다.',
          '두 변화량이 온도에 따라 달라지지 않는다고 가정했다. 300 K에서 두 막대가 같아지고, 그보다 높을 때는 이 방향으로 저절로 변할 수 있다.'][i],
        alt:i?'엔탈피 변화는 9 kJ, 온도와 엔트로피 변화의 곱은 '+Number(term.toFixed(1))+' kJ이다.':'손에서 냉각 팩으로 열이 옮겨 간다.'};
    }
  });
  register('c-shape',{
    title:'물이 끓을 때 멀어지는 것',height:226,steps:['온도 비교','물 분자 둘','떨어지기'],
    prompts:['At the same pressure, how far apart are the boiling points of methane and water?',
      'Which bonds lie within each water molecule? What attracts one molecule to the other?',
      'As water turns into vapor, do the O–H bonds break?'],
    frame(i){
      const atom=(x,y,a,c,r)=>circle(x,y,r,c,ink,1.2)+txt(x,y+5,a,15,ink);
      function molecule(x,y,angle){
        const x1=x+43*Math.cos(angle),y1=y+43*Math.sin(angle),b=angle-104.5*Math.PI/180;
        const x2=x+43*Math.cos(b),y2=y+43*Math.sin(b);
        return line(x,y,x1,y1,ink,5)+line(x,y,x2,y2,ink,5)+atom(x1,y1,'H','white',12)+atom(x2,y2,'H','white',12)+atom(x,y,'O','#ffa681',18);
      }
      let svg='';
      if(!i){
        const X=t=>26+(t+200)*.91;
        svg=txt(170,26,'1 atm에서 끓는점',17)+line(26,113,312,113,ink,2);
        for(const v of [-200,-100,0,100])svg+=line(X(v),109,X(v),119,gray,2)+txt(X(v),142,v,14);
        svg+=line(X(-161.5),74,X(-161.5),111,blue,3)+txt(76,64,'메테인',16,blue)
          +line(X(100),74,X(100),111,red,3)+txt(299,64,'물',16,red)
          +txt(89,182,'−161.5 °C',19,blue)+txt(262,182,'100 °C',19,red);
      }else{
        const x=i===1?91:38,y=118,z=i===1?218:274;
        svg=molecule(x,y,0)+molecule(z,y,1);
        if(i===1)svg+=line(x+57,y,z-21,y,teal,3,dash)+txt(172,161,'수소 결합',15,teal);
        svg+=txt(170,26,i===1?'서로 이웃한 두 분자':'멀어진 두 분자',17)
          +txt(170,207,'실선은 분자 안의 O–H 결합',15,ink);
      }
      return {svg,ask:['압력이 같을 때 메테인과 물의 끓는점은 얼마나 다를까?',
         '각 물 분자 안의 결합과 이웃한 분자 사이의 끌림은 어디에 있을까?',
         '물이 수증기로 변할 때 분자 안의 O–H 결합도 끊어질까?'][i],
        note:['두 분자의 질량은 비슷한데 끓는점은 261.5 °C나 차이 난다. 분자 사이의 힘을 살펴보자.',
          '점선은 한 분자의 수소와 이웃 분자의 산소 사이에서 생기는 수소 결합을 나타낸다.',
          '두 분자는 멀어져도 각각 산소 하나와 수소 두 개를 그대로 지닌다. 물이 끓어도 분자의 정체는 유지된다.'][i],
        alt:['메테인의 끓는점은 영하 161.5도이고 물은 100도다.','서로 다른 분자를 점선이 잇는다.','멀리 떨어진 두 분자에 O–H 결합이 두 개씩 남았다.'][i]};
    }
  });
  register('b-molecule',{
    title:'포도당을 잇는 두 가지 방식',height:230,steps:['같은 재료','연결 방향','소화 효소'],
    prompts:['Which building block do starch and cellulose have in common?',
      'How does the direction of the bond at carbon 1 differ?',
      'Which link can a human digestive enzyme break?'],
    frame(i){
      let svg=txt(170,25,'두 고리를 같은 방향으로 놓고 보자',15);
      for(const j of [0,1]){
        const x=84+169*j,c=j?purple:teal,y=109,d=j?-1:1;
        svg+=txt(x,54,j?'셀룰로스':'녹말',17,c)
          +path('M'+(x-36)+' '+y+'l18 -27h36l18 27l-18 27h-36Z',j?'#f1e4fa':mint,c,2)
          +circle(x+18,y-27,7.6,paper)+txt(x+18,y-22,'O',14,c)+circle(x+36,y,4,c)+txt(x+21,y+5,'1',14,ink)
          +line(x-18,y-27,x-18,y-43,c,2)+txt(x-35,y-37,'6',14,c);
        if(i){
          const u=x+36,v=y+d*40;
          svg+=line(u,y,u,v-11*d,c,3)+txt(u,v+5,'O',15,c)+line(u+9,v,u+25,v,c,2,dash);
          if(i===2&&!j)svg+=line(u-8,y+9,u+8,y+20,red,3)+line(u-8,y+20,u+8,y+9,red,3);
          svg+=txt(x,190,j?'β 결합 · 위쪽':'α 결합 · 아래쪽',15,c);
        }else svg+=txt(x,190,'포도당',16,c);
      }
      svg+=txt(170,217,i===2?'가위표는 끊을 수 있는 자리':'1과 6은 탄소의 번호',14,gray);
      return {svg,ask:['녹말과 셀룰로스를 이루는 공통 재료는 무엇일까?',
        '1번 탄소에서 이웃으로 이어지는 결합의 방향은 어떻게 다를까?',
        '사람의 소화 효소가 끊을 수 있는 쪽은 어디일까?'][i],
        note:['둘 다 포도당이 이어진다. 비교할 부분만 남기고 고리에 붙은 다른 원자들은 생략했다.',
          '6번 탄소를 위로 두고 보자. 1번 탄소에서 산소로 가는 결합이 녹말에서는 아래로, 셀룰로스에서는 위로 향한다.',
          '사람은 녹말의 α 결합을 끊는 소화 효소를 만든다. 셀룰로스의 β 결합을 끊는 소화 효소는 만들지 못한다.'][i],
        alt:'녹말과 셀룰로스에서 포도당 고리를 같은 방향으로 그렸다.'+(i?' 1번 탄소에서 각각 아래쪽과 위쪽으로 결합한다.':'')};
    }
  });
})();
