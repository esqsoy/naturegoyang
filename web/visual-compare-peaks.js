// 진폭과 평균 일률은 단위가 다르므로 각자 최댓값으로 나눈다.
(()=>{
  const {story,circle,line,path,txt,many}=ngVisual;
  const red='#a13d1b',blue='#20568a',gray='#708193',dash='stroke-dasharray="4 4"';
  story('p-osc/감쇠의 크기와 공명 곡선','무엇이 가장 클까?',[
    ['가장 멀리','미는 진동수를 바꿀 때 추가 가장 멀리 가는 곳은?','At which driving frequency is the displacement amplitude greatest?','가로축은 미는 진동수를 고유 진동수로 나눈 값이다. 감쇠가 있는 이 예에서 파란 봉우리는 1보다 왼쪽에 있다.'],
    ['가장 빠르게 전달','같은 시간에 가장 많은 에너지를 주는 곳도 같을까?','Does the largest average power occur at the same frequency?','평균 일률은 주기마다 전달한 에너지를 그 주기로 나눈 값이다. 주황색 봉우리는 1에 있다. 높이는 두 양을 각각의 최댓값으로 나눠 그렸다.'],
    ['감쇠 바꾸기','감쇠가 약해지면 두 봉우리의 위치가 어떻게 될까?','What happens to the peak locations as damping decreases?','감쇠가 약할수록 두 봉우리의 위치가 가까워진다. 이 그림에서는 가로 위치를 비교하자. 세로 눈금은 각 곡선의 최댓값을 1로 맞췄다.']
  ],(i,k=10)=>{
    const d=i===2?k/10:1,p=Math.sqrt(1-d*d/2);
    const X=r=>32+138*r, Y=y=>172-111*y;
    const curve=power=>path(many(401,j=>{
      const r=j/200,D=(1-r*r)**2+(d*r)**2;
      const y=power?(d*r)**2/D:d*Math.sqrt((1-d*d/4)/D);
      return (j?'L':'M')+X(r)+' '+Y(y);
    }),'none',power?red:blue,2.5);
    let svg=txt(93,26,'변위 진폭',15,blue)+line(24,21,49,21,blue,3)+line(32,45,32,172,gray)+line(32,172,310,172,gray)
      +line(X(1),50,X(1),172,gray,1,dash)+txt(18,66,'1',14)+line(X(p),61,X(p),172,blue,1,dash)
      +many(3,j=>txt(X(j),193,j,14))+curve(false)+circle(X(p),61,4,blue);
    if(i)svg+=curve(true)+circle(X(1),61,4,red)+line(192,21,217,21,red,3)+txt(263,26,'평균 일률',15,red);
    svg+=txt(170,224,'진폭이 가장 큰 곳  ≈ '+p.toFixed(3),16,blue);
    return {svg,alt:'가로축은 진동수의 비, 변위 진폭의 봉우리는 약 '+p.toFixed(3)+(i?', 평균 일률의 봉우리는 1이다.':'이다.'),
      control:i===2?{label:'감쇠의 세기 b/(mω₀)',min:2,max:13,value:k,text:d.toFixed(1)}:null};
  });
})();
