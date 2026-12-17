// 72·75·78번. 반복 횟수가 바뀌어도 같은 눈금 위에서 비교한다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#1c374b',blue='#20568a',teal='#096b60',red='#a13d1b';
  story('f-series','매번 남은 길이의 절반씩',[
    ['첫 칠','길이 1 m인 종이띠의 절반을 칠하면 얼마가 남을까?','How much of a 1 m strip is left after you shade half of it?','처음에는 칠한 길이와 남은 길이가 같다. 아래쪽 눈금은 처음부터 끝까지 1 m로 고정해 두자.'],
    ['세 번','세 번 칠한 뒤, 다음에 칠할 길이와 지금까지 칠한 길이는?','After three steps, how much will you shade next? How much have you shaded so far?','빈 곳은 1/8 m다. 다음에는 그 절반인 1/16 m만 칠한다. 이미 칠한 세 조각은 합해서 7/8 m다.'],
    ['한 번 더','빈 곳이 보이지 않을 만큼 좁아지면 길이도 0일까?','If the gap gets too small to see, is its length zero?','한 번 더 칠할 때마다 남은 길이는 반으로 준다. 유한한 횟수로는 0이 되지 않지만, 원하는 만큼 작게 만들 수 있다.']
  ],(i,k=6)=>{
    const n=i===2?k:i?3:1,d=2**n,end=20+300*(1-1/d);
    let svg=txt(170,27,n+'번 칠한 종이띠',17)+rect(20,51,300,45,'white',0,ink,1.6);
    svg+=many(n,j=>rect(20+300*(1-2**(-j)),51,300/2**(j+1),45,j%2?blue:teal));
    if(i===1)svg+=rect(end,51,300/16,45,'#ffcc83')+txt(262,133,'다음 차례',14,red)+line(285,118,291,98,red);
    svg+=txt(20,119,'0',14)+txt(315,119,'1 m',14)
      +txt(94,165,'칠한 길이',16,teal)+txt(248,165,i===1?'다음 차례':'남은 길이',16,red)
      +txt(94,192,(d-1)+'/'+d+' m',20,teal)+txt(248,192,'1/'+(i===1?2*d:d)+' m',20,red)
      +txt(170,228,i===1?'1/2 + 1/4 + 1/8 = 7/8':'칠한 길이 + 남은 길이 = 1 m',16);
    return {svg,alt:n+'번 칠해 '+(d-1)+'/'+d+' m가 채워지고 1/'+d+' m가 남았다.'+(i===1?' 주황색은 다음에 칠할 부분이다.':''),
      control:i===2?{label:'칠한 횟수',min:1,max:12,value:k,text:k+'번'}:null};
  });
  story('f-complex','곱셈 한 번에 직각만큼',[
    ['출발','오른쪽 화살표의 길이와 방향을 어떻게 나타낼까?','How can we describe the length and direction of this arrow?','가로축에서 동쪽으로 한 칸을 1로 정한다. 서쪽으로 한 칸은 −1이다.'],
    ['두 번','같은 방향으로 직각만큼 두 번 돌리면 어디를 가리킬까?','Where will the arrow point after two quarter turns in the same direction?','첫 회전은 북쪽, 다음 회전은 서쪽이다. 1에 같은 수를 두 번 곱해 −1이 된다면 그 수의 제곱은 −1이다.'],
    ['직접 돌리기','한 번 돌 때마다 i를 곱하자. 언제 처음으로 돌아올까?','Multiply by i at each quarter turn. When do you first get back to 1?','i를 한 번 곱하면 길이는 그대로이고 반시계 방향으로 90° 돈다. 네 번 곱하면 제자리다.']
  ],(i,k=1)=>{
    const n=i===2?k:i?2:0,vals=['1','i','−1','−i'];
    const point=(j,r)=>[170+r*Math.cos(j*Math.PI/2),110-r*Math.sin(j*Math.PI/2)];
    let svg=circle(170,110,69,'#eef5f2','#8ebcb5',1.5,'stroke-dasharray="3 4"')
      +line(76,110,264,110,ink,1)+line(170,30,170,190,ink,1);
    for(let j=0;j<4;j++){
      const [x,y]=point(j,j%2?92:112);
      svg+=txt(x,y+5,i===2?vals[j]:['동 1','북','서 −1','남'][j],17,j===n%4?teal:ink);
    }
    if(i===1)svg+=arrow(170,110,239,110,blue,2)+arrow(170,110,170,41,blue,2);
    svg+=many(Math.min(4,n),j=>{
      const [x,y]=point(j,46),[X,Y]=point(j+1,46);
      return path('M'+x+' '+y+' A46 46 0 0 0 '+X+' '+Y,'none',red,2)
        +path('M170 64l7 -4v8Z',red,'none',1,'transform="rotate('+(-90*j)+' 170 110)"');
    });
    svg+=arrow(170,110,...point(n,69),teal,4)+circle(170,110,4,ink)
      +txt(170,234,i===2?(n===0?'출발점  1':'i를 '+n+'번 곱한 값  '+vals[n%4]):i?'동 → 북 → 서':'동쪽으로 한 칸',17,teal);
    return {svg,alt:'동쪽에서 왼쪽으로 직각만큼 '+n+'번 돌면 '+['동','북','서','남'][n%4]+'쪽이다.',
      control:i===2?{label:'직각 회전',min:0,max:8,value:k,text:k+'번'}:null};
  });
  story('f-taylor','직선과 곡선 사이의 틈',[
    ['직선','0 근처에서 사인 곡선에 어떤 직선을 포갤 수 있을까?','Which straight line fits the sine curve near zero?','각은 라디안으로 잰다. 원점에서 사인 곡선과 직선 y = x는 같은 점을 지나고 기울기도 1로 같다.'],
    ['세제곱 빼기','직선에서 x³/6을 빼면 사인 곡선에 더 가까워질까?','Does subtracting x³/6 bring the line closer to the sine curve?','x = 0.5에서 세제곱 항을 빼면 0.479167 정도다. 사인값을 소수 여섯째 자리까지 반올림하면 0.479426이다.'],
    ['오차 한계','사인값을 미리 계산하지 않아도 오차의 한계를 정할 수 있을까?','Can we bound the error without computing the sine first?','이 범위에서는 세제곱까지 쓴 식의 오차가 다음 항의 크기 x⁵/120을 넘지 않는다. 0.5에서는 약 0.00026042다. 왜 그런지는 본문에서 따져 보자.']
  ],(i,k=5)=>{
    const t=i===2?k/10:.5,cubic=x=>x-x**3/6,X=x=>30+145*x,Y=y=>180-98*y;
    const plot=(fn,c,w)=>path(many(91,j=>(j?'L':'M')+X(j/50)+' '+Y(fn(j/50))),'none',c,w);
    let svg=line(21,180,314,180,ink,1.5)+line(30,16,30,185,ink,1.5)
      +txt(18,199,'0',14)+txt(319,198,'x',15)+txt(14,87,'1',14)+line(27,82,33,82,ink)
      +plot(x=>x,blue,2.3)+plot(Math.sin,teal,4)
      +txt(102,26,'y = x',15,blue)+txt(101,51,'sin x',15,teal);
    if(i)svg+=plot(cubic,red,2)+txt(257,144,'x − x³/6',16,red);
    const h=i?cubic(t):t;
    svg+=line(X(t),180,X(t),Y(h),ink,1.2,'stroke-dasharray="4 4"')+circle(X(t),Y(h),4,i?red:blue)
      +txt(X(t),199,t.toFixed(1),14)+txt(170,230,i===2?'상한  x⁵/120 ≈ '+(t**5/120).toFixed(7):'어림값  '+h.toFixed(6),17,i?red:blue);
    return {svg,alt:'x가 '+t+'일 때 '+(i?'세제곱까지 쓴 식':'직선')+'의 값은 약 '+h.toFixed(6)+'이다.'+(i===2?' 오차는 '+t+'의 다섯제곱을 120으로 나눈 값 이하이다.':''),
      control:i===2?{label:'각의 크기',min:1,max:15,value:k,text:t.toFixed(1)+' 라디안'}:null};
  });
})();
