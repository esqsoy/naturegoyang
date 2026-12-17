// 52·55·58·59번. 화면 오른쪽이 +x, 위가 +y다. 세로 좌표는 그릴 때 뒤집는다.
(()=>{
  const {line,txt,path,circle,rect,register}=ngVisual;
  const ink='#20364b',teal='#087061',sky='#236192',ice='#c2ddf0',gray='#596c7b',gold='#ffb949',
    orange='#b04a1d',dash='stroke-dasharray="4 4"',paper='#fbfaf5';
  const tau=2*Math.PI;
  function arrow(x,y,X,Y,c,w=2.7){
    const a=Math.atan2(Y-y,X-x)*360/tau;
    return line(x,y,X,Y,c,w)+path('M'+X+' '+Y+'l-9 -4.3v8.6Z',c,'none',1,'transform="rotate('+a+' '+X+' '+Y+')"');
  }
  const point=(x,y,c)=>circle(x,y,5,c,paper,1.7);
  const round=x=>Number(x.toFixed(2));
  function ring(x,y,r,f,n){
    return Array.from({length:n},(_,j)=>{
      const a=j*tau/n;return f(x+r*Math.cos(a),y-r*Math.sin(a),j);
    }).join('');
  }
  register('f-polar',{
    title:'불빛 한 점의 여행',height:254,steps:['한 바퀴','10초 뒤','시각 바꾸기'],
    prompts:['What can the circular path alone tell us about the light?',
      'The wheel makes one revolution per minute at a constant rate. How far around the circle is the light after 10 seconds?',
      'As the light moves, which coordinate becomes negative first, the horizontal or the vertical one?'],
    frame(i,k=15){
      const cx=109,cy=120,r=79,t=[0,10,k][i],a=t*tau/60,x=cx+r*Math.cos(a),y=cy-r*Math.sin(a);
      const u=round(10*Math.cos(a)),v=round(10*Math.sin(a));
      let svg=line(20,220,197,220,'#abc4bd',3)
        +path('M61 219L109 120L157 219','none','#607586',6)
        +circle(cx,cy,r,'#e7f3f2',teal,3)+circle(cx,cy,r-9,'none','#87bfb8',1.6)
        +ring(cx,cy,r,(X,Y)=>line(cx,cy,X,Y,'#98b8bc',1.3),12)
        +ring(cx,cy,r,(X,Y)=>rect(X-6,Y-3,12,10,'#fff',3,sky,1.4)+line(X-5,Y+3,X+5,Y+3,sky,2),12)
        +line(16,cy,200,cy,gray,1.3)+line(cx,26,cx,212,gray,1.3)
        +txt(208,125,'x')+txt(109,20,'y');
      if(i){
        svg+=line(x,cy,x,y,sky,2.6,dash)+line(cx,cy,x,cy,teal,3)
          +line(cx,cy,x,y,orange,2.6);
        if(t>0&&t<60)svg+=path('M188 120A79 79 0 '+(t>30?1:0)+' 0 '+x+' '+y,'none',orange,3);
      }else svg+=line(cx,cy,x,y,orange,2.6);
      svg+=point(cx,cy,ink)+circle(x,y,9,gold,orange,2.4)+circle(x,y,3,'white')
        +txt(274,57,t+'초',20,ink)+txt(274,92,'반지름 10 m',15,orange);
      if(i){
        svg+=txt(274,123,'각도 '+(6*t)+'°',16,ink)
          +txt(273,158,'x ≈ '+u,17,teal)+txt(273,184,'y ≈ '+v,17,sky);
      }else svg+=txt(274,137,'맨 오른쪽',16,teal)+txt(274,161,'출발',16,teal);
      svg+=txt(170,244,['중심에서 등까지 10 m','10초는 한 바퀴의 1/6','중심을 기준으로 한 좌표 (m)'][i],16,ink);
      return {svg,control:i===2?{label:'출발한 뒤',min:0,max:60,value:t,text:t+'초'}:null,
        ask:['불빛이 지나간 자리에 원만 남았다. 이 원에서 무엇을 알 수 있을까?',
          '일정한 빠르기로 1분에 한 바퀴를 돈다. 10초 뒤에는 원을 얼마나 돌았을까?',
          '오른쪽 끝에서 출발하면 두 좌표 가운데 어느 것이 먼저 음수가 될까?'][i],
        note:['원만 보면 반지름은 알아도 출발 시각이나 회전 방향은 알 수 없다. 맨 오른쪽에서 반시계 방향으로 출발한다고 정하자.',
          '한 바퀴 360°의 6분의 1은 60°다. 중심에서 오른쪽으로 5 m, 위로 약 8.66 m인 곳에 불빛이 있다.',
          '15초가 지나면 왼쪽으로 넘어가 가로 좌표가 음수가 된다. 30초가 지나면 아래쪽으로 내려가 세로 좌표도 음수가 된다.'][i],
        alt:'관람차 중심을 원점으로 잡았다. '+t+'초일 때 가로 좌표는 '+u+' m, 세로 좌표는 '+v+' m이다.'};
    }
  });
  register('f-conic',{
    title:'실 한 가닥으로 그리는 타원',height:268,steps:['핀 두 개','한쪽 끝','연필 옮기기'],
    prompts:['The pins are 6 cm apart. When the pencil is directly above the midpoint, how long is each part of the string?',
      'Move the pencil all the way to the right. How long is the shorter part now?',
      'How does the distance to the right pin change as the pencil traces the ellipse?'],
    frame(i,k=180){
      const a=[90,0,k][i]*tau/360,X=170+110*Math.cos(a),Y=115-88*Math.sin(a);
      const left=5+3*Math.cos(a),right=10-left;
      let svg='<ellipse cx="170" cy="115" rx="110" ry="88" fill="#e3f2ed" stroke="#5b897e" stroke-width="1.8" '+dash+'/>'
        +line(60,115,280,115,'#afc3be',1.2)+line(170,27,170,203,'#afc3be',1.2)
        +line(104,115,X,Y,teal,4)+line(236,115,X,Y,orange,3,dash)
        +point(104,115,teal)+circle(236,115,7,gold,orange,1.7)
        +line(X,Y,X+15,Y-21,ink,5)+point(X,Y,ink);
      const ly=Y>115?99:143;
      svg+=txt(99,ly,'왼쪽 핀',14,teal)+txt(241,ly,'오른쪽 핀',14,orange);
      const div=27+28.6*left;
      svg+=rect(27,216,div-27,10,teal)+rect(div,216,313-div,10,orange)
        +line(div,213,div,229,paper,2)+txt(78,253,round(left)+' cm',17,teal)
        +txt(130,253,'+',17)+txt(183,253,round(right)+' cm',17,orange)+txt(269,253,'= 10 cm',17);
      return {svg,control:i===2?{label:'연필의 위치',min:0,max:360,step:5,value:k,text:'오른쪽 핀까지 '+round(right)+' cm'}:null,
        ask:['두 핀 사이는 6 cm다. 연필이 두 핀의 한가운데서 똑바로 위에 있다면 실은 몇 cm씩 나뉠까?',
         '연필 끝을 맨 오른쪽으로 옮기면 짧은 쪽 실은 몇 cm가 될까?',
         '타원을 따라 연필 끝을 옮겨 보자. 오른쪽 핀까지의 거리는 어떻게 변할까?'][i],
        note:['실의 양 끝을 두 핀에 묶었다. 연필 끝에서 두 핀까지 거리가 같으므로 10 cm가 반으로 나뉜다.',
          '두 가닥이 겹친다. 왼쪽 핀에서 오는 실이 6 cm 더 길다. 합이 10 cm이고 차가 6 cm이므로 각각 8 cm와 2 cm다.',
          '오른쪽 핀까지의 거리는 2 cm에서 8 cm까지 달라진다. 한쪽이 짧아진 만큼 다른 쪽이 길어져 두 길이의 합은 늘 같다.'][i],
        alt:'연필 끝과 왼쪽 핀 사이 '+round(left)+' cm, 오른쪽 핀까지 '+round(right)+' cm다. 아래 막대 전체는 10 cm다.'};
    }
  });
  register('f-vfunc',{
    title:'속력계는 그대로인데',height:238,steps:['한순간','방향 변화','굽이 크기'],
    prompts:['The speedometer reads 5 m/s. Which way is the bicycle moving right now?',
      'What changes as the bicycle follows the bend at constant speed?',
      'At the same speed, which bend requires greater acceleration?'],
    frame(i,k=10){
      const r=i===2?k:25,R=r*3,cx=109,cy=105,a=i===1?Math.PI/3:0,X=cx+R*Math.cos(a),Y=cy-R*Math.sin(a);
      const vel=(x,y,t,col)=>arrow(x,y,x-46*Math.sin(t),y-46*Math.cos(t),col,3);
      let svg=circle(cx,cy,R,'none','#d6e1e4',16)+circle(cx,cy,R,'none','white',1.4,dash)
       +line(cx,cy,X,Y,gray,1.5,dash)+point(cx,cy,gray);
      if(i===1)svg+=vel(cx+R,cy,0,'#679e94')+point(cx+R,cy,gray);
      if(i===2)svg+=arrow(X,Y,X-25/r*11,Y,orange,3.2);
      svg+=vel(X,Y,a,teal)+point(X,Y,ink)+txt(266,62,'속력',15,teal)+txt(266,85,'5 m/s',18,teal)
        +txt(266,125,'반지름',15,gray)+txt(266,149,r+' m',18,gray);
      if(i===2)svg+=txt(170,216,'중심 쪽 가속도  '+round(25/r)+' m/s²',18,orange);
      else svg+=txt(170,216,i?'같은 길이, 다른 방향':'속도는 원의 접선 방향',17,teal);
      return {svg,control:i===2?{label:'굽이의 반지름',min:10,max:25,step:1,value:r,text:r+' m'}:null,
        ask:['속력계가 초속 5 m를 가리킨다. 자전거는 지금 어느 쪽으로 달릴까?',
          '같은 속력으로 굽이를 돌았다. 두 속도 화살표에서 달라진 것은 무엇일까?',
          '속력이 같을 때 어느 굽이에서 가속도가 더 클까?'][i],
        note:['위를 향한 화살표가 바로 이 순간의 속도다. 화살표의 길이로 속력도 나타냈다.',
          '오른쪽 끝을 지날 때는 위로, 조금 뒤에는 왼쪽 위로 달린다. 속도의 방향이 바뀌었으니 가속도가 있다.',
          '주황색 화살표는 속도의 방향을 바꾸는 가속도다. 반지름이 25 m에서 10 m로 줄면 크기는 1 m/s²에서 2.5 m/s²로 커진다.'][i],
        alt:'반지름 '+r+' m의 원 위에서 속도는 원에 접한다.'+(i===2?' 가속도 크기는 '+round(25/r)+' m/s²이다.':'')};
    }
  });
  register('p-gravity',{
    title:'줄을 놓는 순간',height:232,steps:['원운동','줄이 끊기면','달의 궤도'],
    prompts:['What keeps the puck turning as it moves across the ice?',
      'Which path does the puck take once the string breaks?',
      'If Earth’s gravity suddenly vanished, which path would the Moon take?'],
    frame(i,k=6){
      const body=i===2?'달':'퍽',x=190,y=134;
      let svg=circle(126,y,64,'#edf4f5','#699694',2,dash)+circle(126,y,i===2?20:4,sky);
      if(!i)svg+=line(126,y,x,y,ink,2)+arrow(x,y,143,y,orange,3);
      if(i===2)svg+=txt(126,139,'지구',14,'white');
      if(i)svg+=line(x,y,x,32,teal,2,dash)+circle(x,y,6,'none',gray,1.5);
      const v=i===1?k:i===2?5:0,yy=y-12*v;
      svg+=circle(x,yy,8,i===2?gold:ink)+arrow(x,yy-5,x,yy-41,teal,3)
        +txt(225,yy+5,body,16,ink)+txt(225,yy-20,'속도',15,teal);
      svg+=txt(170,222,i?'원을 떠나 접선을 따라간다':'힘은 중심 쪽, 속도는 접선 방향',16,i?teal:ink);
      return {svg,control:i===1?{label:'끊어진 뒤 지난 시간',min:0,max:7,value:k,text:k+'초'}:null,
        ask:['빙판 위의 퍽이 원을 그린다. 무엇이 퍽의 운동 방향을 계속 바꿀까?',
          '줄이 끊어지면 퍽은 어떤 길을 따라 움직일까?',
          '지구의 중력이 갑자기 사라진다면 달은 어디로 갈까?'][i],
        note:['줄이 퍽을 중심 쪽으로 잡아당긴다. 퍽의 속도는 그때그때 원에 접하는 방향이다.',
          '다른 힘을 무시하면 퍽은 줄이 끊어진 순간의 속도를 그대로 유지한다. 같은 시간마다 같은 거리만큼 움직인다.',
          '다른 힘을 모두 무시하는 사고 실험이다. 중력이 사라지면 달도 그 순간의 속도로 직진한다. 그림의 크기와 거리는 실제 비율과 다르다.'][i],
        alt:body+'은 원의 오른쪽 끝에서 위로 움직인다. '+(i?'수직으로 그린 접선 위로 나아간다.':'중심을 향한 힘이 작용한다.')};
    }
  });
})();
