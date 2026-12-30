// 17. 한 점의 높이와 그 점에서의 기울기를 나란히 따라간다.
(()=>{
 const {register,line,path,txt,rect,circle,many,arrow}=ngVisual;
 const ink='#19384a',slate='#536574',grid='#d5dee2',blue='#185f9d',sky='#cde5f3',
   rust='#a63f18',peach='#f8cca1',leaf='#096959',mint='#b5e2ce',dash='stroke-dasharray="4 4"';
 const fmt=n=>String(+n.toFixed(5)).replace('-','−');
 const dot=(x,y,c,id='')=>circle(x,y,5.5,c,'white',1.5,id?'data-plot="'+id+'"':'');
 const curve=(n,x,y,c)=>path(many(n+1,k=>(k?'L':'M')+x(k/n).toFixed(3)+' '+y(k/n).toFixed(3)),'none',c,3);
 const footer=(str,c=ink)=>rect(8,213,324,34,'#edf3f6',7)+txt(170,236,str,17,c);
 function scene(heading,title,rows,draw,height=254,anchor){
   register('f-deriv/'+heading,{title,height,anchor,steps:rows.map(r=>r[0]),prompts:rows.map(r=>r[2]),notes:rows.map(r=>r[4]),
    frame(i,k){return {...draw(i,k),ask:rows[i][1],note:rows[i][3]}}
   });
 }
 scene('두 점을 가까이 옮기고 곡선 확대하기','1초 전후로 읽는 기울기',[
   ['1초에서 1.5초까지','1초에서 1.5초까지 가로로 0.5초 움직이면 세로로는 얼마나 올라갈까?','From 1 s to 1.5 s we move half a second to the right. How far up do we go?',
    '높이가 1 m에서 3.375 m로 바뀐다. 세로로 올라간 2.375 m를 가로로 간 0.5초로 나누면 평균 속도는 4.75 m/s다.','The height changes from 1 m to 3.375 m. Divide the rise of 2.375 m by the run of 0.5 s to get an average velocity of 4.75 m/s.'],
   ['앞선 시각으로','이번에는 P에서 왼쪽으로 0.5초 거슬러 가자. 기울기의 부호도 바뀔까?','From P, go back half a second to the left. Does the slope change sign?',
    '왼쪽으로 가니 시간의 차이는 음수다. 높이도 낮아져서 두 음수를 나누면 기울기는 여전히 양수다.','Moving left gives a negative change in time. The height decreases too. Dividing two negative numbers still gives a positive slope.'],
   ['두 점 사이를 좁히면','주황색 점 Q를 파란 점 P에 가까이 옮기면 기울기는 어디에 가까워질까?','What slope do we approach as the orange point Q moves closer to the blue point P?',
    '1초의 바로 앞뒤로 0.1초씩 잡으면 기울기는 각각 2.71과 3.31이다. 두 점이 겹치는 순간에는 나눗셈을 할 수 없다.','Over the 0.1 s just before and just after 1 s the slopes are 2.71 and 3.31. When the points coincide we cannot divide.']
 ],(i,k=.1)=>{
   const h=[.5,-.5,k][i],t=1+h,ds=t**3-1;
   const x=t=>42+160*t,y=s=>177-36*s,P=x(1),Y=y(1),Q=x(t),Z=y(t**3);
   const violet='#663b99',sec=(m,c,attr)=>line(x(1-1/m),y(0),x(1.59),y(1+.59*m),c,2.5,attr);
   const rise=String(+ds.toFixed(6)).replace('-','−'),run=fmt(h);
   const div=h<0?'('+run+')':run;
   const rate=h?fmt(ds/h):null;
   const svg=txt(16,21,'위치 (m)',15,ink,600,'start')+
    many(4,j=>line(42,y(j),302,y(j),grid,1)+txt(30,y(j)+5,j,14,slate))+
    many(3,j=>line(x(.5+j/2),40,x(.5+j/2),177,grid,1)+txt(x(.5+j/2),198,fmt(.5+j/2),15))+
    line(42,35,42,177,slate,1.5)+line(42,177,302,177,slate,1.5)+txt(316,198,'초',14)+
    (h?rect(Math.min(P,Q),Math.min(Y,Z),Math.abs(P-Q),Math.abs(Y-Z),'#fcedd6'):'')+
    curve(80,r=>x(1.6*r),r=>y((1.6*r)**3),blue)+
    (i===2?sec(3,leaf,dash):'')+
    (h?sec(ds/h,rust,'data-plot="secant"')+
      line(P,Y,Q,Y,violet,3,'data-plot="run"')+line(Q,Y,Q,Z,rust,3,'data-plot="rise"')+
      dot(Q,Z,rust,'Q')+txt(Q+(h>0?21:-14),Z+(h>0?6:-12),'Q',15,rust):'')+
    dot(P,Y,blue,'P')+txt(P+(h<0?15:-15),Y+(h<0?20:-13),h?'P':'P = Q',15,blue)+
    txt(138,22,'s = t³',17,blue)+txt(317,22,i===2?'점선 기울기 3':'할선 PQ',15,i===2?leaf:rust,650,'end')+
    rect(8,208,147,31,'#eee8f8',6)+txt(81,229,'가로  '+run+' s',15,violet)+
    rect(160,208,172,31,'#ffead9',6)+txt(246,229,'세로  '+rise+' m',15,rust)+
    txt(170,266,h?rise+' ÷ '+div+' = '+rate+' m/s':'0 ÷ 0   ·   할선이 정해지지 않는다',17,ink);
   const alt=h?'P에서 Q까지 시간의 차이는 '+run+'초, 위치의 차이는 '+rise+' m다. 할선의 기울기는 '+rate+'다.':'P와 Q가 겹쳐 할선을 그릴 수 없다.';
   return {svg,alt,control:i===2?{label:'시간의 차이 h',min:-.5,max:.5,step:.05,value:h,text:run+' s'}:null};
 },280,'secant-slope');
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
 scene('두 값이 늘 같을 수도 있을까','한 개 늘릴 때 남는 차이',[
   ['정사각형의 모서리','한 변이 x인 정사각형을 가로세로 1씩 키우면 두 띠 말고 어디가 더 늘어날까?','Lengthen each side of a square of side x by one. What do the two new strips leave out?',
    '초록색 두 띠의 넓이를 더하면 2x다. 실제로 늘어난 넓이에는 주황색 모서리 한 칸도 들어간다.','The green strips have total area 2x. The actual increase also includes the orange unit square in the corner.'],
   ['괄호 세 개','괄호 세 개에서 1을 두 번 고르면 x는 몇 번 곱할까?','If we choose 1 from two of the three factors, how many factors of x remain?',
    '한 번이다. x가 나올 자리가 세 곳이니 합하면 3x다. 세 곳에서 모두 1을 고르면 1이 더 남는다.','Just one. The x can come from any of three places, giving 3x in all. Choosing 1 from all three factors adds another 1.'],
   ['괄호 네 개','괄호가 네 개라면 1을 고를 두 자리는 몇 가지일까?','With four factors, how many ways can we choose two positions for the ones?',
    '주황색 두 칸의 자리를 고르면 나머지 두 칸에는 x가 들어간다. 여섯 가지에서 각각 x²이 나오니 합은 6x²이다.','Choose two orange positions and put x in both remaining slots. Each of the six choices gives x², for a total of 6x².']
 ],i=>{
   const tile=(x,y,one)=>rect(x,y,25,25,one?peach:sky,4)+txt(x+12.5,y+18,one?'1':'x',16,one?rust:blue);
   if(!i)return {svg:txt(170,23,'(x + 1)² − x²',18)+
     rect(42,72,108,108,sky)+rect(42,45,108,27,mint)+rect(150,72,27,108,mint)+rect(150,45,27,27,peach)+
     txt(96,132,'x²',22,blue)+txt(96,64,'x',17,leaf)+txt(164,132,'x',17,leaf)+txt(164,64,'1',16,rust)+
     txt(252,75,'두 띠',15,leaf)+txt(252,100,'x + x = 2x',18,leaf)+
     txt(252,140,'모서리',15,rust)+txt(252,165,'1 × 1 = 1',18,rust)+
     footer('실제 증가분   2x + 1',ink),alt:'원래 넓이 x²에 넓이가 x인 띠 두 개와 넓이가 1인 모서리가 더해진다.'};
   if(i===1)return {svg:txt(170,24,'(x + 1)(x + 1)(x + 1)',17)+
     many(3,k=>many(3,j=>tile(50+32*j,44+32*k,j!==k))+txt(176,62+32*k,'= x',16,blue))+
     many(3,j=>tile(50+32*j,162,true))+txt(176,180,'= 1',16,rust)+
     txt(266,94,'합 3x',18,blue)+txt(266,180,'합 1',18,rust)+footer('(x + 1)³ − x³ − 3x² = 3x + 1'),
     alt:'x와 1과 1을 곱하는 세 가지 순서에서 3x가 나온다. 1만 세 번 곱한 항까지 합하면 3x+1이다.'};
   const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
   return {svg:txt(170,24,'(x + 1)(x + 1)(x + 1)(x + 1)',17)+
     many(6,k=>many(4,j=>tile(28+158*(k%2)+31*j,48+41*Math.floor(k/2),pairs[k].includes(j))))+
     txt(170,193,'4 × 3 ÷ 2 = 6',17,ink)+footer('1을 두 번 고른 항의 합   6x²',blue),
     alt:'네 자리 중 두 자리에 1을 놓는 방법은 여섯 가지다. 나머지 두 자리의 x를 곱하면 각각 x²이다.'};
 },254,'cost-gap');
})();
