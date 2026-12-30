// 14. 앞서 놓은 타일은 그대로 두고 한 겹씩 더한다.
(()=>{
  const {register,many,rect,txt,line}=ngVisual;
  const ink='#19384a',muted='#516578',green='#086458',rust='#9b3e13',gold='#f2b24a';
  const colors=[green,'#cf712e','#3479ad','#8061b3'];
  const rows=[
    ['한 칸에서 출발','두 줄에 두 칸씩 채우려면 타일이 몇 장 더 필요할까?',
      'How many more tiles do we need to make a square two tiles wide?',
      '첫 타일은 그대로 두자. 점선 안에 들어갈 타일만 세면 된다.',
      'Leave the first tile in place. Count only the spaces outlined in dashes.'],
    ['세 칸 더','세 칸을 어디에 붙였을까?',
      'Where did the three new tiles go?',
      '오른쪽에 한 칸, 아래에 한 칸, 둘이 만나는 모서리에 한 칸이다. 다음에도 같은 모양으로 붙여 보자.',
      'One on the right, one below and one in the corner where they meet. Try adding another layer the same way.'],
    ['다섯 칸 더','파란 타일 다섯 장을 세 묶음으로 나눠 보자.',
      'Can you split the five blue tiles into three groups?',
      '오른쪽 두 장과 아래 두 장, 모서리 한 장이다.',
      'Two on the right, two below and one in the corner.'],
    ['일곱 칸 더','네 번째 정사각형에서도 같은 셈이 통할까?',
      'Does this way of counting work for the fourth square?',
      '세 장씩 두 줄에 모서리 한 장을 보탰다. 새로 붙인 타일은 일곱 장이다.',
      'Two strips of three tiles and one corner tile make seven new tiles.'],
    ['한 칸을 비우면','오른쪽과 아래에 네 장씩 붙였다. 정사각형이 완성됐을까?',
      'We added four tiles on the right and four below. Is the square complete?',
      '여덟 장을 붙여도 모서리가 빈다. 그 한 칸까지 채워야 다섯 줄에 다섯 칸씩 들어간다.',
      'Eight tiles leave a gap in the corner. Fill it to get five rows of five.'],
    ['어느 크기에서나','한 변이 k칸이라면 새 타일은 몇 장 필요할까?',
      'How many new tiles do we need if each side is k tiles long?',
      '두 줄에 k장씩, 모서리에 한 장이다. 합하면 2k+1장이다.',
      'Each strip takes k tiles. The corner takes one more, for a total of 2k + 1.']
  ];
  const tile=(x,y,color,group)=>rect(12+x*34,12+y*34,31,31,color,4,
    color==='none'?muted:'none',1.5,'data-tile="'+group+'"'+(color==='none'?' stroke-dasharray="4 3"':''));
  const sums=['1 = 1²','1 + 3 = 2²','1 + 3 + 5 = 3²','1 + 3 + 5 + 7 = 4²'];
  function draw(i){
    if(i===5){
      return rect(12,12,133,133,green,5)+txt(78,88,'k²',29,'white',700)+
        rect(148,12,31,133,gold,4)+txt(163.5,85,'k',20,ink,700)+
        rect(12,148,133,31,gold,4)+txt(78,170,'k',20,ink,700)+
        rect(148,148,31,31,rust,4)+txt(163.5,170,'1',19,'white',700)+
        txt(259,44,'두 줄과 모서리',15,muted)+txt(259,76,'k + k + 1',21,ink)+
        txt(259,108,'= 2k + 1',21,rust)+
        line(202,123,316,123,'#cad1d5',1.5)+txt(259,154,'한 변은 k + 1',16,green)+
        txt(170,213,'k² + (2k + 1) = (k + 1)²',21,ink,700);
    }
    const n=Math.min(4,i+1);
    let svg=many(n,y=>many(n,x=>{
      const layer=Math.max(x,y);
      return tile(x,y,colors[layer],layer+1);
    }));
    if(i===4){
      svg+=many(4,j=>tile(j,4,gold,'strip')+tile(4,j,gold,'strip'))+tile(4,4,'none','gap');
      return svg+txt(259,41,'오른쪽 4칸',17,ink)+txt(259,74,'아래 4칸',17,ink)+
        line(201,90,317,90,'#cad1d5',1.5)+txt(259,122,'16 + 8 = 24',18,ink)+
        txt(259,158,'5 × 5 = 25',18,green)+txt(170,213,'25 − 24 = 1',22,rust);
    }
    svg+=many(n+1,j=>tile(j,n,'none','outline'))+many(n,j=>tile(n,j,'none','outline'));
    return svg+many(n,j=>txt(260,40+34*j,sums[j],17,i===j?ink:muted,i===j?750:500))+
      txt(170,213,n+' × '+n+' = '+n*n,22,green,700);
  }
  const alt=[
    '타일 한 장 오른쪽과 아래를 점선으로 둘렀다. 점선 안은 세 칸이다.',
    '한 장에 주황색 세 장을 더하니 두 칸씩 두 줄이다. 점선 안은 다섯 칸이다.',
    '네 장에 파란색 다섯 장을 더하니 세 칸씩 세 줄이다. 점선 안은 일곱 칸이다.',
    '아홉 장에 보라색 일곱 장을 더하니 네 칸씩 네 줄이다. 점선 안은 아홉 칸이다.',
    '열여섯 장에 노란색 여덟 장을 더해도 오른쪽 아래 한 칸이 빈다.',
    '한 변이 k칸인 정사각형에 길이가 k인 두 줄과 한 칸을 더하면 한 변이 k 더하기 1칸인 정사각형이 된다.'
  ];
  register('f-induct/홀수를 더하면 어떤 모양이 될까?',{
    title:'한 겹씩 커지는 정사각형',anchor:'odd-squares',height:232,
    steps:rows.map(r=>r[0]),prompts:rows.map(r=>r[2]),notes:rows.map(r=>r[4]),
    frame(i){return {ask:rows[i][1],note:rows[i][3],svg:draw(i),alt:alt[i]}}
  });
})();
