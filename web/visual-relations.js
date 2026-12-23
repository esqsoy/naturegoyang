// 4~8번. 처음에 정한 위치와 눈금을 지켜 바뀐 양을 같은 그림에서 비교한다.
(()=>{
 const {rect,line,circle,txt,path,register}=window.ngVisual;
 const ink='#20364b',teal='#097669',mint='#d8efe8',rust='#c25222',peach='#ffe5cc';
 const violet='#6551ab',lilac='#eae6fa',gold='#efbd4a',paper='#fbfaf5',grey='#526774';
 const group=(x,y,s,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+s+'</g>';
 const many=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
 const dash='stroke-dasharray="5 5"';
 const badge=(x,y,w,text,fill,fg)=>rect(x-w/2,y-15,w,30,fill,9)+txt(x,y+6,text,17,fg,700);
 const arrow=(x,y,u,v,c,w=3)=>{
  const a=Math.atan2(v-y,u-x);
  return line(x,y,u-7*Math.cos(a),v-7*Math.sin(a),c,w)+
    group(u,v,path('M0 0L-12 -6V6Z',c),a*180/Math.PI);
 };

 // 한 칸의 의미는 위에서 걸은 거리, 아래에서 타일 한 장의 넓이다.
 function walker(x){
  return group(x,45,
   circle(1,-27,5,ink)+path('M-9 -11L-6 -18L2 -20L7 -13L13 -14M0 -19L-2 -8L6 -1M-2 -8L-10 0','none',ink,3.6,'stroke-linecap="round" stroke-linejoin="round"')+
   line(0,-18,-2,-10,teal,7)+line(-12,-26,3,-26,rust,2));
 }
 function tile(x,y,first){
  const c=first?teal:rust;
  return group(x,y,rect(0,0,48,48,first?mint:peach,0,c,1.3)+
    path('M24 5Q24 24 43 24Q24 24 24 43Q24 24 5 24Q24 24 24 5Z',c,c,1)+
    circle(24,24,4,paper));
 }
 register('f-ratio',{
  title:'시간을 두 배로, 한 변을 두 배로',
  steps:['5분 걷기','10분 걷기','가로만','세로까지'],
  frame(i){
   const n=i===0?1:2,m=i<2?1:i===2?2:4;
   const svg=line(25,51,305,51,'#d2dcd5',8)+
    line(25,51,165,51,teal,8)+(i?line(165,51,305,51,rust,8):'')+
    many(3,k=>circle(25+140*k,51,5,paper,k===0?teal:ink,2))+
    walker(i?305:165)+txt(25,77,'출발',15)+txt(165,77,'5분',16,teal)+txt(305,77,'10분',16,i?rust:grey)+
    txt(23,32,'같은 속력',15,teal,700,'start')+
    line(18,88,322,88,'#d0d9d9',1)+
    many(m,k=>tile(30+48*(k%2),151-48*Math.floor(k/2),k===0))+
    txt(227,123,['정사각형 타일','정사각형 타일','직사각형','큰 정사각형'][i],16,ink)+
    badge(227,155,149,['처음 한 장','처음 한 장','한 줄에 두 장','두 줄에 네 장'][i],i<2?mint:peach,i<2?teal:rust)+
    txt(227,193,['','한 변을 두 배로?','가로만 두 배','넓이는 네 배'][i],16,ink);
   return {svg,
    ask:['5분 동안 걸은 거리를 한 구간으로 잡아 보자.','같은 속력으로 5분을 더 걸으면 어디까지 갈까?','타일을 옆에 한 장 더 놓으면 어떤 모양일까?','세로도 두 배로 늘리려면 몇 장 더 놓을까?'][i],
    note:['길 위에 색칠한 부분이 5분 동안 걸은 거리다. 아래 타일 한 장은 정사각형이다.','10분이면 같은 길이의 두 구간을 걷는다. 정사각형 타일의 한 변이 두 배라면 넓이도 두 배일까?','두 장으로 만든 직사각형은 처음보다 넓이가 두 배다. 세로 길이는 그대로다.','두 장을 더 놓으면 가로와 세로가 모두 두 배가 된다. 넓이는 2 × 2 = 4배다.'][i],
    alt:'위에는 5분씩 나눈 길이 있고 '+n+'구간을 걸었다. 아래에는 같은 크기의 타일 '+m+'장이 '+(i===3?'두 줄로':'한 줄로')+' 놓여 있다.'};
  }
 });

 // 한 변의 길이를 수직선의 한 칸으로 삼는다. 빗변의 끝은 원점을 중심으로 돈다.
 const diagonal=i=>{
  const x=50,y=152,s=116,d=s*Math.SQRT2,angle=[45,22.5,0][i]*Math.PI/180;
  const ex=x+d*Math.cos(angle),ey=y-d*Math.sin(angle);
  return rect(x,y-s,s,s,mint,0,teal,2)+txt(x+s/2,25,'1',17,teal)+txt(32,y-s/2+6,'1',17,teal)+
   line(14,y,318,y,ink,2)+many(3,k=>line(x+k*s,y-5,x+k*s,y+6)+txt(x+k*s,182,k,18))+
   (i?line(x,y,x+s,y-s,teal,2,dash)+path('M166 36 A'+d+' '+d+' 0 0 1 '+(x+d)+' 152','none',rust,2,dash):'')+
   line(x,y,ex,ey,rust,4,'data-leg="diagonal"')+circle(ex,ey,5,rust)+circle(x,y,5,ink)+
   (i<2?txt(262,70,i?'길이는 그대로':'대각선',16,rust)+line(232,78,ex+7,ey,rust,1.5):
     txt(x+d,182,'√2',20,rust)+txt(260,69,'1 < √2 < 2',17,rust));
 };
 register('f-algebra/대각선을 수직선에 옮기면',{
  title:'대각선의 길이',steps:['한 변이 1','돌리기','수직선 위의 점'],
  frame(i){return {svg:diagonal(i),
   ask:['한 변의 길이가 1이면 대각선은 1보다 길까?','왼쪽 아래 끝을 0에 고정하고 주황색 선분을 돌려 보자.','다른 쪽 끝은 어느 두 눈금 사이에 닿을까?'][i],
   note:['가로로 한 칸 간 뒤 위로도 한 칸 올라가면 맞은편 꼭짓점이다.','선분을 늘이거나 줄이지 않았다. 끝이 지나가는 길을 점선으로 그렸다.','한 칸보다는 길고 두 칸보다는 짧다. 이 점까지의 거리가 정사각형의 대각선 길이다.'][i],
   alt:['눈금 0과 1을 밑변 양 끝으로 한 정사각형의 대각선이다.','한쪽 끝은 0에 있고 다른 끝은 점선을 따라 수직선 쪽으로 내려간다.','대각선과 같은 길이의 선분이 0에서 1과 2 사이의 루트 2까지 놓였다.'][i]} }
 });
 // 격자 한 칸은 두 그림에서 모두 1. 같은 높이에서 점의 가로 위치만 바꾼다.
 register('f-ratio/가로 눈금에 어떤 수를 적을까?',{
  title:'가로축을 바꿔 읽기',steps:['한 변','한 변의 제곱'],
  frame(i){
   const x=a=>165+15*a,y=a=>166-15*a;
   const grid=many(10,j=>line(x(j),y(0),x(j),y(9),'#dbe3e3',1)+line(x(0),y(j),x(9),y(j),'#dbe3e3',1));
   const points=[1,2,3].map((a,k)=>{
    const h=a*a,c=[violet,teal,rust][k];
    return (i&&k?circle(x(a),y(h),4,paper,c,1.6)+line(x(a)+5,y(h),x(h)-5,y(h),c,2,dash):'')+
      circle(x(i?h:a),y(h),4.5,c,'white',1,'data-square="'+a+'"')+txt(151,y(h)+5,h,14,c);
   }).join('');
   const svg=many(9,j=>rect(26+30*(j%3),42+30*Math.floor(j/3),30,30,peach,0,rust,1.4))+
     txt(71,30,'한 변 3',16,rust)+txt(71,157,'넓이 9',17,rust)+
     grid+line(x(0),y(9),x(0),y(0))+line(x(0),y(0),x(9)+12,y(0))+
     txt(165,18,'넓이',15,ink)+txt(232,202,i?'한 변의 제곱':'한 변의 길이',15,ink)+
     [0,1,2,3,4,9].map(j=>txt(x(j),184,j,14,ink)).join('')+
     (i?line(x(0),y(0),x(9),y(9),teal,2):'')+points;
   return {svg,ask:i?'가로축에 한 변의 제곱을 쓰면 주황색 점은 어디로 갈까?':'세 칸씩 세 줄이다. 한 변의 길이와 넓이를 점 하나에 담으려면?',
    note:i?'높이는 9 그대로다. 가로 값만 3에서 9로 바뀐다. 빈 원은 점이 옮겨 오기 전의 자리다.':'가로로 3, 위로 9만큼 간 곳에 주황색 점을 찍었다. 더 작은 두 정사각형의 점도 보인다.',
    alt:i?'점 (2,4)와 (3,9)가 (4,4)와 (9,9)로 이동해 (1,1)과 한 직선에 놓인다.':'아홉 칸짜리 정사각형 옆 그래프에 (1,1), (2,4), (3,9)가 찍혀 있다.'};
  }
 });
 register('f-set/반대쪽 가지를 남겨도 될까?',{
  title:'출력은 그대로, 돌아갈 곳은?',steps:['오른쪽 가지','왼쪽 가지'],
  frame(i){
   const sign=i?-1:1,x=170+sign*100;
   // x축 한 칸 50, y축 한 칸 31. 포물선은 이차 베지에로 정확히 그린다.
   const branch=(s,on)=>path('M170 160 Q'+(170+s*55)+' 160 '+(170+s*110)+' 9.96','none',on?teal:'#8a9ba3',on?3:2,on?'':dash);
   return {svg:line(25,160,315,160)+line(170,12,170,170)+line(26,36,314,36,violet,2)+
    branch(-1,i===1)+branch(1,i===0)+txt(41,26,'y = 4',16,violet)+
    txt(170,185,0,16)+txt(70,185,'−2',18,i?teal:grey)+txt(270,185,'2',18,i?grey:teal)+
    circle(170,160,4,teal)+line(x,42,x,154,teal,2,dash)+circle(x,36,5.5,teal,'white',1.2,'data-input="'+(2*sign)+'"')+
    badge(170-sign*106,126,96,i?'x ≤ 0':'x ≥ 0',mint,teal),
    ask:i?'왼쪽 가지를 남기면 4에서 어디로 돌아갈까?':'오른쪽 가지를 남기면 4에서 어디로 돌아갈까?',
    note:i?'이번에는 −2다. 두 그림 모두 원점은 남아 있으므로 0에서 돌아갈 곳은 여전히 0이다.':'점선 부분은 입력 범위에서 빠졌다. 높이 4에서 실선을 만나는 점의 가로 좌표는 2다.',
    alt:i?'왼쪽 가지만 실선이며 높이 4에서 가로 좌표가 −2다.':'오른쪽 가지만 실선이며 높이 4에서 가로 좌표가 2다.'};
  }
 });
 register('f-func',{
  title:'9가 나오기 전의 수',
  steps:['제곱하기','거꾸로 찾기','양수만'],
  frame(i){
   const faded=i===2?'#788590':rust;
   const svg=txt(47,26,'처음 수',16)+txt(154,26,'제곱',16)+txt(288,26,'결과',16)+
    circle(47,68,23,mint,teal,2)+txt(47,76,'3',24,teal)+
    arrow(73,68,97,68,teal)+rect(101,47,106,42,mint,8)+txt(154,75,'3 × 3',20,teal)+
    arrow(211,68,261,92,teal)+(i===2?many(9,k=>rect(261+18*(k%3),78+18*Math.floor(k/3),18,18,peach,0,rust,1.4))+txt(288,156,'9 cm²',16,rust):circle(288,105,28,lilac,violet,2)+txt(288,114,'9',27,violet,700))+
    circle(47,142,23,i===1?peach:paper,faded,2,i===1?'':dash)+txt(47,150,i?'−3':'?',23,faded)+
    (i?arrow(73,142,97,142,faded)+rect(101,121,106,42,i===1?peach:'#e8e9e8',8)+
       txt(154,149,'(−3) × (−3)',17,faded):txt(154,149,'또 있을까?',16,rust))+
    (i===1?arrow(211,142,261,118,rust):'')+
    (i===2?line(28,161,66,123,rust,3)+txt(154,191,'양수만 고르면 −3은 제외',16,rust):
      txt(170,191,i?'처음 수는 둘, 결과는 하나':'3을 제곱한 값은 9다',16,ink));
   return {svg,
    ask:['3을 제곱하면 어떤 수가 나올까?','아래쪽 화살표도 9에 닿는지 확인해 보자.','한 칸의 넓이는 1 cm²다. 타일 한 변의 길이는 몇 cm일까?'][i],
    note:['3을 자기 자신과 곱하면 9다. 9만 보고 처음의 수를 알 수 있을까?','음수끼리 곱해도 양수가 된다. 3과 −3 중 어느 수를 넣었는지는 9만 보고 구별할 수 없다.','한 줄에 세 칸씩 세 줄이다. 한 변은 3 cm다. −3을 제곱해도 9지만 길이로는 쓸 수 없다.'][i],
    alt:['3에서 3 곱하기 3을 거쳐 9로 가는 화살표 아래에 물음표가 있다.','3과 −3을 각각 제곱한 두 화살표가 같은 9로 모인다.','−3에 빗금을 쳤다. 3에서 출발한 화살표가 가로세로 세 칸씩인 정사각형에 닿는다.'][i]};
  }
 });

 // 눈금 32개 사이에 생기는 31칸. 1 m는 왼쪽 끝에서 정확히 열 칸이다.
 function atom(){
  return circle(0,0,22,'#eaf6f0')+circle(0,0,15,mint)+circle(0,0,8,'#96d9c9')+
   many(54,k=>circle(Math.sqrt(k)*3*Math.cos(k*2.4),Math.sqrt(k)*3*Math.sin(k*2.4),1.45,teal,'none',1,'opacity="'+(1-k/75)+'"'))+
   circle(0,0,3,ink);
 }
 function galaxy(){
  return '<g transform="rotate(-20) scale(1 .66)">'+circle(0,0,30,lilac)+
   many(3,k=>group(0,0,path('M0 0Q12 -19 22 -6T9 27Q25 11 18 -1T0 0Z',violet),120*k))+
   circle(0,0,10,'#fff3c3')+circle(0,0,5,gold)+'</g>';
 }
 register('f-sci',{
  title:'원자에서 우리 은하까지',
  steps:['한 칸의 뜻','1 m까지','은하까지'],
  frame(i,k=[0,10,31][i]){
   const x=j=>27+9.2*j;
   const exponent=String(k-10).replace(/[-0-9]/g,d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
   const size='10'+exponent+' m';
   const shade=k<=10?teal:violet;
   const svg=group(39,32,atom())+group(288,32,galaxy())+
    txt(39,74,'원자',16,teal)+txt(288,74,'우리 은하',16,violet)+
    badge(164,32,144,size,peach,rust)+
    line(x(0),109,x(31),109,'#cad1d2',7)+
    (k?line(x(0),109,x(Math.min(10,k)),109,teal,7):'')+
    (k>10?line(x(10),109,x(k),109,violet,7):'')+
    many(32,j=>line(x(j),[0,10,31].includes(j)?92:100,x(j),118,ink,1.5,'data-mark="'+j+'"'))+
    circle(x(k),109,8,'white',shade,3,'data-pointer=""')+circle(x(k),109,3,shade)+
    txt(46,140,'10⁻¹⁰ m',16,teal)+txt(x(10),140,'1 m',16)+txt(291,140,'10²¹ m',16,violet)+
    txt(170,179,k===0?'오른쪽으로 한 칸마다 10배':k<10?'1 m까지 '+(10-k)+'칸 더':k===10?'10⁰ m = 1 m':'10칸 + '+(k-10)+'칸 = '+k+'칸',17,ink,700);
   const text=k+'칸 · '+size;
   return {svg,control:{label:'원자에서',min:0,max:31,value:k,text,track:[x(0),109,x(31),109]},
    ask:['먼저 1 m가 적힌 눈금을 찾아보자.','원자의 지름에서 1 m까지 몇 칸일까?','1 m에서 은하의 지름까지 몇 칸 더 가야 할까?'][i],
    note:['동그라미를 오른쪽으로 한 칸 옮겨 보자. 길이는 열 배가 된다. 한 칸 되돌리면 어떻게 될까?','지수가 −10에서 0까지 커지려면 열 칸을 간다. 지수가 0인 곳에서 길이는 1 m다.','1 m에서 스물한 칸을 더 간다. 두 구간을 합치면 31칸이다. 양 끝의 눈금까지 세면 몇 개일까?'][i],
    alt:'오른쪽으로 한 칸마다 길이가 열 배가 된다. 원자의 지름에서 '+k+'칸 떨어진 눈금이 가리키는 길이는 '+size+'다.'};
  }
 });

 // 바닥에 닿는 왼쪽 끝을 맞춰 두 비탈을 겹쳐 그린다. 그림에서 1 m는 60이다.
 register('f-trig',{
  title:'같은 각도, 다른 경사로',
  steps:['짧은 비탈','겹쳐 보기','높이 재기','비교하기'],
  frame(i){
   const x=22,y=160,a=x+60*Math.sqrt(3),b=x+120*Math.sqrt(3);
   const marker=(u,v,name,c)=>line(u,v,u,y,c,3)+
    path('M'+(u-9)+' '+y+'v-9h9','none',c,1.6)+circle(u,v,4,c)+
    txt(u+10,(v+y)/2+5,name,17,c,700,'start');
   const svg=
    (i?path('M'+x+' '+y+'L'+b+' 40V160Z',peach):'')+
    path('M'+x+' '+y+'L'+a+' 100V160Z',mint)+
    line(12,y,317,y,ink,2.5)+
    (i?line(a,100,b,40,rust,6)+circle(b,40,4,rust):'')+
    line(x,y,a,100,teal,6)+circle(a,100,4,teal)+
    group(x,y,path('M38 0A38 38 0 0 0 32.91 -19','none',ink,1.6))+
    txt(88,149,'30°',16,ink)+
    group(x,y-14,txt(53,0,'2 m',18,teal,700),-30)+
    (i?group(x-14,y-24,line(0,0,240,0,rust,1.5)+line(0,-5,0,5,rust,1.5)+line(240,-5,240,5,rust,1.5)+txt(120,-6,'전체 4 m',17,rust,700),-30):'')+
    (i>=2?marker(a,100,'1 m',teal)+marker(b,40,'2 m',rust):
      line(a,100,a,y,teal,2,dash)+txt(a+13,139,'?',20,teal)+
      (i?line(b,40,b,y,rust,2,dash)+txt(b+13,110,'?',20,rust):''))+
    (i===3?badge(79,184,86,'1 ÷ 2',mint,teal)+txt(135,191,'=',18)+badge(192,184,86,'2 ÷ 4',peach,rust)+
      txt(271,191,'= 1/2',18):txt(170,192,'수평인 바닥',15,ink));
   return {svg,
    ask:['30°로 기울어진 비탈의 길이가 2 m면 높이도 2 m일까?','4 m 경사로의 시작점을 같은 자리에 놓으면?','두 끝에서 바닥까지 수직으로 재면 어떨까?','높이를 비탈의 길이로 나누면 무엇이 같을까?'][i],
    note:['2 m는 비탈을 따라 잰 길이다. 높이는 경사로 끝에서 바닥까지 수직으로 잰다.','두 경사로의 각은 모두 30°다. 겹친 부분까지 합쳐 긴 비탈 전체가 4 m다.','짧은 비탈은 1 m, 긴 비탈은 2 m 높아진다. 비탈이 두 배로 길어지니 높이도 두 배다.','1 ÷ 2와 2 ÷ 4는 모두 1/2이다. 30°에서는 높이가 비탈 길이의 절반이다.'][i],
    alt:['길이 2 m인 비탈은 수평인 바닥과 30°를 이룬다. 비탈 끝에서 바닥까지 수직인 점선을 그렸다.','길이 4 m인 경사로가 짧은 경사로의 2 m 지점을 지나 같은 방향으로 더 올라간다.','두 경사로의 끝에서 바닥까지 수직으로 잰 길이가 각각 1 m, 2 m다.','길이가 각각 2 m, 4 m인 경사로에서 높이를 비탈 길이로 나눈 값은 둘 다 1/2이다.'][i]};
  }
 });

 function school(){
  return rect(-20,-21,40,21,'#f6d893',2,ink,1.5)+path('M-25 -21L0 -35L25 -21Z',rust,ink,1.5)+
    rect(-5,-12,10,12,ink,1)+rect(-16,-15,7,8,paper,1)+rect(9,-15,7,8,paper,1)+circle(0,-25,3,paper);
 }
 register('f-vector',{
  title:'학교에서 얼마나 멀어졌을까?',
  steps:['동쪽으로','다시 서쪽','대신 북쪽','직선거리'],
  frame(i,angle=90){
   const turn=i===1?180:i===3?angle:90, rad=turn*Math.PI/180;
   const x=i?169+120*Math.cos(rad):169,y=i?155-120*Math.sin(rad):155;
   const away=i===0?'3 km':i===2?'?':turn===180?'0 km':turn===90?'3√2 km':'≈'+(Math.hypot(x-49,y-155)/40).toFixed(2)+' km';
   const svg=many(4,k=>line(49+40*k,35,49+40*k,155,'#dce2dc',1.5)+line(49,35+40*k,169,35+40*k,'#dce2dc',1.5))+
    group(29,148,school())+txt(49,186,'학교',16)+
    arrow(49,155,165,155,teal,5)+txt(124,186,'3 km',17,teal,700)+
    (i?arrow(169,155,x,y,rust,5):'')+
    (i>=2?txt(169+60*Math.cos(rad)+29*Math.sin(rad),160-60*Math.sin(rad)+29*Math.cos(rad),'3 km',16,rust,700):'')+
    (i===3?path('M169 35 A120 120 0 0 0 49 155','none',rust,1.5,dash)+
      (turn===180?'':line(49,155,x,y,violet,3,dash))+
      (turn===90?path('M149 155V135H169','none',ink,1.6):''):'')+
    circle(49,155,4,ink)+circle(169,155,4,ink)+circle(x,y,6,gold,ink,2)+
    arrow(278,60,278,32,ink,2)+arrow(278,60,306,60,ink,2)+txt(278,24,'북',15)+txt(320,66,'동',15)+
    txt(279,103,'걸은 거리',15,grey)+txt(279,129,i?'6 km':'3 km',20,ink,700)+
    txt(279,157,'직선거리',15,grey)+txt(279,185,away,20,violet,700);
   return {svg,
    control:i===3?{min:90,max:180,step:5,value:angle,label:'동쪽에서 북쪽으로 돌린 각',text:angle+'° · '+away}:null,
    ask:['동쪽은 그림의 어느 쪽일까?','오던 길을 되짚었다. 지금은 어디일까?','이번에는 북쪽으로 꺾었다. 학교에서 얼마나 멀어졌을까?','두 번째 길을 북쪽에서 서쪽으로 돌리면 어느 거리가 줄어들까?'][i],
    note:['오른쪽이 동쪽이다. 노란 점이 지금 있는 곳이다.','6 km를 걸었지만 학교에 돌아왔으니 처음 위치에서 떨어진 거리는 0이다.','동쪽으로 3 km, 북쪽으로 3 km다. 두 길을 직각삼각형의 두 변으로 생각해 보자.','북쪽으로 꺾으면 직선거리는 √(3² + 3²) = 3√2 km다. 서쪽으로 돌릴수록 노란 점이 학교에 가까워진다. 걸은 거리는 줄곧 6 km다.'][i],
    alt:['학교에서 오른쪽으로 3 km 떨어진 곳에 노란 점이 있다.','서쪽으로 3 km를 되짚어 학교로 돌아왔다.','동쪽으로 3 km, 이어서 북쪽으로 3 km를 걸었다.','동쪽으로 3 km를 걷고 '+angle+'도 돌아 3 km를 더 걸었다. 학교에서 도착점까지 직선거리 '+away+'.'][i]};
  }
 });
})();
