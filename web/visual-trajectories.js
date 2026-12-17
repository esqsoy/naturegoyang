// 23~27번. 위치와 속도 화살표를 따로 읽고, 같은 경로를 다른 질문에서 다시 만난다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#20364b',blue='#20568a',teal='#08675d',red='#a13d1b',gold='#ffcd80',pale='#cfe5ff',mint='#d9eee7',dash='stroke-dasharray="4 4"';
  story('f-vdiff','원 위의 속도 화살표',[
    ['오른쪽 끝','지금 이 점은 어느 쪽으로 움직일까?','Which way is the point moving right now?','원 위에서 반시계 방향으로 돈다. 오른쪽 끝에서는 위를 향한다. 화살표는 그 순간의 속도다.'],
    ['맨 위','같은 속력으로 1/4바퀴 돌면 무엇이 달라질까?','After a quarter turn at the same speed, what has changed?','위치가 달라졌고 속도 화살표도 왼쪽을 향한다. 길이는 그대로다.'],
    ['나란히 놓기','꼬리를 맞춘 두 속도 화살표의 끝을 이으면?','Place the velocity arrows tail to tail. What joins their tips?','처음 속도의 끝에서 나중 속도의 끝까지가 속도의 변화다. 그 화살표를 걸린 시간으로 나누면 평균 가속도가 된다.']
  ],(i,k=60)=>{
    const a=(i===2?k:i?90:0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=119+62*c,y=111-62*s;
    let svg=circle(119,111,62,mint,teal,1.8,dash)+line(119,111,x,y,ink,1.5)+circle(119,111,3,ink);
    if(i)svg+=arrow(181,111,181,62,blue,2)+circle(181,111,4,blue);
    svg+=arrow(x,y,x-49*s,y-49*c,teal,3.5)+circle(x,y,5,teal);
    if(i===2)svg+=arrow(286,135,286,86,blue)+arrow(286,135,286-49*s,135-49*c,teal)+arrow(286,86,286-49*s,135-49*c,red,2.4)+txt(265,160,'속도 변화',15,red);
    else svg+=txt(259,90,i?'왼쪽으로':'위로',16,teal)+txt(259,116,'속력 일정',15);
    return {svg:svg+txt(170,219,i===2?'주황색은 나중 속도 − 처음 속도':'화살표 길이는 속력',16),
      alt:['오른쪽 끝에서 속도가 위쪽이다.','원의 맨 위에서 속도가 왼쪽이다.',k+'도 돈 뒤의 속도와 처음 속도의 끝을 이었다.'][i],
      control:i===2?{label:'돌아간 각',min:15,max:90,step:5,value:k,text:k+'°'}:null};
  });
  story('p-motion','두 사진 사이의 일',[
    ['사진 두 장','4초 동안 오른쪽으로 2 cm 옮겨 갔다. 평균 속도는?','The marble ends up 2 cm to the right after 4 seconds. What is its average velocity?','오른쪽을 양의 방향으로 잡으면 2 cm를 4초로 나눈 0.5 cm/s다.'],
    ['두 가지 운동','출발점과 끝점이 같으면 중간의 움직임도 같을까?','Do the same starting and ending positions imply the same motion in between?','직선은 내내 같은 속도로, 곡선은 처음에 천천히 가다 점점 빨라진 경우다. 두 기록을 모두 설명한다.'],
    ['한 순간','1초에서 두 그래프의 기울기를 비교해 보자.','Compare the slopes of the two graphs at one second.','가로축이 시간, 세로축이 위치다. 위치가 t/2 cm이면 속도는 0.5 cm/s, t²/8 cm이면 t/4 cm/s다. 1초에서는 두 번째 속도가 절반이다.']
  ],(i,k=1)=>{
    const x=50+58*k,y=171-7.5*k*k;
    let svg=txt(63,27,'위치 (cm)',15)+line(50,42,50,171)+line(50,171,300,171)+txt(33,55,'2',15)+txt(38,193,'0',14)+txt(280,193,'4초',15)
      +line(50,51,282,51,ink,1,dash)+line(282,51,282,171,ink,1,dash);
    if(i)svg+=line(50,171,282,51,teal,3)+path('M50 171Q166 171 282 51','none',red,3);
    if(i===2)svg+=line(x,y,x,171,ink,1.3,dash)+circle(x,171-30*k,5,teal)+circle(x,y,5,red)
      +line(x-37,y+15*k*37/58,x+37,y-15*k*37/58,red,2,dash);
    svg+=circle(50,171,5,ink)+circle(282,51,5,ink)+txt(170,226,i===2?'속도  0.5 cm/s  와  '+k/4+' cm/s':i?'같은 두 점을 지나는 서로 다른 길':'사진에는 두 점만 남았다',16);
    return {svg,alt:i===2?k+'초에 두 속도는 0.5와 '+k/4+' cm/s다.':'처음 위치 0, 4초 후 2 cm인 두 점.'+(i?' 두 점을 지나는 직선과 곡선이 있다.':''),
      control:i===2?{label:'시각',min:1,max:3,value:k,text:k+'초'}:null};
  });
  story('p-force','두 퍽과 한 가닥의 줄',[
    ['나란히','같은 속도로 출발한 두 퍽이 계속 나란히 갈까?','Will the two pucks stay side by side if they start with the same velocity?','왼쪽 퍽에는 수평 방향으로 힘이 작용하지 않는다. 오른쪽 퍽은 줄이 중심 쪽으로 당긴다.'],
    ['줄의 힘','둘 다 속력이 같은데 어느 쪽의 속도가 바뀔까?','Both speeds stay the same. Which velocity changes?','오른쪽 퍽은 힘을 받아 방향이 계속 변한다. 초록색은 속도, 주황색은 줄이 당기는 힘이다.'],
    ['끊어진 뒤','줄이 끊어지면 퍽은 어느 방향으로 나아갈까?','Which way does the puck go when the string breaks?','다른 수평 힘을 무시하면 줄이 끊어지는 순간의 속도로 계속 직진한다. 59번에서는 같은 질문을 달의 궤도에 적용해 보자.']
  ],i=>{
    const y=166-(i?58*Math.PI/2:0)-(i===2?26:0),x=i===2?209:i?235:293,h=i?108:166;
    let svg=line(66,166,66,31,blue,1.5,dash)+circle(235,166,58,mint,teal,1.5,dash)+circle(235,166,4,ink)
      +circle(66,y,7,ink)+arrow(66,y,66,y-32,teal);
    if(i===2)svg+=line(235,108,141,108,teal,1.5,dash);
    else svg+=line(x,h,235,166,ink,2)+arrow(x,h,i?235:255,i?146:166,red);
    svg+=arrow(x,h,i?x-32:x,i?h:h-32,teal)+circle(x,h,7,ink)+txt(65,207,'직진',15,blue)+txt(235,61,i===2?'접선 방향':'줄에 매인 퍽',15,teal);
    return {svg,alt:['두 퍽 모두 위로 움직인다.','왼쪽은 위로 직진하고 오른쪽은 원의 위에서 왼쪽으로 향한다.','줄이 끊어져 오른쪽 퍽이 왼쪽으로 직진한다.'][i]};
  });
  story('p-energy','다음 언덕의 높이',[
    ['출발','높이 30 m에서 정지해 있던 차가 내려간다. 무엇이 늘어날까?','A car starts from rest at a height of 30 m. What increases as it descends?','중력에 의한 퍼텐셜 에너지가 줄면서 운동 에너지가 늘어난다.'],
    ['저항 없이','마찰과 공기 저항이 없다면 얼마나 높이 오를 수 있을까?','How high could it climb without friction or air resistance?','추가 동력도 없고 역학적 에너지의 손실도 없다면 잠깐 멈출 때 다시 30 m에 닿는다.'],
    ['열로 바뀌면','처음 에너지의 일부가 열로 바뀌면 어디까지 오를까?','How high can the car climb if some of its initial energy becomes thermal energy?','차를 점으로 본다. 처음 역학적 에너지의 20%가 열로 바뀐다면 높이로 되찾을 수 있는 몫은 80%라서 24 m까지다.']
  ],(i,k=20)=>{
    const h=30*(1-(i===2?k:0)/100),y=175-4*h,x=170+(i?1:-1)*134*Math.sqrt(h/30);
    const svg=path('M36 55Q170 295 304 55','none',teal,4)+line(22,55,317,55,blue,1,dash)+txt(170,39,'출발 높이 30 m',16,blue)
      +circle(36,55,7,blue)+circle(x,y,8,red)+txt(170,214,i?'다시 오른 높이 '+Number(h.toFixed(1))+' m':'처음 속력 0',18,red);
    return {svg,alt:i?'오른쪽에서 '+Number(h.toFixed(1))+' m 높이에 이른다.':'U자형 길 왼쪽에 30 m 높이에서 출발한다.',
      control:i===2?{label:'열로 바뀐 비율',min:0,max:100,step:5,value:k,text:k+'%'}:null};
  });
  story('c-particle','입자 사이의 빈틈',[
    ['막은 주사기','밀어 넣을 때 무엇이 그대로 남을까?','What stays the same when we push in the plungers?','입구를 막았으니 각 주사기 안의 입자 수는 변하지 않는다. 그림은 입자 간격을 비교한 모형이다.'],
    ['확대','물과 공기 중 입자 사이가 더 먼 쪽은?','Which has more space between particles, water or air?','같은 부피에서도 기체의 입자 수가 훨씬 적다. 실제 차이는 이 그림보다 크다.'],
    ['누르기','피스톤이 움직일 때 입자 자체도 작아질까?','Do the particles themselves shrink when the plunger moves?','공기는 입자 사이의 빈틈을 크게 줄일 수 있다. 물은 입자들이 이미 가까이 있어서 부피가 거의 줄지 않는다.']
  ],i=>{
    let svg='';
    for(let j=0;j<2;j++){
      const y=62+j*91,w=i===2?(j?106:202):204;
      svg+=txt(34,y+5,j?'공기':'물',16)+rect(66,y-31,204,62,!i&&!j?pale:'white',4,ink,2)+rect(66+w,y-33,9,66,teal,2)+line(76+w,y,111+w,y,ink,5);
      if(i)svg+=many(j?10:42,p=>circle(66+(p%(j?5:14)+.5)*w/(j?5:14),y+(j?(Math.floor(p/5)-.5)*29:(Math.floor(p/14)-1)*16)+(p%3-1)*1.5,j?5:6.5,j?red:blue));
    }
    return {svg:svg+txt(170,228,i===2?'입자 크기는 그대로':'왼쪽 입구는 막혀 있다',16),alt:['같은 부피의 물과 공기.','공기 입자 사이가 더 넓다.','공기 쪽 피스톤이 훨씬 많이 들어갔다.'][i]};
  });
})();
