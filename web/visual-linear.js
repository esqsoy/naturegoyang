// 87~89. 한 점, 넓이 한 칸, 직선 한 방향을 순서대로 고정해 본다.
(()=>{
 const {story,rect,circle,many,path,line,arrow,txt}=ngVisual;
 const blue='#235d96',red='#ab431c',teal='#126651',ink='#21384a',grid='#d8e0e2',green='#c0e9da',dash='stroke-dasharray="4 4"';
 const n=x=>String(+x.toFixed(2)).replace('-','−');
 const coord=(x,y)=>'('+n(x)+', '+n(y)+')';
 const handle=(x,y,c)=>circle(x,y,13,c,'none',1,'opacity=".16"')+circle(x,y,8,c,'white',2)+circle(x,y,2.5,'white');
 function plane(x,y,w,left,right,bottom,top){
  const X=u=>x+w*u,Y=v=>y-w*v;
  const stroke=(a,b,c,d,j)=>line(X(a),Y(b),X(c),Y(d),j?grid:'#6d8490',j?1:1.6);
  let svg=many(right-left+1,t=>stroke(t+left,bottom,t+left,top,t+left))
   +many(top-bottom+1,t=>stroke(left,t+bottom,right,t+bottom,t+bottom));
  return {svg,X,Y};
 }
 story('f-linmap','구멍으로 본 직선',[
  ['한 점','직선 위의 점 하나가 보인다. 선은 어느 쪽으로 기울어 있을까?','One point on the line is visible. Which way does the line slope?','종이가 가린 곳을 상상해 보자. 오른쪽으로 올라가는 선도, 내려가는 선도 이 점을 지나게 그릴 수 있다.'],
  ['핀을 꽂고','파란 점을 위아래로 옮겨 보자. 기울기가 바뀌어도 그대로인 것은?','Drag the blue dot up and down. What stays fixed as the slope changes?','주황색 핀은 (1, 2)에 있다. 세로축에서 출발해 오른쪽으로 한 칸 가는 동안, 높이가 얼마나 달라지는지 보자.'],
  ['두 점','세로축에도 구멍을 냈다. 두 점을 다 지나는 직선은 몇 개일까?','A second hole reveals a point on the vertical axis. How many lines pass through both points?','두 번째 점이 (0, 3)이면 한 칸 가는 동안 높이가 3에서 2로 내려간다. 기울기는 −1이다. 서로 다른 가로 좌표에서 높이를 재면 직선이 하나로 정해진다.']
 ],(i,k=2)=>{
  const b=i===2?-1:k/2,a=2-b;
  const {svg:paper,X,Y}=plane(126,194,38,-2,5,0,4);
  let svg=paper;
  if(!i){
   svg+=rect(21,26,298,181,'#e5dbc2',5)+path('M290 26v29h29Z','#c0ae87')+path('M290 26H319V55Z','#fbfaf5')
    +circle(X(1),Y(2),13,'#fffaf0','#b5a47a',2)
    +line(X(1)+9,Y(2)-9,210,77,ink,1.3)+txt(242,75,'(1, 2)',17)+txt(170,235,'종이 아래 가려진 직선',15);
  }else{
   const r=b?Math.min(3,2/Math.abs(b)):3;
   svg+=line(X(1-r),Y(2-r*b),X(1+r),Y(2+r*b),blue,3)
    +txt(54,24,'절편 '+n(a),16,blue)+txt(256,24,'기울기 '+n(b),16,teal)
    +line(X(1),Y(2),X(1),Y(0),red,1.5,dash)+txt(X(1),214,'1',14,red)
    +txt(X(0),214,'0',14)+txt(30,Y(2)+5,'2',14,red)
    +line(X(-2),Y(2),X(1),Y(2),red,1.2,dash)
    +(i===1?handle(X(0),Y(a),blue):circle(X(0),Y(a),6,blue,'white',2))
    +txt(170,240,coord(0,a)+'   →   (1, 2)',16);
  }
  svg+=circle(X(1),Y(2),6,red,'white',1.5);
  return {svg,alt:!i?'종이에 난 구멍으로 점 (1, 2) 하나만 보인다.':'점 (0, '+n(a)+')와 (1, 2)를 지나는 기울기 '+n(b)+'인 직선.',
   control:i===1?{label:'기울기',text:n(b),min:-4,max:4,value:k,track:[X(0),Y(4),X(0),Y(0)]}:null};
 },252);

 story('f-inner','윗변을 밀어도 남는 것',[
  ['두 변','두 화살표를 각각 한 번씩 따라가면 어디서 만날까?','If you follow each arrow once, where do the two routes meet?','오른쪽으로 두 칸, 위로 한 칸이 밑변이다. 그 끝에서 오른쪽으로 한 칸, 위로 두 칸 가면 (3, 3)에 닿는다. 순서를 바꿔도 마찬가지다.'],
  ['윗변 밀기','주황색 점을 점선 위에서 끌어 보자. 옆변을 줄이면 두 파란 선도 가까워질까?','Drag the orange dot along the dashed line. Do the blue lines get closer as the side gets shorter?','윗변은 같은 직선 위를 미끄러진다. 두 파란 선 사이의 수직 거리는 변하지 않는다. 옆변이 가장 짧아질 때까지 점을 옮겨 보자.'],
  ['가장 짧을 때','윗변과 밑변 사이의 거리를 어느 쪽으로 재야 할까?','In which direction should we measure the distance between the parallel lines?','옆변이 밑변에 수직이 되면 그 길이가 높이다. 처음부터 밑변과 높이는 그대로였으므로 평행사변형과 지금 직사각형의 넓이가 같다.']
 ],(i,k=4)=>{
  const s=i===2 ? .8 : (i?k/10:0),x=1-2*s,y=2-s;
  const {svg:paper,X,Y}=plane(138,187,48,-2,3,-1,3);
  const P=(a,b)=>X(a)+' '+Y(b);
  let svg=paper+path('M'+P(0,0)+'L'+P(2,1)+'L'+P(x+2,y+1)+'L'+P(x,y)+'Z',green,'none',1,'opacity=".75"');
  if(i)svg+=line(X(-2),Y(.5),X(3),Y(3),ink,1.6,dash)
   +line(X(-1),Y(-.5),X(3),Y(1.5),ink,1.2,dash)
   +line(X(0),Y(0),X(-.6),Y(1.2),teal,2,dash);
  svg+=line(X(x),Y(y),X(x+2),Y(y+1),blue,3)+line(X(2),Y(1),X(x+2),Y(y+1),red,2)
   +arrow(X(0),Y(0),X(2),Y(1),blue,3)+arrow(X(0),Y(0),X(x),Y(y),red,3)
   +circle(X(0),Y(0),4,ink);
  if(s===.8)svg+=path('M'+P(.2,.1)+'L'+P(.1,.3)+'L'+P(-.1,.2),'none',ink,1.8);
  if(i===1)svg+=handle(X(x),Y(y),red);
  const size=Math.hypot(x,y);
  svg+=txt(170,25,i?'옆변 길이 ≈ '+size.toFixed(2):'두 경로가 만나는 점 (3, 3)',16,red)
   +txt(170,257,i===2?'밑변 × 높이 = 3':i?'밑변은 그대로 · 윗변은 나란히':'밑변 (2, 1)  ·  옆변 (1, 2)',15,blue);
  return {svg,alt:'밑변 (2, 1), 옆변 '+coord(x,y)+'. 옆변의 길이는 약 '+size.toFixed(2)+(s===.8?'로 가장 짧다.':'다.'),
   control:i===1?{label:'밑변 길이의 몇 배만큼 밀까?',min:0,max:15,value:k,text:n(s)+'배',track:[X(1),Y(2),X(-2),Y(.5)]}:null};
 },272);

 story('f-eigen','같은 직선 위에 남는 화살표',[
  ['오른쪽 한 칸','오른쪽을 가리키던 파란 화살표는 변환 뒤 어느 쪽으로 향할까?','Which way does the blue arrow point after the transformation?','변환 전에는 오른쪽으로 한 칸이다. 변환 뒤에는 오른쪽으로 두 칸, 위로 한 칸이다. 처음 방향과 다르다.'],
  ['방향 찾기','파란 점을 위아래로 끌자. 두 화살표가 같은 직선 위에 놓일 때는?','Drag the blue dot up and down. When do the arrows lie on the same line?','파란 점은 세로 점선 위를, 주황 점은 비스듬한 점선 위를 움직인다. 두 점이 포개질 때는 주황색 테두리가 남는다.'],
  ['두 대각선','두 대각선을 따라 그린 화살표의 길이가 같은 비율로 변할까?','Do the arrows along the two diagonals change length by the same factor?','오른쪽 위로 향한 화살표의 길이는 세 배가 된다. 오른쪽 아래로 향한 화살표는 끝점까지 제자리에 남는다.']
 ],(i,k=5)=>{
  const b=i===1?k/10:0;
  const {svg:paper,X,Y}=plane(106,167,34,-2,4,-2,4);
  let svg=paper;
  if(i===1)svg+=line(X(1),Y(-1.5),X(1),Y(1.5),blue,1.8,dash)
   +line(X(.5),Y(-2),X(3.5),Y(4),red,1.8,dash);
  function pair(t,drag){
   const x=2+t,y=1+2*t;
   return arrow(X(0),Y(0),X(x),Y(y),red,4.4)+circle(X(x),Y(y),t===-1?10:5,t===-1?'white':red,red,2)
    +arrow(X(0),Y(0),X(1),Y(t),blue,3.2)+(drag?handle(X(1),Y(t),blue):circle(X(1),Y(t),4,blue));
  }
  if(i===2)svg+=pair(1,false)+pair(-1,false)+txt(270,84,'3배',16,red)+txt(191,211,'1배',16,blue);
  else svg+=pair(b,i===1);
  svg+=circle(X(0),Y(0),4,ink)+txt(78,21,'변환 전',15,blue)+txt(259,21,'변환 뒤',15,red)
   +txt(170,264,i===2?'두 방향 모두 그대로':coord(1,b)+'   →   '+coord(2+b,1+2*b),16);
  return {svg,alt:i===2?'(1, 1)은 세 배로 늘어나고 (1, −1)은 그대로다.':coord(1,b)+'을 옮긴 결과는 '+coord(2+b,1+2*b)+'이다.',
   control:i===1?{label:'처음 세로 좌표',min:-15,max:15,value:k,text:n(b),track:[X(1),Y(-1.5),X(1),Y(1.5)]}:null};
 },279);
})();
