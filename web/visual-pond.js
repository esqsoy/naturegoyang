// 같은 자리에서 무엇을 세고 무엇을 묶는지만 바꾼다.
(()=>{
  const {story,circle,path,txt,line,many,rect}=ngVisual;
  const ink='#223748',blue='#235c93',green='#24643f',brown='#8b5027';
  const at=(x,y,s,shape)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+shape+'</g>';
  function beetle(dark){
    const shell=dark?'#9c5228':'#389b72';
    const legs=[-7,0,7].map(y=>path('M-13 '+(y-2)+' L-8 '+y+' H8 L13 '+(y-2),'none',ink,1.4)).join('');
    return legs+path('M-2 -11L-6 -17M2 -11L6 -17','none',ink,1.2)+circle(0,-9,5,ink)+
      path('M0 -8C-13 -9 -11 14 0 14C11 14 13 -9 0 -8Z',shell,ink,1.2)+line(0,-7,0,13,ink,1)+
      (dark?circle(-4,2,1.7,'#fff3ca')+circle(4,2,1.7,'#fff3ca'):'');
  }
  story('b-life/예제 1. 딱정벌레의 색이 달라졌을까?','세대마다 다시 세기',[
    ['첫 세대','점이 있는 갈색은 몇 마리일까?','How many brown beetles with spots can you count?','모두 열 마리다.'],
    ['여러 세대 뒤','아래줄의 갈색은 몇 마리일까?','How many brown beetles are in the lower row?','아래줄은 윗줄의 후손이다.'],
    ['비율','두 줄에서 갈색이 차지하는 비율은?','What fraction of each row is brown?','각 줄을 색깔별로 모아 놓았다.']
  ],i=>{
    function row(y,later){
      const n=later?8:2;
      return txt(18,y,later?'여러 세대 뒤':'첫 세대',15,ink,600,'start')+
        (i===2?txt(318,y,n+' / 10',16,brown,700,'end')+rect(15,y+14,n*31,42,'#f3dfc8',7):'')+
        many(10,k=>at(30.5+k*31,y+36,1,beetle(i===2?k<n:later?k!==2&&k!==6:k===1||k===7)));
    }
    return {svg:row(25,false)+(i?line(16,95,324,95,'#d5cdbc',1)+row(120,true):''),
      alt:['딱정벌레 열 마리 중 갈색 두 마리, 초록색 여덟 마리.','첫 세대의 갈색 두 마리와 후손 세대의 갈색 여덟 마리. 각 세대는 열 마리다.','갈색을 왼쪽에 모으면 윗줄 두 칸과 아랫줄 여덟 칸을 차지한다.'][i]};
  },190);
  const carp=path('M-13 0L-22 -8L-20 0L-22 8Z','#aa7936',ink,1)+
    path('M-8 -5L-6 -11L6 -8L9 -4M-7 4L-3 11L3 6','#aa7936',ink,1)+
    path('M-14 0Q-1 -16 16 -1Q2 15 -14 0Z','#dcad5f',ink,1.3)+
    path('M7 -5Q3 -1 7 5M4 0L-3 3L-2 0','#b97a34',ink,1)+circle(10,-2,1.6,ink);
  const weed=path('M0 16Q-14 -3 -9 -15Q2 -1 0 16Q0 -9 14 -18Q13 2 0 16Z','#4c9561',green,1);
  const micro=path('M-16 -3Q-12 -13 1 -6Q18 -3 16 4Q12 12 -3 7Q-19 4 -16 -3Z','#9ed8b8',green,1.3)+circle(2,1,4,green)+circle(-9,-2,2,'#f9ffde');
  const drop=path('M0 -14C-3 -6 -11 2 -11 7A11 11 0 0 0 11 7C11 2 3 -6 0 -14Z','#60abc9',blue,1.5)+path('M-6 4Q-8 9 -3 12','none','white',2);
  story('b-life/예제 2. 연못에 그은 세 개의 선','연못 안의 세 범위',[
    ['개체군','파란 선 안에 누구를 넣을까?','Who belongs inside the blue circle?','같은 연못에 사는 같은 종의 붕어를 묶었다.'],
    ['군집','짚신벌레와 수초는 어디에 들어갈까?','Where do the paramecium and aquatic plant belong?','초록 선 안에 파란 선도 들어 있다.'],
    ['생태계','물과 빛까지 포함하는 선은?','Which circle includes water and light?','이 그림에서 물과 빛은 갈색 선 안에만 있다.']
  ],i=>{
    const ring=(r,fill,stroke,name,y)=>circle(124,124,r,fill,stroke,2.4)+
      line(124+r*.707,124-r*.707,242,y-5,stroke,1.5)+txt(250,y,name,16,stroke,700,'start');
    const sun=circle(90,34,8,'#edae20')+many(8,k=>'<g transform="rotate('+45*k+' 90 34)">'+line(90,22,90,20,'#c17c0e',2)+'</g>');
    const svg=(i===2?ring(116,'#fcf0df',brown,'생태계',28)+sun+at(147,218,.88,drop):'')+
      (i>=1?ring(78,'#e5f3db',green,'군집',66)+at(103,68,.94,weed)+at(148,180,1,micro):'')+
      ring(42,'#e3f0fc',blue,'개체군',104)+at(117,106,.76,carp)+at(139,124,.83,carp)+at(116,141,.77,carp);
    return {svg,alt:['파란 원 안에 붕어 세 마리.','초록 원 안에 붕어 개체군을 둘러싼 파란 원과 짚신벌레, 수초가 있다.','갈색 원은 붕어와 그 밖의 생물로 이루어진 군집, 물과 빛까지 모두 감싼다.'][i]};
  },248);

story('f-set/연못 속 붕어 한 마리와 붕어 전체','한 마리와 한 무리',[
    ['한 마리','붕어 x는 어느 선 안에 있을까?','Where is the fish x?','파란 선은 이 연못의 붕어를 모두 둘러싼다.'],
    ['한 무리','파란 선 안에서 고르면?','What if we pick any fish in A?','파란 선 안은 전부 초록 선 안이다.'],
    ['반례','초록 선 안에서 고르면?','What if we pick any organism in B?','짚신벌레는 파란 선 밖에 있다.']
  ],i=>{
    const svg=(i?circle(114,108,98,'#e5f3db',green,2.5)+at(74,50,1,weed)+at(155,169,1.25,micro)+txt(147,46,'B',19,green,700):'')+
      circle(102,111,52,'#e3f0fc',blue,2.5)+txt(84,85,'A',18,blue,700)+at(88,108,.95,carp)+at(124,122,.86,carp)+at(91,141,.84,carp)+
      (i===0?circle(88,108,20,'none',brown,2)+txt(118,101,'x',19,brown,700):'')+
      (i===2?circle(155,169,21,'none',brown,2)+txt(123,182,'y',19,brown,700):'')+
      txt(273,100,['x ∈ A','A ⊆ B','y ∈ B'][i],23,ink,700)+(i===2?txt(273,135,'y ∉ A',23,brown,700):'');
    return {svg,alt:['붕어 x가 A 안에 있다.','A의 모든 붕어는 B 안에 있다.','짚신벌레 y는 B 안과 A 밖에 있다.'][i]};
  },218);
  story('f-set/예제 1. 두 명단에 다 있는 번호','여섯 사람의 두 명단',[
    ['둘 다','두 명단에 다 있는 사람은?','Who is on both lists?','겹친 곳에 3과 4가 있다.'],
    ['한쪽 이상','한 번이라도 부를 사람은?','Who gets called at least once?','두 명단을 합쳐 다섯 명이다.'],
    ['파란 쪽만','파란 명단에만 있는 사람은?','Who is only on the blue list?','겹친 곳을 빼면 1과 2가 남는다.'],
    ['둘 다 밖','누가 한 번도 불리지 않았을까?','Who was never called?','6은 두 원 바깥에 있다.']
  ],i=>{
    const chosen=[[3,4],[1,2,3,4,5],[1,2],[6]][i],label=['A ∩ B','A ∪ B','A − B','(A ∪ B)ᶜ'][i];
    const svg=rect(4,3,332,195,'#f2f5f8',9)+txt(23,26,'U',17,ink,700)+
      circle(119,95,83,'#cee6fa',blue,2.5)+circle(219,95,83,'#ffb46566',brown,2.5)+txt(99,46,'A',18,blue,700)+txt(239,46,'B',18,brown,700)+
      [[88,81],[108,131],[169,73],[169,118],[253,102],[309,171]].map(([x,y],k)=>{
        const on=chosen.includes(k+1);
        return circle(x,y,18,on?ink:'#fff')+txt(x,y+6,k+1,18,on?'white':ink,700);
      }).join('')+txt(170,226,label+' = { '+chosen.join(', ')+' }',20,ink,700);
    return {svg,alt:label+'에 속하는 번호는 '+chosen.join(', ')+'.'};
  },242);
  story('f-set/왼쪽 끝이 0에 가까워지면','구간을 포개면',[
    ['왼쪽 끝','어느 끝이 움직일까?','Which end moves?','오른쪽 끝은 2에 머문다.'],
    ['공통','모든 줄에 남는 부분은?','Which part stays in every row?','첫 줄의 구간이 그대로 남는다.'],
    ['전체','어느 구간이 0을 담을까?','Which interval contains zero?','0의 빈 원은 0이 빠진다는 뜻이다.']
  ],i=>{
    const svg=[0,1,2].map(k=>line(60+123*k,31,60+123*k,194,'#b3bfc7',1.3)+txt(60+123*k,22,k,16,ink,700)).join('')+
      ['A₁','A₂','A₃','A₄'].map((v,k)=>{
        const x=60+123/(k+1),y=49+k*36;
        return txt(22,y+6,v,17,ink,700)+line(x,y,306,y,blue,5)+circle(x,y,5,blue)+circle(306,y,5,blue)+
          (i===1?line(183,y,306,y,green,6)+circle(183,y,5,green)+circle(306,y,5,green):'');
      }).join('')+txt(22,181,'⋮',22,ink)+
      (i===0?'':txt(22,209,i===1?'∩':'∪',20,ink,700)+line(i===1?183:60,203,306,203,green,6)+circle(i===1?183:60,203,6,i===1?green:'white',green,2.5)+circle(306,203,6,green)+txt(170,237,i===1?'[1, 2]':'(0, 2]',20,green,700));
    return {svg,alt:['구간의 왼쪽 끝은 1, 이분의 일, 삼분의 일, 사분의 일 순으로 작아진다.','교집합은 1 이상 2 이하.','합집합은 0 초과 2 이하.'][i]};
  },250);
  story('f-set/세 자리로 부분집합을 고르면','비트열과 부분집합',[
    ['세 자리','각 자리가 누구를 가리킬까?','Who does each position represent?','3, 4, 5의 순서는 고정한다.'],
    ['한 가지','101로 고른 사람은?','Who is selected by 101?','첫째와 셋째 자리에 1이 있다.'],
    ['모든 경우','세 자리를 채우는 방법은 몇 가지일까?','How many ways can we fill the three positions?','마지막 자리만 달라지는 두 경우를 한 줄에 놓았다.']
  ],i=>{
    const svg=i<2?many(3,k=>{
      const x=80+k*90,on=i&&k!==1;
      return circle(x,42,23,on?green:ink)+txt(x,49,k+3,21,'white',700)+line(x,65,x,98,on?green:ink,2)+
        rect(x-28,98,56,54,on?'#ceead7':'#e4eaf0',8)+txt(x,133,i?'101'[k]:'?',24,on?green:ink,700);
    })+txt(170,199,i?'101  →  {3, 5}':'B = {3, 4, 5}',21,ink,700):
      many(8,k=>{
        const x=7+166*(k%2),y=9+52*Math.floor(k/2),bits=k.toString(2).padStart(3,'0');
        return rect(x,y,158,45,k===5?'#ceead7':'#e9eff6',7)+txt(x+79,y+29,bits+' → '+(k?'{'+[3,4,5].filter((n,j)=>bits[j]==='1').join(',')+'}':'∅'),17,ink,700);
      });
    return {svg,alt:['세 자리는 3, 4, 5에 차례로 대응한다.','101은 3과 5를 고른다.','000부터 111까지 비트열 여덟 개와 그에 대응하는 부분집합 여덟 개.'][i]};
  },222);
})();
