// 19~22번. 같은 좌표에서 비교할 범위, 같은 시간에 두 번 잰 값, 단위가 있는 넓이를 본다.
(()=>{
  const {story,circle,line,rect,path,txt,arrow,many}=ngVisual;
  const ink='#20364b',blue='#20568a',teal='#08675d',red='#a13d1b',gold='#ffcd80',pale='#cfe5ff',mint='#d9eee7',dash='stroke-dasharray="4 4"';
  story('f-curve','산길을 어디까지 걸을까?',[
    ['첫 봉우리','조금 전까지 오르던 길이 내리막으로 바뀌었다. 어디가 가장 높았을까?','A rising path begins to descend. Where was the highest point so far?','한동안은 앞뒤 어디로 가도 낮아진다. 이런 봉우리에서 높이는 극댓값을 갖는다.'],
    ['길을 연장','같은 높이로 돌아왔다. 가장 높은 곳이 둘일 수도 있을까?','We reach the same height again. Can two points share the greatest height?','점선 위의 두 점을 보자. 오른쪽 끝은 여전히 오르막이지만 더 걸을 수 없다면 여기도 가장 높은 곳이다.'],
    ['끝점 이동','앞의 봉우리보다 높은 곳이 생기는 순간을 찾아보자.','Move the endpoint. When does it first rise above the peak?','봉우리 근처의 오르내림은 그대로다. 길 끝을 바꾸면 전체에서 가장 높은 곳은 달라질 수 있다.']
  ],(i,k=25)=>{
    const b=i===2?k/10:i?2:1,X=x=>41+58*(x+2),f=x=>x*x*x-3*x,Y=x=>153-15*f(x);
    const svg=path(many(151,j=>{const x=-2+j*(b+2)/150;return (j?'L':'M')+X(x)+' '+Y(x)}),'none',teal,4)
      +line(20,Y(-1),315,Y(-1),blue,1.5,dash)+txt(97,100,'봉우리',16,blue)
      +circle(X(-1),Y(-1),5,blue)+circle(X(b),Y(b),6,red)+circle(X(-2),Y(-2),4,ink)
      +txt(41,207,'시작',14)+txt(X(b)+(Y(b)<74?14:0),Y(b)<74?Y(b)+30:Y(b)-18,'끝',16,red)
      +txt(170,232,b>2?'길 끝이 더 높다':b===2?'봉우리와 길 끝의 높이가 같다':'아직은 봉우리가 더 높다',16);
    return {svg,alt:'봉우리의 높이는 2, 길 끝의 높이는 '+Number(f(b).toFixed(3))+'이다.',
      control:i===2?{label:'길 끝의 가로 좌표',min:10,max:25,value:k,text:b.toFixed(1)}:null};
  });
  story('e-sky','하늘에서 읽는 세 가지 주기',[
    ['몇 시간','북쪽을 오래 촬영하면 별빛은 어떤 자취를 남길까?','What trails do stars leave in a long exposure facing north?','지구가 자전해 북쪽 하늘의 별들이 천구의 북극을 중심으로 도는 것처럼 보인다.'],
    ['한 해','서울에서 한낮에 해가 더 높이 뜨는 계절은?','In which season is the midday Sun higher in Seoul?','지구의 자전축이 공전 궤도면에 수직인 방향에서 기울어 있다. 공전하면서 서울에서 본 남중 고도는 여름에 높고 겨울에 낮아진다.'],
    ['한 달','빛나는 부분이 차고 기우는 동안 달은 어디를 돌까?','What does the Moon orbit as its sunlit face appears to grow and shrink?','달이 지구를 공전하면서 햇빛을 받는 반구 중 지구에서 보이는 몫이 바뀐다. 달 모양의 변화는 대개 지구 그림자와 관계없다.']
  ],(i,k=4)=>{
    let svg='';
    if(!i){
      const a=k*Math.PI/12;
      svg=rect(15,12,310,185,'#15344e',12)+circle(170,107,3,gold)+txt(170,130,'천구의 북극',14,'white');
      for(const [r,p] of [[48,.6],[73,1.5],[60,3.2],[81,4.7],[54,5.5],[81,2.6]]){
        const x=t=>170+r*Math.cos(t),y=t=>107-r*Math.sin(t);
        svg+=path('M'+x(p)+' '+y(p)+'A'+r+' '+r+' 0 0 0 '+x(p+a)+' '+y(p+a),'none',pale,2)+circle(x(p+a),y(p+a),3,gold);
      }
      svg+=txt(170,225,'북쪽 하늘 · 약 '+k+'시간 노출',16);
    }else if(i===1){
      svg=line(25,183,315,183,teal,2)+line(63,183,102,37,red)+line(63,183,252,79,blue)
        +circle(102,37,14,gold)+circle(252,79,14,gold)+txt(153,43,'여름',16,red)+txt(293,86,'겨울',16,blue)
        +circle(63,183,5,ink)+txt(64,211,'서울',16)+txt(267,211,'남쪽 지평선',15);
    }else svg=txt(170,34,'지구에서 본 달',16)+many(4,j=>{
      const x=47+82*j;
      return circle(x,109,31,j===2?gold:ink)+(j%2?path('M'+x+' 78a31 31 0 0 '+(j===1?1:0)+' 0 62Z',gold):'')+txt(x,173,['삭','상현','보름','하현'][j],16);
    })+txt(170,220,'다시 삭이 되기까지 약 29.5일',16);
    return {svg,alt:['북쪽 하늘에 약 '+k+'시간 동안 원호 모양의 자취가 남았다.','서울에서 여름의 남중 고도가 겨울보다 높다.','삭, 상현, 보름, 하현 순으로 달라진다.'][i],control:i?null:{label:'촬영 시간',min:1,max:8,value:k,text:k+'시간'}};
  });
  story('f-optim','상자의 바닥과 높이',[
    ['네 귀퉁이','네 귀퉁이에서 한 변이 2 cm인 정사각형을 자르면 바닥 한 변은?','Cut a 2 cm square from each corner. How long is each side of the base?','네모난 판지는 한 변이 18 cm다. 양쪽에서 각각 2 cm씩 줄어 바닥 한 변은 14 cm다.'],
    ['더 크게','바닥이 좁아지면 상자의 부피는 꼭 줄어들까?','Does a smaller base always mean a smaller box volume?','한 변을 3 cm씩 잘라 내면 바닥은 작아지지만 높이는 커진다. 부피는 392 cm³에서 432 cm³로 늘어난다.'],
    ['직접 자르기','부피가 가장 큰 상자를 찾아보자.','Find the cut that gives the largest volume.','잘라 낸 길이가 x이면 부피는 x(18 − 2x)²이다. 손잡이 사이의 값까지 확인하는 방법은 본문에서 찾자.']
  ],(i,k=4)=>{
    const x=i===2?k:i?3:2,d=x*9,b=18-2*x;
    const svg=rect(18,37,162,162,pale,0,blue)+many(4,p=>rect(18+(162-d)*(p%2),37+(162-d)*Math.floor(p/2),d,d,gold,0,red))
      +rect(18+d,37+d,9*b,9*b,mint,0,teal,2,dash)+txt(99,26,'18 cm',15)
      +txt(99,225,'점선 안쪽이 바닥',14,teal)+txt(258,53,'높이 '+x+' cm',16,red)
      +txt(258,97,'바닥 한 변',15,teal)+txt(258,119,b+' cm',18,teal)+txt(258,166,'부피',15)+txt(258,193,x*b*b+' cm³',22);
    return {svg,alt:'네 모서리에서 '+x+' cm씩 자르면 바닥 한 변은 '+b+' cm, 부피는 '+x*b*b+'세제곱센티미터다.',
      control:i===2?{label:'잘라 내는 한 변',min:1,max:8,value:k,text:k+' cm'}:null};
  });
  story('f-rate','새어 나온 기름의 양',[
    ['두 번 측정','처음과 끝의 두 측정값으로 샌 양을 알아낼 수 있을까?','Can two readings tell us how much oil has leaked?','가로축은 시간, 세로축은 시간당 새는 양이다. 사이에 무슨 일이 있었는지는 아직 모른다.'],
    ['두 가지 길','두 곡선은 양 끝에서 만난다. 어느 쪽에서 더 많이 샐까?','The curves share both endpoints. Which represents a larger leak over the hour?','주황색 곡선은 두 시각 사이 내내 파란 직선보다 위에 있다. 같은 시간 동안 기름이 더 많이 샌다.'],
    ['짧게 나누기','좁은 직사각형의 넓이를 모두 더하면 무엇에 가까워질까?','What does the sum of the areas of the narrow rectangles approach?','각 구간의 중간에 잰 유출률에 구간의 길이를 곱했다. 구간을 잘게 나눌수록 한 시간 동안 샌 양인 2/3 L에 가까워진다.']
  ],(i,k=6)=>{
    let total=0;
    let svg=line(52,41,52,174)+line(52,174,304,174)+txt(52,26,'L/h',15)+txt(33,59,'1',15)+txt(43,196,'0',15)+txt(292,197,'1시간',14);
    if(i===2)svg+=many(k,j=>{
      const r=1-((j+.5)/k)**2;total+=r/k;
      return rect(52+j*240/k,174-120*r,240/k,120*r,mint,0,teal,1);
    });
    if(i===1)svg+=line(52,54,292,174,blue,3);
    if(i)svg+=path('M52 54Q172 54 292 174','none',red,3)+txt(237,67,'1 − t²',17,red);
    svg+=circle(52,54,5,ink)+circle(292,174,5,ink)+txt(170,228,i===2?'넓이의 합 ≈ '+total.toFixed(5)+' L':i?'처음과 끝은 같아도 넓이가 다르다':'중간에는 얼마나 샜을까?',16);
    return {svg,alt:i===2?k+'구간에서 어림한 양은 '+total.toFixed(5)+' L다.':i?'직선과 주황색 곡선이 처음과 끝에서 만난다.':'처음에는 시간당 1 L, 한 시간 뒤에는 0이다.',
      control:i===2?{label:'구간 수',min:1,max:24,value:k,text:k+'개'}:null};
  });
})();
