// 15번. 요구한 출력의 범위를 정한 뒤에만 입력 쪽 폭을 정한다.
(()=>{
  const {register,rect,txt,line,circle}=ngVisual;
  const ink='#17384d',blue='#185d98',green='#076451',rust='#a03d14',grey='#627987';
  const dash='stroke-dasharray="4 4"',fmt=x=>String(+x.toFixed(5));
  const frames=[
    ['친구의 부탁','3.04를 두 배로 하면 주황 띠 안에 들어갈까?',
      'If we double 3.04, will the result fall inside the orange band?',
      '두 배는 6.08이다. 6과의 차이가 0.08이니 주황 띠 안에 든다.',
      'Twice 3.04 is 6.08. The difference from 6 is 0.08, so the result lies inside the orange band.'],
    ['범위로 답하기','주황 띠의 두 경계에서 파란 직선을 만나면 아래로 내려가 보자.',
      'Where each edge of the orange band meets the blue line, trace straight down.',
      '2.95와 3.05가 보인다. 그 사이에서 고르면 두 배가 5.9와 6.1 사이에 든다. 양 끝은 뺀다.',
      'The edges lead to 2.95 and 3.05. Double any number strictly between them and the result lies strictly between 5.9 and 6.1.'],
    ['더 좁은 띠','아까 골랐던 3.04를 또 써도 될까?',
      'Will our first choice, 3.04, still work?',
      '점은 그대로인데 주황 띠가 좁아졌다. 6.08은 이제 띠 밖이다.',
      'The point stayed put, but the orange band narrowed. Now 6.08 lies outside it.'],
    ['가운데를 열 배로 확대','6에서 위아래로 0.01씩 가면 입력은 3에서 얼마나 멀어질까?',
      'Move up or down by 0.01 from 6. How far does the input move from 3?',
      '어느 쪽이든 0.005다. 예컨대 3.004를 두 배로 하면 6.008이어서 이번에도 조건을 지킨다.',
      'It moves by 0.005 either way. For instance, doubling 3.004 gives 6.008, which meets the tighter requirement.'],
    ['다른 오차에도','원래 눈금으로 돌아왔다. 주황 띠를 좁힐 때 초록 띠는 어떻게 달라질까?',
      'Back at the original scale, what happens to the green band when we narrow the orange one?',
      '입력과 3 사이의 거리를 두 배로 하면 출력과 6 사이의 거리가 된다. 그래서 친구가 정한 수의 절반을 쓰면 된다.',
      'The distance of the output from 6 is twice the distance of the input from 3. That is why half the requested tolerance works.']
  ];
  register('f-limit/친구가 오차를 정한다면',{
    title:'입력의 두 배가 출력일 때',anchor:'double-band',leadStages:[0,1,2],height:263,
    steps:frames.map(f=>f[0]),prompts:frames.map(f=>f[2]),notes:frames.map(f=>f[4]),
    frame(i,value){
      const n=i===4?(value??6):i>=2?1:10;
      const e=n/100,d=e/2,scale=i===3?10:1;
      const cx=185,cy=118,w=100*scale*n/10,h=65*scale*n/10;
      const pair=i!==0&&i!==2;
      const lower=fmt(6-e),upper=fmt(6+e),left=fmt(3-d),right=fmt(3+d);
      const guide=(x,y,X,Y,c)=>line(x,y,X,Y,c,1.4,dash);
      let svg=rect(50,cy-h,270,2*h,'#fce0c5',0,'none',0,'data-band="output"');
      if(pair)svg+=rect(cx-w,24,2*w,188,'#a3e3cd',0,'none',0,'opacity=".56" data-band="input"');
      svg+=txt(185,17,'y = 2x',16,blue,700)+line(50,24,50,212,grey,1.5)+line(50,212,320,212,grey,1.5)+
        txt(31,32,'y',15,grey)+txt(329,217,'x',15,grey)+guide(50,cy,320,cy,grey)+guide(cx,26,cx,212,grey)+
        line(50,cy-h,320,cy-h,rust,1.2,dash)+line(50,cy+h,320,cy+h,rust,1.2,dash);
      // 눈금이 가까워져도 숫자는 서로 가리지 않게 안내선을 꺾는다.
      const offset=Math.max(24,h);
      for(const sign of [-1,1]){
        const x=cx+sign*w,y=cy-sign*h,ty=cy-sign*offset;
        svg+=line(42,ty,50,y,rust,1.3)+txt(39,ty+5,sign<0?lower:upper,14,rust,650,'end');
        if(pair){
          const tx=cx+sign*Math.max(48,w);
          svg+=guide(x,y,x,212,green)+line(x,212,tx,220,green,1.3)+txt(tx,235,sign<0?left:right,14,green,650);
        }
      }
      svg+=line(50,205.75,320,30.25,blue,2.7)+txt(39,cy+5,'6',15,ink,650,'end')+txt(cx,235,'3',15,ink);
      if(pair)for(const sign of [-1,1])svg+=circle(cx+sign*w,cy-sign*h,4,'white',blue,2);
      if(!pair||i===3){
        const accepted=i!==2,c=accepted?green:rust;
        svg+=guide(cx+80,cy-52,cx+80,212,c)+circle(cx+80,cy-52,5.3,c,'white',1.6)+
          line(243,cy-52,257,cy-52,c,1.4)+txt(240,cy-47,i===3?'6.008':'6.08',15,c,720,'end','paint-order="stroke" stroke="white" stroke-width="4"')+
          (!pair?txt(cx+80,235,'3.04',15,c):'');
      }
      svg+=txt(170,257,pair?'|x − 3| < '+fmt(d):'|y − 6| < '+fmt(e),17,pair?green:rust,700);
      const alt='출력은 '+lower+'보다 크고 '+upper+'보다 작아야 한다. '+(pair?'입력 범위는 '+left+' 초과 '+right+' 미만이다.':'3.04의 두 배인 6.08은 띠 '+(i===2?'밖이다.':'안이다.'));
      const control=i===4?{label:'출력의 허용 오차',min:1,max:10,step:1,value:n,text:fmt(e)+' → 3과의 거리는 '+fmt(d)+' 미만'}:null;
      return {ask:frames[i][1],note:frames[i][3],svg,alt,control};
    }
  });
})();
// 출력, 입력 범위, 실제 입력을 고르는 순서를 식과 함께 읽는다.
(()=>{
  const {register,rect,txt,line,circle}=ngVisual;
  const dark='#20364b',rust='#a03d14',green='#076451',blue='#185d98';
  const rows=[
    ['친구가 정한 오차','친구가 6과의 차이를 0.01보다 작게 해 달라고 한다.',
      'Your friend asks for an output less than 0.01 away from 6.',
      '주황색 줄에서 ε은 0.01이다. 친구는 이보다 작은 양수를 골라도 된다.',
      'In the orange row, ε is 0.01. Your friend could have chosen any smaller positive number.'],
    ['내가 정한 범위','내가 3에서 양쪽으로 0.005씩 잡았다. 더 좁게 잡아도 될까?',
      'I chose a distance of 0.005 on either side of 3. Would a smaller distance work?',
      '0.004로 잡아도 된다. 두 배인 0.008도 0.01보다 작다.',
      'Yes. A distance of 0.004 works too, since even twice that distance, 0.008, is below 0.01.'],
    ['친구가 고른 수','0.005로 정해 두자. 친구가 3.0049를 골라도 될까?',
      'Keep the distance at 0.005. Can your friend pick 3.0049?',
      '두 배는 6.0098이다. 6과의 차이가 0.0098이어서 약속을 지켰다.',
      'Doubling it gives 6.0098. The difference from 6 is 0.0098, so we kept our promise.']
  ];
  register('f-limit/먼저 정하는 것과 나중에 정하는 것',{
    title:'세 번의 선택',anchor:'limit-order',leadStages:[0,1],height:202,
    steps:rows.map(r=>r[0]),prompts:rows.map(r=>r[2]),notes:rows.map(r=>r[4]),
    frame(i){
      const items=[
        ['친구','ε = 0.01','|2x − 6| < 0.01',rust,'#fce4cf'],
        ['나','δ = 0.005','0 < |x − 3| < 0.005',green,'#d7f3e8'],
        ['친구','x = 3.0049','2x = 6.0098',blue,'#e1effc']
      ];
      const svg=items.map(([who,pick,test,c,bg],j)=>{
        const y=8+65*j;
        const stem=j?line(27,y-12,27,y+28,j<=i?c:'#bdcad1',2):'';
        const labels=txt(53,y+33,who,15,j>i?'#617587':dark,600,'start');
        if(j>i)return stem+rect(9,y,322,55,'#f1f5f7',9)+circle(27,y+27,11,'white','#afc1cd',1.5)+labels+
          txt(210,y+33,j===1?'입력의 범위':'범위 안의 수',15,'#617587');
        return stem+rect(9,y,322,55,bg,9,c,j===i?1.7:0)+circle(27,y+27,11,c)+
          txt(27,y+32,j+1,14,'white')+labels+txt(209,y+21,pick,16,c,700)+txt(209,y+43,test,16,dark);
      }).join('');
      return {ask:rows[i][1],note:rows[i][3],svg,alt:items.slice(0,i+1).map(([who,p,t])=>who+' '+p+', '+t).join('. ')};
    }
  });
})();
