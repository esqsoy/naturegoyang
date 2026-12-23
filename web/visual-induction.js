// 같은 칸을 줄 하나로도, 지금까지의 합으로도 읽는다.
(()=>{
  const {story,rect,line,txt,many,circle}=ngVisual;
  const ink='#21384a',green='#086458',rust='#a94316',violet='#6043a4',muted='#566675';
  story('f-induct/마지막 줄과 계단 전체','마지막 줄과 계단 전체',[
    ['네 줄','지금까지 센 칸은?','How many squares have we counted so far?','네 줄에 모두 10칸이다.'],
    ['새 줄','어느 줄이 새로 생겼을까?','Which row is new?','아래에 주황색 다섯 칸을 붙였다.'],
    ['두 가지 셈','작게 쓴 5는 무엇을 가리킬까?','What does the subscript 5 identify?','줄 번호는 같아도 한 줄과 전체는 다르다.']
  ],i=>{
    const n=i?5:4;
    let svg=many(n,j=>txt(19,46+j*34,j+1,16,muted)+many(j+1,k=>rect(36+k*34,25+j*34,30,30,j===4?rust:green,4)));
    svg+=txt(265,67,'S₄ = 10',22,green,700);
    if(i)svg+=txt(265,178,i===1?'+ 5':'a₅ = 5',21,rust,700);
    if(i===2)svg+=txt(170,227,'S₅ = 10 + 5 = 15',23,ink,700);
    return {svg,alt:['네 줄에 1, 2, 3, 4칸씩 모두 열 칸이다.','열 칸 아래에 새로 다섯 칸이 생겼다.','다섯째 항은 5이고 다섯째 항까지의 합은 15다.'][i]};
  },245);
  story('f-induct/처음 세 항만 보고 다음 항을 알 수 있을까?','같은 세 수, 다른 규칙',[
    ['두 배씩','매번 두 배가 되면?','What happens if each term doubles?','4의 두 배는 8이다.'],
    ['하나씩 더','더하는 수가 1씩 커지면?','What if each increment grows by one?','이번에는 4에 3을 더해 7이다.']
  ],i=>{
    const row=(y,nums,op,c)=>nums.map((n,j)=>{
      const x=37+j*88;
      return (j?line(x-64,y,x-24,y,c,2)+txt(x-44,y-10,op[j-1],16,c,700):'')+
        circle(x,y,23,j===3?c:'#fff',c,2)+txt(x,y+7,n,20,j===3?'#fff':c,700);
    }).join('');
    const svg=row(51,[1,2,4,8],['×2','×2','×2'],green)+(i?row(131,[1,2,4,7],['+1','+2','+3'],rust):
      txt(170,133,'1, 2, 4, …',22,ink,700));
    return {svg,alt:i?'두 배씩 하면 8, 1과 2와 3을 더하면 7로 이어진다.':'1에서 두 배씩 하여 2, 4, 8이 된다.'};
  },180);
  story('f-induct/가운데 항이 사라지는 합','빼고 다시 더한 수',[
    ['네 항','각 줄에서 무엇을 뺐을까?','What is subtracted in each row?','괄호 하나를 한 줄에 적었다.'],
    ['상쇄','뺀 분수는 어디에 다시 나올까?','Where does each subtracted fraction reappear?','맞닿은 두 줄에서 같은 크기를 빼고 더했다.'],
    ['남은 값','짝이 없는 두 수는?','Which two numbers are left unpaired?','맨 처음 1에서 맨 끝 1/5을 뺀다.']
  ],i=>{
    const left=['1','1/2','1/3','1/4'],right=['1/2','1/3','1/4','1/5'];
    const svg=many(4,k=>{
      const x=34+53*k,y=35+44*k,c=i&&k?muted:green,d=i&&k<3?muted:rust;
      return (i&&k<3?rect(x+29,y-21,49,80,'#e5def9',12)+line(x+53,y+7,x+53,y+24,violet,2):'')+
        (k?txt(x-31,y,'+',18,ink,700):'')+txt(x,y,left[k],19,c,700)+txt(x+26,y,'−',17,d,700)+txt(x+53,y,right[k],19,d,700)+
        (i&&k<3?line(x+34,y+3,x+72,y-16,violet,1.9)+line(x+34,y+47,x+72,y+28,violet,1.9):'');
    })+(i===2?txt(170,216,'1 − 1/5 = 4/5',22,ink,700):'');
    return {svg,alt:['각 줄에서 분모가 한 칸 더 큰 단위분수를 뺀다.','이분의 일, 삼분의 일, 사분의 일을 빼고 다시 더한다.','첫 1과 마지막 마이너스 오분의 일만 남는다.'][i]};
  },235);
  story('f-induct/책 네 권을 꽂는 순서','한 자리씩 채우기',[
    ['첫 자리','왼쪽 끝에 놓을 수 있는 책은?','Which book can go first?','서로 다른 네 권 중에서 한 권을 고른다.'],
    ['남은 자리','한 권을 놓으면 몇 권이 남을까?','How many choices remain after placing one book?','첫 자리에 A를 놓은 경우다.'],
    ['모든 순서','첫 책마다 몇 가지 순서가 이어질까?','How many arrangements start with each book?','첫 책을 정할 때마다 남은 세 권의 순서는 여섯 가지다.']
  ],i=>{
    const colors=[green,rust,violet,'#235d91'];
    const book=(x,y,k,h=66,w=44)=>rect(x,y,w,h,colors[k],4)+line(x+3,y+7,x+w-3,y+7,'white',1.3)+txt(x+w/2,y+h*.68,'ABCD'[k],h===66?20:15,'white',700);
    const svg=i<2?many(4,k=>(!i||k?book(47+k*67,10,k):'')+rect(45+k*67,112,48,70,'#e4e8ea',5)+txt(69+k*67,156,'?',21,muted,700))+
      line(24,184,316,184,ink,4)+(i?book(47,114,0):'')+txt(170,221,i?'1 × 3 × 2 × 1 = 6':'4 × ? × ? × ?',20,ink,700):
      many(4,k=>book(20,8+k*46,k,40,27)+txt(72,34+k*46,'→',20,muted)+
        ['012','021','102','120','201','210'].map((order,j)=>{
          const rest=[...'ABCD'].filter((_,m)=>m!==k);
          return txt(103+42*j,34+k*46,[...order].map(v=>rest[v]).join(''),16,colors[k],700);
        }).join(''))+txt(170,220,'4 × 6 = 24',21,ink,700);
    return {svg,alt:['책 A, B, C, D 네 권과 빈자리 네 곳.','왼쪽에 A를 놓아 B, C, D가 남는다.','첫 책을 각각 A, B, C, D로 고르면 그 뒤마다 여섯 가지 순서가 있다.'][i]};
  },240);
})();
