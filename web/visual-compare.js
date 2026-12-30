(()=>{
  const {rect,line,circle,txt,path,register}=window.ngVisual;
  const ink='#20364b',teal='#097669',mint='#d8efe8',rust='#b7491c',peach='#ffe5cc',
        violet='#6551ab',lilac='#eae6fa',gold='#efbd4a',paper='#fbfaf5',muted='#637581';
  const at=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>';
  const times=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
  const chip=(x,y,w,s,fg,bg)=>rect(x-w/2,y-13,w,26,bg,13)+txt(x,y+5,s,15,fg,700);
  // 처음과 끝이 고정된 화살표를 진행 방향대로 그린다. 정지 화면에도 화살촉이 남는다.
  function trace(fig){
    for(const stem of fig.querySelectorAll('.mapping-stem')){
      const length=stem.getTotalLength();
      stem.animate([{strokeDasharray:length+'px',strokeDashoffset:length+'px'},
        {strokeDasharray:length+'px',strokeDashoffset:'0px'}],{duration:440,easing:'ease-in-out'});
    }
  }
  const divide=()=>line(170,14,170,192,'#d8ded9',1.5,'stroke-dasharray="3 5"');
  const arrow=(x,y)=>path('M'+(x-14)+' '+y+'h27m-8 -7l8 7 -8 7','none',ink,2.6,'class="mapping-stem" stroke-linecap="round"');

  // 막 증발한 기체는 눈에 보이지 않으므로 위로 향하는 화살표로 표시한다.
  function glass(x,sea,dry){
    const marks=times(4,j=>line(39,84+j*16,49,84+j*16,muted,1.5));
    const residue=times(9,j=>rect(-41+9*j,143-(j%3)*4,9,9,'#fff5da',1,'#9b712e',1.4,
      'transform="rotate('+(j%2?16:-21)+' '+(-37+9*j)+' 146)"'));
    const content=dry ? (sea?residue:'') :
      path('M-51 96q25 -7 51 0t51 0v49q0 10 -10 10h-82q-10 0 -10 -10Z','#b5e4ed')+
      path('M-51 96q25 -7 51 0t51 0','none','#33849a')+
      path('M-41 107v28','none','#f4fffc',5,'stroke-linecap="round"');
    return at(x,0,
      txt(0,22,sea?'바닷물':'순수한 물',17,ink,700)+
      (dry ? txt(0,46,'수증기',14,teal)+times(3,j=>at(23*j-23,0,
        path('M0 96v-38m-5 6l5 -6 5 6','none',teal,2,'stroke-linecap="round"'))) : '')+
      content+marks+path('M-62 70l10 11v64q0 11 11 11h82q11 0 11 -11v-75h6','none',ink,2.5,'stroke-linecap="round"')+
      (dry?chip(0,181,134,sea?'소금 등 여러 물질':'남은 물질 없음',sea?rust:teal,sea?peach:mint):txt(0,186,'맑은 액체',15,muted)));
  }
  function molecules(split){
    const atom=(x,y,h)=>circle(x,y,h?13:17,h?mint:peach,h?teal:rust,2)+txt(x,y+5,h?'H':'O',15,h?teal:rust,700);
    const water=atom(0,0,false)+atom(-20,17,true)+atom(20,17,true);
    const pair=h=>atom(h?-13:-17,0,h)+atom(h?13:17,0,h);
    return txt(170,22,'분자 모형',15,muted)+arrow(162,102)+
      at(80,65,water)+at(80,125,water)+chip(80,181,118,'물',teal,mint)+
      (split ? at(230,57,pair(true))+at(294,57,pair(true))+txt(262,91,'수소',15,teal)+
         at(262,127,pair(false))+txt(262,165,'산소',15,rust) :
         at(262,65,water)+at(262,125,water)+chip(262,181,118,'수증기',teal,mint));
  }
  register('c-matter',{
    title:'물은 어디로 갔을까?',steps:['두 그릇','증발','물 분자','분해'],
    animate(fig,from,to){
      if(to===1)trace(fig);
    },
    frame(i,k=1){
      return {
        control:i===3?{min:0,max:1,step:1,value:k,label:'그림 비교',text:k?'분해 · 수소와 산소':'증발 · 수증기'}:null,
        ask:['바닷물 속에 알갱이가 보일까?','물이 증발하면서 소금으로 변한 걸까?','물이 증발할 때 세 개씩 붙은 묶음이 풀릴까?','물이 분해될 때는 무엇이 달라질까?'][i],
        svg:i<2?glass(84,true,i===1)+divide()+glass(256,false,i===1):molecules(i===3&&k===1),
        alt:['왼쪽 그릇에는 맑은 바닷물이, 오른쪽에는 맑은 순수한 물이 담겨 있다.',
          '양쪽에서 물이 수증기로 빠져나갔다. 바닷물이 담겼던 왼쪽 그릇에만 고체가 남았다.',
          '액체였을 때도 기체가 된 뒤에도 한 물 분자 안에는 수소 원자 두 개와 산소 원자 한 개가 있다.',
          k===0?'물 분자 두 개가 묶음을 그대로 유지한 채 수증기가 됐다.':'물 분자 두 개에 있던 수소 원자 네 개는 수소 분자 두 개로, 산소 원자 두 개는 산소 분자 한 개로 짝을 바꿨다.'][i],
        note:['물이 다 마르면 두 그릇에 각각 무엇이 남을지 먼저 그려 보자.',
          '두 그릇에서 모두 물이 빠져나갔다. 바닷물에 녹아 있던 소금 등은 그릇에 남았다.',
          '양쪽 그림에서 한 묶음에 수소 원자(H) 둘과 산소 원자(O) 하나가 있는지 세어 보자.',
          '손잡이로 두 결과를 번갈아 보자. 어느 쪽이든 H는 넷, O는 둘이다. 어떤 원자끼리 붙어 있을까?'][i]
      };
    }
  });

  function match(x,rain,playing){
    const weather=rain ?
      path('M-27 48a13 13 0 0 1 11 -21a17 17 0 0 1 31 2a12 12 0 0 1 9 23h-48Z','#9fbdcf',ink,1.7)+
      times(5,j=>line(-18+10*j,60,-22+10*j,68,'#347ca7',2.5)):
      circle(0,39,16,gold,rust,1.8)+times(8,j=>line(0,16,0,11,rust,2,'transform="rotate('+45*j+' 0 39)"'));
    const pitch=rect(-58,103,116,53,'#92cda6',4,teal,1.6)+
      rect(-50,109,100,41,'none',0,'white',1.5)+line(0,109,0,150,'white',1.5)+
      circle(0,129.5,11,'none','white',1.5)+times(2,j=>rect(-50+87*j,117,13,25,'none',0,'white',1.5));
    const ball=circle(0,124,16,'white',ink,1.7)+path('M-7 122L0 117L7 122L4 130H-4Z',ink)+
      path('M0 118V109 M7 122L15 119 M4 129L10 136 M-4 129L-10 136 M-7 122L-15 119','none',ink,1.7);
    const cancel=rect(-40,117,80,25,'#fff7ef',4,rust,1.8)+txt(0,135,'취소',16,rust,750);
    return at(x,0,weather+txt(0,91,rain?'비가 옴':'비가 안 옴',16,ink,650)+pitch+(playing?ball:cancel));
  }
  register('f-logic',{
    title:'비가 오면 경기를 취소한다',steps:['규칙','취소한 날','경기한 날'],
    frame(i){
      return {
        ask:['먼저 비가 오는 날에 규칙을 지키려면 어떻게 해야 할까?','비가 오지 않았는데도 경기를 취소한 경우를 찾아보자.','경기를 연 두 날 중 어느 날에 규칙을 어겼을까?'][i],
        svg:match(84,true,i===2)+divide()+match(256,i===0,i!==1)+
          [chip(84,181,98,'경기 취소',teal,mint)+chip(256,181,98,'경기 진행',teal,mint),
           chip(84,181,114,'비로 취소',teal,mint)+chip(256,181,130,'잔디 보수로 취소',teal,mint),
           chip(84,181,114,'규칙을 어김',rust,peach)+chip(256,181,114,'규칙을 지킴',teal,mint)][i],
        alt:['두 경기장에 모두 비가 내린다. 왼쪽은 취소됐고 오른쪽은 경기가 열렸다.',
          '비가 와서 취소한 날과 비가 안 왔지만 잔디 보수로 취소한 날 모두 규칙을 지켰다.',
          '경기가 열린 두 경우 중 비가 온 쪽만 규칙을 어겼다.'][i],
        note:['비가 왔는데도 경기를 열면 규칙을 어긴다. 비가 안 올 때는 어떻게 하라는 말이 없다.',
          '두 경우 모두 규칙을 지켰다. 취소됐다는 사실만으로는 비가 왔는지 알 수 없다.',
          '비가 왔다면 경기를 취소했어야 한다. 그러므로 규칙을 지키고 경기를 열었다면 비가 오지 않았다.'][i]
      };
    }
  });

  function oddRow(y,a,b,join){
    const x1=join?159:141,x2=340-x1;
    function group(x,n,dir,ink,bg){
      const anchor=170+dir*29;
      return times((n-1)/2,j=>at(anchor+dir*(j+1)*22,0,
        rect(-10,-22,20,44,bg,10,ink,1.3)+circle(0,-10,6.5,ink)+circle(0,10,6.5,ink)))+
        circle(x,0,7,ink,'none',0,'data-offset="'+dir+'"')+txt(anchor+dir*(n-1)*5.5,-30,n,18,ink,700);
    }
    return at(0,y,txt(170,-30,'+',18)+
      (join?rect(148,-12,44,24,'#fff1c6',12,'#ae740b',1.8):'')+
      group(x1,a,-1,teal,mint)+group(x2,b,1,violet,lilac));
  }
  function oddProof(){
    return chip(83,25,135,'첫째 홀수',teal,mint)+chip(257,25,135,'둘째 홀수',violet,lilac)+
      txt(170,69,'+',23)+txt(83,69,'2k + 1',22,teal,700)+txt(257,69,'2ℓ + 1',22,violet,700)+
      path('M104 77Q104 98 145 98 M278 77Q278 98 195 98','none','#ae740b')+
      txt(170,103,'1 + 1',16,rust)+
      txt(170,138,'2k + 2ℓ + 2',22)+rect(52,151,236,43,mint,10)+txt(170,180,'= 2 × (k + ℓ + 1)',22,teal,750);
  }
  register('f-proof',{
    title:'홀수 두 개를 더하면',steps:['둘씩 묶기','짝짓기','음수까지'],
    animate(fig,from,to){
      if(from>1||to>1)return;
      for(const spare of fig.querySelectorAll('[data-offset]')){
        const dx=Number(spare.dataset.offset)*(to===1?18:-18);
        spare.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],
          {duration:460,easing:'ease-in-out'});
      }
    },
    frame(i){
      return {
        ask:['점들을 둘씩 묶으면 각 무리에서 몇 개가 남을까?','가운데 남은 점 두 개를 한 쌍으로 묶어 보자.','음의 홀수가 섞여도 같은 설명이 통할까?'][i],
        svg:i===2?oddProof():oddRow(53,3,5,i===1)+line(18,94,322,94,'#ddd9cf',1.3)+oddRow(153,7,11,i===1)+
          (i===1?txt(170,86,'4쌍',15,rust)+txt(170,192,'9쌍',15,rust):''),
        alt:['윗줄은 점 3개와 5개, 아랫줄은 7개와 11개다. 각 무리에서 점 하나씩만 짝이 없다.',
          '가운데 남은 두 점을 묶자 윗줄 8개는 네 쌍이 되고 아랫줄 18개는 아홉 쌍이 됐다.',
          '두 홀수를 2k 더하기 1과 2ℓ 더하기 1로 나타냈다. 두 1을 더하고 전체 합에서 2를 묶어 냈다.'][i],
        note:['3과 5에서도, 7과 11에서도 한 점씩 남는다. 두 색의 점을 합치면 어떻게 될까?',
          '3 + 5 = 8이고 7 + 11 = 18이다. 예 두 개로 모든 홀수의 경우를 설명할 수 있을까?',
          '정수 k와 ℓ은 음수여도 된다. 두 홀수의 합은 언제나 정수의 두 배이므로 짝수다.'][i]
      };
    }
  });

  const bean=path('M-33 -10C-11 -37 41 -22 40 8C39 31 10 34 -3 20Q-9 12 -19 19C-42 29 -52 5 -33 -10Z','#bd6040','#763a2a',2.3)+
    path('M-22 13Q-12 7 -2 14','none','#ffe3ae',5,'stroke-linecap="round"')+
    path('M-26 -10Q-10 -22 8 -16','none','#eb9878',5,'stroke-linecap="round"');
  function fire(big){
    const flame=path('M0 0C-44 -1 -49 -37 -33 -65Q-33 -44 -19 -42C-38 -81 -8 -84 -11 -119C17 -98 27 -75 16 -52Q29 -57 31 -75C54 -27 34 -1 0 0Z','#ef6936','#bd3f1a',2)+
      path('M0 -3C-27 -6 -26 -31 -11 -47Q-12 -33 -5 -33Q6 -46 2 -69C33 -42 20 -5 0 -3Z',gold)+
      path('M0 -5Q-17 -13 0 -30Q13 -12 0 -5Z','#fff5cc');
    return at(83,146,(big?flame:'<g transform="scale(.54)">'+flame+'</g>')+
      rect(-47,-2,88,13,'#a9653e',6,'#774428',1.7,'transform="rotate(-9)"')+
      rect(-39,2,85,13,'#bc744a',6,'#774428',1.7,'transform="rotate(7)"')+
      circle(39,13,6,'#deb287','#774428',1.7)+circle(39,13,2,'#a9653e'));
  }
  function tissue(){
    const cells=path('M-43 -12L-21 -15L-13 1L-22 18L-42 16 M-21 -15L-12 -43 M-13 1L7 5L20 -11L12 -43 M20 -11L44 -15 M7 5L12 26L-13 42L-22 18 M12 26L36 27 M30 27L44 6','none',teal,1.8)+
      [[-30,1],[-4,-19],[-4,17],[26,6],[27,-26],[-26,27]].map(([x,y])=>circle(x,y,4.2,teal)).join('');
    return at(256,66,circle(0,0,44,mint,ink,2)+
      '<clipPath id="ng-bean-cells"><circle r="43"/></clipPath><g clip-path="url(#ng-bean-cells)">'+cells+'</g>')+
      line(241,108,251,132,teal,1.7)+line(271,108,260,132,teal,1.7);
  }
  register('b-life',{
    title:'번지는 불과 마른 씨앗',steps:['처음','겉모습','씨앗 속'],
    frame(i){
      return {
        ask:['불과 싹틀 수 있는 씨앗 중 어느 쪽이 살아 있을까?','불꽃만 커졌다면 불이 살아 있다는 뜻일까?','씨앗 속을 확대해 그린 그림에서 무엇이 보일까?'][i],
        svg:divide()+fire(i>0)+at(256,139,bean)+
          (i===2?tissue()+circle(255,135,6,'none',paper,2.5):
            txt(256,74,'마른 씨앗',16,ink))+
          [chip(83,188,112,'불꽃',rust,peach)+chip(256,188,112,'씨앗',teal,mint),
           chip(83,188,112,'커졌다',rust,peach)+chip(256,188,124,'그대로다',teal,mint),
           chip(83,188,120,'세포가 없다',rust,peach)+chip(256,188,134,'살아 있는 세포',teal,mint)][i],
        alt:['왼쪽에는 작은 불꽃이 보이고 오른쪽에는 마른 콩 한 알이 놓여 있다.',
          '왼쪽의 불꽃은 커졌고 오른쪽 콩의 겉모습은 그대로다.',
          '불꽃에는 세포가 없다. 씨앗 속을 확대한 모형에는 여러 세포가 서로 맞닿아 있다.'][i],
        note:['이 씨앗은 싹이 틀 수 있지만 지금은 겉으로 변화가 보이지 않는다.',
          '연료가 타면서 불꽃이 커진다. 겉으로 커지는 속도만으로는 생물을 가릴 수 없다.',
          '씨앗 안에는 살아 있는 세포가 있다. 생물을 구별할 때는 세포 외에 물질대사 등도 살핀다.'][i]
      };
    }
  });

  // 두 눈금의 0과 간격을 맞추고, 0 이상으로 제한한 뒤에도 그림의 축척을 고정한다.
  function squares(i){
    const x=n=>119+44*n;
    function axis(y,left,count,reverse){
      const lo=x(left)-(left<0?14:0),hi=x(left+count-1)+15;
      return line(lo,y,hi,y,ink,1.6)+
        path('M'+(hi-6)+' '+(y-5)+'l6 5 -6 5'+(left<0?'M'+(lo+6)+' '+(y-5)+'l-6 5 6 5':''),'none',ink,1.6)+
        times(count,k=>{
          const n=left+k,active=reverse?n===4:n===2||n===-2;
          const color=active?n===-2?violet:teal:ink;
          return line(x(n),y-3,x(n),y+3,ink,1.3)+(active?circle(x(n),y,5,color):nonneg&&n===0?circle(x(0),y,4,i===3?violet:ink):'')+
            txt(x(n),y+(reverse?20:-9),n<0?'−'+(-n):n,15,color,active?800:550);
        });
    }
    const link=(d,color,tip,angle)=>path(d,'none',color,2.6,'class="mapping-stem"')+at(...tip,path('M-5 -9L0 0L5 -9Z',color,color,1,'transform="rotate('+angle+')"'));
    const nonneg=i>=2;
    const axes=txt(170,18,nonneg?'입력은 0 이상':'입력은 모든 실수',16,ink,650)+
      axis(53,nonneg?0:-2,nonneg?5:7,false)+axis(148,nonneg?0:-2,nonneg?5:7,true)+
      txt(170,195,nonneg?'허용한 출력은 0 이상':'허용한 출력은 모든 실수',16,ink,650);
    const reverse=link('M295 142C295 110 207 95 207 60',teal,[207,60],180);
    return axes+
      (i===0?txt(170,108,'제곱',17,ink):'')+
      (i===1?link('M31 59C31 100 253 88 289 143',violet,[289,143],-32)+
        link('M207 59C207 84 299 76 299 141',teal,[299,141],0):'')+
      (nonneg?reverse+chip(59,102,106,i===2?'4에서 2로':'0에서 0으로',teal,mint):'')+
      (i===3?link('M119 143V59',violet,[119,59],180):'');
  }
  register('f-set',{
    title:'제곱한 값에서 거꾸로',steps:['출력 4','두 입력','범위 좁히기','0도 확인'],
    animate:trace,
    frame(i){
      return {
        ask:['아래 수직선에서 4를 찾아보자. 위에서 어떤 수를 골라야 제곱해서 4가 될까?','두 화살표가 같은 곳에 닿는 이유는 무엇일까?','입력과 출력을 0 이상으로 제한하면 어떨까?','0을 제곱하면 0이다. 거꾸로도 하나만 정해질까?'][i],
        svg:squares(i),
        alt:['위의 입력 눈금에서 2와 음의 2를, 아래의 출력 눈금에서 4를 표시했다.',
          '위 수직선의 음의 2와 2에서 출발한 두 화살표가 아래 수직선의 4에 모인다.',
          '두 수직선에서 음수 부분을 지웠다. 아래의 4에서 위의 2로 화살표가 하나만 거슬러 올라간다.',
          '출력 4에서 입력 2로, 출력 0에서 입력 0으로 화살표가 각각 하나씩 올라간다.'][i],
        note:['위에는 넣을 수 있는 수를, 아래에는 출력으로 허용한 수를 표시했다.',
          '2와 −2를 제곱하면 둘 다 4가 나온다. 어떤 실수를 제곱해도 음수는 나오지 않는다.',
          '제곱하는 식은 그대로다. 이제 −2는 입력에서 빠졌으므로 4에서 되짚으면 2만 남는다.',
          '제곱해서 0이 되는 수는 0뿐이다. 0 이상의 실수는 저마다 0 이상의 제곱근이 꼭 하나다.'][i]
      };
    }
  });
})();
