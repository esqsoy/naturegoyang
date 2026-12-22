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
})();
