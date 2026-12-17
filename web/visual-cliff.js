// 43번. 원경의 틈, 관입 경계와 사암 밑의 암편을 같은 위치에서 다시 찾는다.
(()=>{
  const {story,circle,line,path,txt,rect,many}=ngVisual;
  const ink='#172e40';
  // 그림을 받지 못했을 때 브라우저가 그리는 깨진 이미지 기호도 없앤다.
  document.addEventListener('error',event=>{
    const el=event.target;
    if(el?.matches?.('image[data-cliff]')){
      ngVisual.cliff=false;
      el.remove();
    }
  },true);
  function sketch(){
    return rect(0,0,340,227,'#455467')+many(19,j=>line(0,111+j*7,340,90+j*7,'#7d8fa3',2))
      +path('M62 227L96 171L120 137L122 93H210L206 145L240 227Z','#e99676')
      +many(85,j=>circle(125+j*29%79,102+j*43%122,1.3,j%3?'#f6d0bc':'#744448'))
      +path('M0 0H340V105Q260 101 170 105T0 105Z','#efb34c')
      +many(5,j=>line(0,13+j*15,340,13+j*15,'#b57636',2))
      +path('M30 103l21 -18l25 -6l5 10l-7 13ZM225 101l11 -11l43 -10l10 4l-14 17Z','#e99676','#744448',1)
      +many(18,j=>circle(236+j*17%39,91+j*5%9,1.3,j%3?'#f6d0bc':'#744448'));
  }
  function badge(x,y,w,t){
    return rect(x-w/2,y-16,w,24,ink,6)+txt(x,y+1,t,14,'white');
  }
  story('e-history','절벽에서 읽는 세 가지 단서',[
    ['그대로 보기','색과 무늬가 다른 세 암석의 경계를 눈으로 따라가 보자.','Trace the boundaries between the three rocks. How do their colors and textures differ?','아래의 짙은 회색은 셰일, 분홍빛은 화강암, 위쪽의 황갈색은 사암이다. 암석의 관계가 잘 드러나도록 그린 가상의 절벽이다. 첫 단계로 돌아오면 표시 없이 단서를 다시 찾을 수 있다.'],
    ['가로지른 것','어느 암석의 줄무늬가 중간에서 끊겼을까?','Which rock’s thin layers are cut off in the middle?','셰일의 얇은 층을 마그마가 뚫고 들어와 굳었다. 그 경계는 위를 덮은 사암까지 이어지지 않는다. 셰일이 먼저, 화강암이 나중이다.'],
    ['갇힌 조각','사암 속의 작은 조각은 절벽 아래의 어느 암석과 닮았을까?','Which rock below matches the fragments embedded in the sandstone?','이미 굳은 화강암에서 떨어진 조각이 모래 속에 묻혔다. 따라서 사암이 가장 나중이다. 이 단서만으로는 몇 년 전인지 알 수 없다.']
  ],i=>{
    const art=ngVisual.cliff?'<image data-cliff="" href="img/cliff.png" width="340" height="226.667" preserveAspectRatio="xMidYMid meet"/>':'';
    let svg='<svg width="340" height="226.667" viewBox="0 0 340 226.667">'+sketch()+art+'</svg>';
    if(i===1)svg+=path('M62 226L96 171L120 137L122 105M240 226L206 145L210 105','none','white',2.5,'stroke-dasharray="4 4"')
      +path('M9 162L59 156L110 147','none','#ffdf84',2.5)+circle(110,147,3,'#ffdf84')
      +badge(59,136,112,'여기서 끊긴 층')+badge(159,187,66,'화강암')+badge(267,60,51,'사암')+badge(39,194,51,'셰일');
    if(i===2){
      svg+='<ellipse cx="260" cy="92" rx="38" ry="16" fill="none" stroke="#fff" stroke-width="3"/>'
        +line(260,76,260,60,'white',2)+badge(260,53,99,'화강암 조각')
        +circle(155,139,22,'none','white',2.5)+line(174,128,227,100,'white',2.3,'stroke-dasharray="4 4"')
        +badge(155,186,66,'화강암')+badge(268,151,119,'같은 알갱이 무늬');
    }
    return {svg,alt:'줄무늬가 있는 셰일 사이로 화강암이 뻗어 있다. 위에는 사암이 두 암석을 덮고 바닥에 화강암 조각을 품고 있다.'};
  },227);
})();
