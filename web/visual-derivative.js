// 17. 한 점의 높이와 그 점에서의 기울기를 나란히 따라간다.
(()=>{
 const {register,line,path,txt,rect,circle,many,arrow}=ngVisual;
 const ink='#19384a',slate='#536574',grid='#d5dee2',blue='#185f9d',sky='#cde5f3',
   rust='#a63f18',peach='#f8cca1',leaf='#096959',mint='#b5e2ce',dash='stroke-dasharray="4 4"';
 const fmt=n=>String(+n.toFixed(5)).replace('-','−');
 const dot=(x,y,c,id='')=>circle(x,y,5.5,c,'white',1.5,id?'data-plot="'+id+'"':'');
 const curve=(n,x,y,c)=>path(many(n+1,k=>(k?'L':'M')+x(k/n).toFixed(3)+' '+y(k/n).toFixed(3)),'none',c,3);
 const footer=(str,c=ink)=>rect(8,213,324,34,'#edf3f6',7)+txt(170,236,str,17,c);
 function scene(heading,title,rows,draw,height=254){
   register('f-deriv/'+heading,{title,height,steps:rows.map(r=>r[0]),prompts:rows.map(r=>r[2]),notes:rows.map(r=>r[4]),
    frame(i,k){return {...draw(i,k),ask:rows[i][1],note:rows[i][3]}}
   });
 }
 scene('두 점을 가까이 옮기고 곡선 확대하기','1초 전후로 읽는 기울기',[
   ['1초부터 1.5초까지','1초부터 1.5초까지 차의 위치는 얼마나 바뀌었을까?','How much did the car’s position change from 1 s to 1.5 s?',
    '위치는 1 m에서 3.375 m로 바뀌었다. 0.5초 동안 2.375 m를 갔으니 평균 속도는 4.75 m/s다.','The position changed from 1 m to 3.375 m. Traveling 2.375 m in half a second gives an average velocity of 4.75 m/s.'],
   ['0.5초부터 1초까지','0.5초부터 1초까지의 평균 속도는 얼마일까?','What was the average velocity from 0.5 s to 1 s?',
    '같은 0.5초 동안 0.875 m를 갔다. 왼쪽 점에서 오른쪽 점으로 읽으면 기울기는 1.75다.','In the same amount of time, the car traveled 0.875 m. Reading from left to right gives a slope of 1.75.'],
   ['한순간','두 쪽에서 시간 간격을 줄이면 어느 기울기에 다가갈까?','What slope do we approach as we shorten the interval on either side?',
    '앞뒤로 0.1초씩 잡으면 각각 2.71과 3.31이다. 간격을 더 줄이면 양쪽 모두 3에 다가간다.','The slopes over the 0.1 s just before and just after 1 s are 2.71 and 3.31. Both approach 3 as the intervals shrink.']
 ],i=>{
   const x=t=>42+160*t,y=s=>177-36*s,P=x(1),Y=y(1);
   const t=i===0?1.5:.5,Q=x(t),Z=y(t**3);
   const sec=(h,c)=>{const m=3+3*h+h*h;return line(x(1-1/m),y(0),x(1.59),y(1+.59*m),c,2.5)};
   const svg=txt(16,21,'위치 (m)',15,ink,600,'start')+
    many(4,j=>line(42,y(j),302,y(j),grid,1)+txt(30,y(j)+5,j,14,slate))+
    many(3,j=>line(x(.5+j/2),40,x(.5+j/2),177,grid,1)+txt(x(.5+j/2),198,fmt(.5+j/2),15))+
    line(42,35,42,177,slate,1.5)+line(42,177,302,177,slate,1.5)+txt(316,198,'초',14)+
    (i===2?sec(-.1,rust)+sec(.1,rust):rect(Math.min(P,Q),Math.min(Y,Z),80,Math.abs(Y-Z),'#fcedd6')+
     line(Math.min(P,Q),Math.max(Y,Z),Math.max(P,Q),Math.max(Y,Z),rust,2,dash)+line(Math.max(P,Q),Y,Math.max(P,Q),Z,rust,2,dash))+
    curve(80,r=>x(1.6*r),r=>y((1.6*r)**3),blue)+
    (i===2?sec(0,leaf):sec(t-1,rust)+dot(Q,Z,rust)+txt(Q-16,Z-14,'Q',16,rust))+
    dot(P,Y,blue)+txt(P-10,Y-19,'P',16,blue)+
    txt(138,22,'s = t³',17,blue)+txt(317,22,i===2?'접선의 기울기 3':'할선 PQ',15,i===2?leaf:rust,650,'end')+
    footer(['2.375 ÷ 0.5 = 4.75 m/s','0.875 ÷ 0.5 = 1.75 m/s','2.71   →   3   ←   3.31'][i],i===2?leaf:rust);
   return {svg,alt:['1초에서 1.5초까지의 할선 기울기는 4.75다.','0.5초에서 1초까지의 할선 기울기는 1.75다.','두 주황색 할선 사이에 기울기가 3인 초록색 접선이 있다.'][i]};
 });
 scene('한 점의 미분계수에서 도함수로','한 점에서 읽은 기울기를 옮겨 그리기',[
   ['한 점의 기울기','포물선의 가장 낮은 점에서 접선은 어느 방향일까?','Which way does the tangent point at the lowest point of the parabola?',
    '접선이 수평이다. 아래 그래프에서 같은 가로 위치에 높이가 0인 점을 찍는다.','The tangent is horizontal. On the lower graph, plot a point at height zero with the same x-coordinate.'],
   ['기울기의 자취','가로 위치가 −1과 1일 때 어느 쪽의 기울기가 더 클까?','Which slope is greater, the one at −1 or the one at 1?',
    '두 점의 높이는 모두 1이다. 왼쪽의 기울기는 −2, 오른쪽은 2다. 각 기울기를 높이로 옮겨 그리면 아래의 직선이 나온다.','Both points have height 1. The slope is −2 on the left and 2 on the right. Plotting each slope as a height gives the line below.']
 ],(i,k=1)=>{
   const a=i?k:0,x=170+62*a,y=98-16*a*a,z=174-26*a;
   const left=a===-2?6:19,right=a===2?6:19;
   const svg=txt(15,20,'높이  x²',16,blue,600,'start')+txt(325,20,'y = '+fmt(a*a),16,blue,600,'end')+
    many(5,j=>line(46+62*j,30,46+62*j,228,grid,1,dash))+
    many(2,j=>line(30,j?174:98,310,j?174:98,slate,1.3))+
    line(170,28,170,98,slate,1.3)+line(170,121,170,228,slate,1.3)+
    curve(100,u=>46+248*u,u=>98-16*(4*u-2)**2,blue)+
    line(x,y,x,z,slate,1.5,dash)+
    txt(18,119,'기울기',15,leaf,600,'start','paint-order="stroke" stroke="white" stroke-width="4"')+
    line(x-left,y+left*32*a/62,x+right,y-right*32*a/62,rust,3)+dot(x,y,blue,'value')+
    (i?line(46,226,294,122,leaf,3):'')+dot(x,z,leaf,'slope')+
    many(5,j=>txt(46+62*j,246,fmt(j-2),14))+txt(319,246,'x',15)+
    rect(12,258,316,32,'#e3f4ed',7)+txt(170,280,'x = '+fmt(a)+'  ·  기울기 = '+fmt(2*a),17,leaf);
   return {svg,alt:'가로 위치 '+fmt(a)+'에서 포물선의 높이는 '+fmt(a*a)+', 기울기는 '+fmt(2*a)+'다.',
    control:i?{label:'가로 위치',min:-2,max:2,step:.25,value:a,text:fmt(a),track:[46,226,294,122]}:null};
 },298);
 scene('양쪽 기울기가 다르면','같은 점에서 갈라지는 두 기울기',[
   ['왼쪽에서','왼쪽에서 원점으로 다가가면 가로로 한 칸 갈 때 높이는 얼마나 변할까?','As we approach the origin from the left, how does the height change with each step to the right?',
    '가로로 한 칸 갈 때마다 한 칸 내려간다. 원점에 아무리 가까워져도 왼쪽 기울기는 −1이다.','Each step to the right takes us one step down. The slope stays at −1 all the way to the origin.'],
   ['오른쪽과 비교','오른쪽에서도 같은 기울기를 얻을까?','Do we get the same slope on the right?',
    '오른쪽 가지에서는 가로로 한 칸 갈 때마다 한 칸 올라간다. 두 가지는 원점에서 만나지만 기울기는 −1과 1로 갈린다.','On the right branch, each step to the right takes us one step up. The branches meet at the origin, but their slopes are −1 and 1.']
 ],i=>{
   const svg=many(5,j=>line(42+64*j,32,42+64*j,169,grid,1))+
    many(3,j=>line(36,38+64*j,304,38+64*j,grid,1))+
    line(26,166,314,166,slate,1.4)+line(170,31,170,183,slate,1.4)+
    txt(170,21,'y = |x|',17)+
    many(5,j=>txt(42+j*64,198,fmt(j-2),15))+
    path('M106 102H170V166Z',peach,'none')+
    (i?path('M170 166H234V102Z',mint):'')+
    line(42,38,170,166,rust,3.5)+line(170,166,298,38,i?leaf:'#9cabb7',3.5)+
    arrow(106,102,166,102,rust,2)+arrow(170,102,170,161,rust,2)+
    txt(125,87,'+1',15,rust)+txt(147,120,'−1',15,rust)+
    (i?arrow(174,166,231,166,leaf,2)+arrow(234,166,234,103,leaf,2)+
      txt(201,184,'+1',15,leaf)+txt(256,141,'+1',15,leaf):'')+
    dot(170,166,ink)+dot(106,102,rust)+(i?dot(234,102,leaf):'')+
    footer(i?'왼쪽  −1   ·   오른쪽  +1':'기울기  −1 ÷ 1 = −1');
   return {svg,alt:'절댓값 그래프의 왼쪽 가지는 가로 한 칸에 한 칸 내려간다.'+(i?'오른쪽은 가로 한 칸에 한 칸 올라간다.':'')};
 });
 scene('직사각형의 두 띠와 모서리','늘어난 넓이를 나누어 세기',[
   ['두 띠','가로와 세로가 함께 늘 때 두 띠만 더해도 될까?','If both sides grow, do the two strips account for the whole increase?',
    '간격 Δx가 1일 때 가로가 1, 세로가 0.5만큼 늘었다. 두 띠의 넓이는 2와 1.5다. 오른쪽 위에 아직 빈자리가 있다.','Over an interval Δx of 1, the width grows by 1 and the height by 0.5. The two strips have areas 2 and 1.5. The upper right corner is still empty.'],
   ['남은 조각','가로와 세로가 모두 늘어난 부분은 얼마일까?','How much area comes from multiplying the two increases?',
    '모서리는 가로 1, 세로 0.5라서 넓이가 0.5다. 세 조각을 더하면 늘어난 넓이는 4다.','The corner measures 1 by 0.5 and has area 0.5. Together the three pieces add 4 units of area.'],
   ['간격으로 나누기','가로와 세로의 증가량을 모두 절반으로 줄이면 세 조각의 넓이는 어떻게 될까?','What happens to the three areas if we halve both increases?',
    '두 띠는 넓이가 절반이 되고 모서리는 4분의 1이 된다. 간격으로 나눈 뒤에도 모서리의 몫만 계속 줄어든다.','The two strips halve in area, while the corner shrinks to a quarter of its area. After division by the interval, only the corner’s contribution keeps shrinking.']
 ],i=>{
   if(i===2){
    const ticks=[1,.5,.25];
    const svg=txt(170,21,'각 조각의 넓이 ÷ 간격',17)+
     many(3,j=>{const y=63+j*53,h=ticks[j],w=h*31;
       return txt(47,y+19,fmt(h),15,ink,600,'end')+rect(57,y,124,26,sky)+rect(181,y,93,26,mint)+
        rect(274,y,w,26,rust)+txt(119,y+19,'2',16,blue)+txt(227,y+19,'1.5',16,leaf)+
        txt(274+w/2,y-5,fmt(h/2),14,rust);
     })+txt(32,51,'Δx',14,slate)+footer('극한   2 + 1.5 + 0 = 3.5');
    return {svg,alt:'간격 1, 0.5, 0.25에서 두 띠의 몫은 2와 1.5다. 모서리의 몫은 0.5, 0.25, 0.125로 줄어든다.'};
   }
   const svg=rect(49,63,180,120,'#e4e9ed')+rect(49,33,180,30,mint)+rect(229,63,60,120,sky)+
    rect(229,33,60,30,i?rust:'white',0,rust,1.5,i?'':dash)+
    txt(139,53,'1.5',17,leaf)+txt(259,129,'2',18,blue)+txt(259,53,i?'0.5':'?',16,i?'white':rust)+
    txt(139,129,'3 × 2 = 6',19,slate)+txt(139,204,'3',15)+txt(259,204,'1',15,blue)+
    txt(31,128,'2',15)+txt(26,53,'0.5',15,leaf)+
    footer(i?'넓이 증가   2 + 1.5 + 0.5 = 4':'가로  3 → 4       세로  2 → 2.5');
   return {svg,alt:'가로 3, 세로 2인 직사각형 위와 오른쪽에 띠가 붙었다. 오른쪽 위 모서리의 넓이는 '+(i?'0.5다.':'아직 세지 않았다.')};
 });
 scene('사인의 기울기를 높이로 옮기면','사인 곡선에서 기울기 읽기',[
   ['세 접선','사인 곡선의 꼭대기에서는 접선이 어느 쪽으로 기울까?','Which way does the tangent tilt at the peak of the sine curve?',
    '꼭대기의 높이는 1이고 접선은 수평이다. 양쪽의 높이가 0인 두 점에서는 한쪽은 오르고 다른 쪽은 내려간다.','The peak has height 1 and a horizontal tangent. At the two points with height zero, the curve rises at one and falls at the other.'],
   ['세 기울기','각 접선의 기울기를 같은 가로 위치에 높이로 옮기면 어떤 곡선이 어울릴까?','If we plot each slope as a height at the same horizontal position, what curve fits the points?',
    '라디안으로 잰 각 0, π/2, π에서 기울기는 1, 0, −1이다. 세 점은 코사인 곡선에 놓인다. 모든 각에서 맞는지는 식으로 확인해 보자.','At 0, π/2 and π radians the slopes are 1, 0 and −1. These points lie on the cosine curve. We will check the rule for all angles algebraically.']
 ],i=>{
   const svg=txt(66,21,'사인',16,blue)+line(16,16,41,16,blue,3)+
    txt(235,21,i?'코사인':'접선',16,i?leaf:rust)+line(164,16,194,16,i?leaf:rust,3)+
    line(22,113,318,113,slate,1.4)+many(3,j=>line(52+118*j,36,52+118*j,180,grid,1))+
    curve(100,t=>52+236*t,t=>113-61*Math.sin(Math.PI*t),blue)+
    (i?curve(100,t=>52+236*t,t=>113-61*Math.cos(Math.PI*t),leaf):'')+
    many(3,j=>{
     const x=52+118*j,y=j===1?52:113,z=52+j*61,b=(1-j)*61*26*Math.PI/236;
     return (i?line(x,y,x,z,leaf,2,dash)+dot(x,z,leaf):line(x-26,y+b,x+26,y-b,rust,3))+
       dot(x,y,blue)+txt(x,199,['0','π/2','π'][j],15);
    })+footer(i?'기울기      1   →   0   →   −1':'높이      0   →   1   →   0',i?leaf:blue);
   return {svg,alt:i?'코사인 곡선 위의 세 점은 앞에서 본 접선의 기울기를 표시한다.':'사인 곡선이 원점에서 오르고 꼭대기에서 수평을 이루고 π에서 내려간다.'};
 });
 scene('단위로 읽는 변화율','1초당 무엇이 변할까?',[
   ['위치의 변화','2초 동안 위치가 6 m만큼 늘었다. 1초당 평균 변화는 얼마일까?','The position increases by 6 m in 2 s. What is the average change per second?',
    '위치의 변화를 걸린 시간으로 나누면 평균 속도다. 미터를 초로 나누어 m/s로 쓴다.','Divide the change in position by the elapsed time to get the average velocity. Its unit is meters per second, or m/s.'],
   ['속도의 변화','이번에는 2초 동안 속도가 3 m/s에서 7 m/s가 됐다. 1초당 평균 변화는 얼마일까?','Now the velocity changes from 3 m/s to 7 m/s in 2 s. What is its average change per second?',
    '속도의 변화 4 m/s를 2초로 나누면 평균 가속도는 2 m/s²다. m/s²에는 초로 두 번 나눈 흔적이 남아 있다.','Divide the velocity change of 4 m/s by 2 s. The average acceleration is 2 m/s². The squared second records both divisions by time.']
 ],i=>{
   const x=k=>28+40*k,to=i?7:6,from=i?3:0,c=i?leaf:blue;
   const svg=txt(170,26,i?'속도 눈금 (m/s)':'위치 눈금 (m)',17,c)+
     line(28,119,308,119,slate,1.7)+many(8,k=>line(x(k),111,x(k),128,slate,1.6)+txt(x(k),149,k,15))+
     many(2,j=>{const X=x(j?to:from);return line(X,78,X,119,c,1.5,dash)+dot(X,119,c)+txt(X,61,j?'2초 뒤':'처음',14,c)})+
     arrow(x(from),91,x(to),91,c)+txt((x(from)+x(to))/2,79,i?'+4 m/s':'+6 m',16,c)+
     txt(170,187,i?'(7 − 3) m/s ÷ 2 s':'(6 − 0) m ÷ 2 s',18)+
     footer(i?'평균 가속도   2 m/s²':'평균 속도   3 m/s',c);
   return {svg,alt:i?'속도 눈금 3에서 7까지의 차이는 4 m/s다.':'위치 눈금 0에서 6까지의 차이는 6 m다.'};
 });
 scene('공이 올라갔다 내려오는 동안의 속도','같은 높이에 두 번 오는 공',[
   ['올라갈 때','공을 위로 24.5 m/s로 던졌다. 1초 뒤에는 어느 쪽으로 움직일까?','We throw a ball straight up at 24.5 m/s. Which way is it moving one second later?',
    '공기 저항을 무시하고 위쪽을 양의 방향으로 잡자. 높이 19.6 m를 지나며 속도는 +14.7 m/s다. 중력은 아래로 작용해서 공이 점점 느려진다.','Ignore air resistance and take upward as positive. The ball passes 19.6 m at +14.7 m/s. Gravity acts downward, so the ball slows down.'],
   ['꼭대기','꼭대기에서 속도가 0이 되면 가속도도 사라질까?','At the top, the velocity is zero. Does the acceleration vanish too?',
    '2.5초가 되면 공이 잠시 멈춘다. 이 순간에도 가속도는 아래로 9.8 m/s²다.','The ball comes to rest for an instant at 2.5 s. Even then, its acceleration is 9.8 m/s² downward.'],
   ['내려올 때','4초에 다시 높이 19.6 m를 지나면 1초 때와 무엇이 달라질까?','The ball passes 19.6 m again at 4 s. What has changed since 1 s?',
    '속력은 두 번 다 14.7 m/s다. 두 번째에는 아래로 움직이므로 속도는 −14.7 m/s다. 시각을 바꿔도 가속도 화살표는 그대로다.','The speed is 14.7 m/s both times. On the second pass the ball is moving down, so its velocity is −14.7 m/s. The acceleration arrow stays the same as we change the time.']
 ],(i,k=4)=>{
   const t=[1,2.5,k][i],h=t*(24.5-4.9*t),v=24.5-9.8*t,y=189-4.8*h;
   const svg=rect(8,7,138,185,'#e5f3fa',8)+
     many(4,j=>txt(35,194-48*j,j*10,14,slate,500,'end')+line(40,189-48*j,135,189-48*j,'#adc8d3',1,dash))+
     txt(30,27,'m',14,slate)+line(88,42,88,189,'#6a8c9c',1.3,dash)+
     line(12,201,144,201,leaf,2)+
     (i===1?'':line(40,y,144,y,blue,1.5,dash))+
     circle(88,y,10,'#f18038',rust,1.7,'data-plot="ball"')+circle(85,y-3,3,'#ffdba5')+
     txt(189,30,'속도',16,leaf)+txt(286,30,'가속도',16,rust)+
     line(164,110,322,110,slate,1.3,dash)+
     (v?arrow(189,110,189,110-2.6*v,leaf,4):dot(189,110,leaf))+
     arrow(286,110,286,157,rust,4)+
     txt(189,199,(v>0?'+':'')+fmt(v)+' m/s',14,leaf)+txt(286,199,'−9.8 m/s²',14,rust)+
     footer('시각  '+fmt(t)+' s  ·  높이  '+fmt(h)+' m',blue);
   return {svg,alt:fmt(t)+'초에 높이 '+fmt(h)+' m, 속도 '+fmt(v)+' m/s다. 가속도는 계속 아래로 9.8 m/s²다.',
     control:i===2?{label:'시각',min:0,max:5,step:.25,value:t,text:fmt(t)+' s'}:null};
 });
 scene('예제 4. 한계비용','한 개 더 만드는 비용',[
   ['접선으로 예측','100개를 만들었을 때의 기울기를 한 개 더 만들 때까지 유지하면 비용은 얼마만큼 늘까?','How much would cost rise if it kept its slope at 100 units for one more unit?',
    '세로축은 늘어나는 비용을 천 원 단위로 보여 준다. 100개에서 그은 접선을 따라 한 개 더 가면 20, 곧 2만 원이 더 든다는 예상이 나온다.','The vertical axis shows the extra cost in thousands of won. Following the tangent from 100 to 101 units gives a rise of 20, or 20,000 won.'],
   ['실제 비용과 비교','101번째 제품 한 개에 실제로 든 추가 비용과 얼마나 차이가 날까?','How far off is the estimate for the 101st unit?',
    '비용 곡선이 접선보다 조금 아래로 휜다. 실제로는 1만 9900원이 더 들었다. 접선으로 예상한 것보다 100원 적다.','The cost curve bends slightly below its tangent. The actual increase is 19,900 won, or 100 won less than the tangent predicts.']
 ],i=>{
   // 100개에서 출발하여 늘어난 비용만 그린다. 끝점 차이는 별도 눈금으로 확대한다.
   const svg=txt(16,23,'비용 증가 (천 원)',16,ink,600,'start')+
     line(40,37,40,179,slate,1.4)+line(40,179,189,179,slate,1.4)+
     txt(19,181,'0',14)+txt(25,54,'20',14)+line(40,49,173,49,slate,1,dash)+line(173,49,173,179,slate,1,dash)+
     txt(40,202,'100',15)+txt(173,202,'101개',15)+line(40,179,173,49,leaf,3)+dot(40,179,ink)+
     (i?curve(40,r=>40+133*r,r=>179-6.5*(20*r-.1*r*r),blue):'')+
     dot(173,49,leaf)+rect(205,16,125,177,'#edf3f6',9)+txt(267,39,'101개에서',15)+
     line(186,49,205,49,slate,1,dash)+line(222,53,222,158,slate,1.5)+
     many(6,j=>line(217,58+19*j,227,58+19*j,slate,1))+
     dot(222,58,leaf)+txt(241,64,'예측 20',16,leaf,600,'start')+
     (i?dot(222,153,blue)+txt(241,159,'실제 19.9',16,blue,600,'start')+txt(272,115,'차이 0.1',15):txt(269,123,'실제는?',16,blue))+
     txt(267,184,'세로 확대',14,slate)+footer(i?'(20 − 19.9) × 1000원 = 100원':'2만 원/개 × 1개 = 2만 원',i?blue:leaf);
   return {svg,alt:'100개에서 그은 접선으로 예상한 비용 증가분은 2만 원이다.'+(i?'확대한 눈금에서 실제 증가분 1만 9900원과의 차이가 보인다.':'')};
 });
})();
