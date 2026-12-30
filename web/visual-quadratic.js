// 1번. 한 줄씩 고친 식을 다음 장면의 첫 줄로 가져온다.
(()=>{
  const {register,txt,line,path,rect}=ngVisual;
  const ink='#1d354e',green='#096358',rust='#a43d17',violet='#62409d';
  const steps=[
    ['계수 1 만들기','−2x²을 x²으로 바꾸려면 무엇으로 나눌까?','What should we divide by to turn −2x² into x²?',
     '양변을 −2로 나누면 세 항의 부호가 모두 바뀐다. 오른쪽은 여전히 0이다.',
     'Dividing both sides by −2 reverses all three signs. The right side is still zero.','양변을 a로 나누기'],
    ['상수항 옮기기','왼쪽에서 −11만 없애려면 어떻게 할까?','How can we remove just the −11 on the left?',
     '양변에 11을 더한다. 이제 앞에서 풀었던 식이 보인다.',
     'Add 11 to both sides. The equation should now look familiar.','양변에서 c/a 빼기'],
    ['귀퉁이 채우기','10x를 두 직사각형에 똑같이 나누면 빈 귀퉁이의 한 변은 얼마일까?',
     'Split 10x evenly between two rectangles. What is the side length of the missing corner?',
     '한 변은 5다. 왼쪽에 넓이 25를 채우고 오른쪽에도 25를 더한다.',
     'The side is 5. Fill in 25 units of area on the left and add 25 on the right.','같은 수를 양변에 더하기'],
    ['오른쪽 정리하기','11과 25를 더한 자리에 어떤 분수가 올까?','Which fraction plays the role of the sum of 11 and 25?',
     '분모를 4a²으로 맞춘다. 예에서는 분모가 16이고 분자가 576이므로 값은 36이다.',
     'Use the common denominator 4a². Here the fraction is 576 over 16, which gives 36.','오른쪽을 한 분수로'],
    ['제곱 풀기','제곱해서 36이 되는 두 수는 무엇일까?','Which two numbers have a square of 36?',
     '6과 −6이다. 두 값을 한 줄에 쓰려고 ±를 붙인다.',
     'They are 6 and −6. The sign ± lets us write both on one line.','오른쪽이 0 이상일 때'],
    ['두 부호 확인하기','분모를 4에서 −4로 바꾸면 두 답은 어떻게 될까?','What happens to the two answers if we change the denominator from 4 to −4?',
     '24를 −4로 나누면 −6, −24를 −4로 나누면 6이다. 두 수가 나오는 순서만 바뀐다.',
     'Dividing 24 by −4 gives −6, and dividing −24 by −4 gives 6. Only the order changes.','±가 가리키는 두 값 비교'],
    ['x만 남기기','x + 5가 6 또는 −6이다. 두 경우 모두 무엇을 빼야 할까?','If x + 5 is 6 or −6, what do we subtract in both cases?',
     '각각 5를 빼면 1과 −11이다. 두 수를 −2x² − 20x + 22에 차례로 넣어 보자.',
     'Subtracting 5 gives 1 and −11. Substitute each value into −2x² − 20x + 22.','양변에서 b/(2a) 빼기']
  ];
  // 가로줄을 분모까지 이어 그려서 어디까지 나누는지 구별한다.
  const math=(x,y,s,size=21,c=ink)=>txt(x,y,s,size,c,600,'middle','font-family="Georgia, Times New Roman, serif"');
  const frac=(x,y,num,den,w,c=ink)=>math(x,y-5,num,18,c)+line(x-w/2,y,x+w/2,y,c,1.4)+math(x,y+18,den,18,c);
  const root=(x,y)=>path('M'+(x-49)+' '+(y-4)+'l4 -2 5 8 5 -21h79','none',green,1.6)+math(x+7,y,'b² − 4ac',18,green);
  const half=(y)=>math(80,y+6,'x +')+frac(115,y,'b','2a',27)+math(149,y+6,'=');
  const square=(y)=>math(53,y+7,'(',24)+math(78,y+6,'x +')+frac(113,y,'b','2a',26)+math(134,y+7,')',24)+math(145,y-5,'²')+math(164,y+6,'=');
  const eqs=[
    y=>math(170,y+6,'ax² + bx + c = 0'),
    y=>math(76,y+6,'x² +')+frac(117,y,'b','a',21,green)+math(153,y+6,'x +')+frac(185,y,'c','a',21,green)+math(232,y+6,'= 0'),
    y=>math(94,y+6,'x² +')+frac(132,y,'b','a',21)+math(179,y+6,'x = −')+frac(222,y,'c','a',21,green),
    y=>square(y)+frac(210,y,'b²','4a²',42,green)+math(248,y+6,'−')+frac(276,y,'c','a',21),
    y=>square(y)+frac(239,y,'b² − 4ac','4a²',99,green),
    y=>half(y)+math(179,y+6,'±')+root(245,y-5)+line(190,y,297,y,green,1.5)+math(252,y+18,'√(4a²)',18,green),
    y=>half(y)+math(179,y+6,'±')+root(245,y-5)+line(190,y,297,y,green,1.5)+math(252,y+18,'2a',18,rust),
    y=>math(80,y+6,'x =')+math(139,y-5,'−b ±',19,green)+root(216,y-5)+line(107,y,263,y,green,1.5)+math(185,y+18,'2a',18,green)
  ];
  const values=['−2x² − 20x + 22 = 0','x² + 10x − 11 = 0','x² + 10x = 11','(x + 5)² = 25 + 11',
    '(x + 5)² = 36','x + 5 = ±24 / 4','x + 5 = ±24 / (−4)','x = 1   또는   x = −11'];
  register('f-algebra/엄밀 · 근의 공식 유도',{
    title:'숫자와 문자로 같은 식 풀기',anchor:'quadratic',height:260,
    steps:steps.map(r=>r[0]),prompts:steps.map(r=>r[2]),notes:steps.map(r=>r[4]),
    frame(i){
      const [,ask,,note,,op]=steps[i];
      const svg=rect(0,0,340,30,'#eeebf9')+txt(65,21,'a = −2',16,violet)+txt(170,21,'b = −20',16,violet)+txt(275,21,'c = 22',16,violet)+
        math(170,58,values[i],21,violet)+eqs[i](91)+
        rect(40,123,260,34,'#fae9d6',16)+txt(170,146,op,16,rust,700)+
        path('M21 123v30m-6 -6 6 6 6 -6','none',rust,2)+path('M319 123v30m-6 -6 6 6 6 -6','none',rust,2)+
        math(170,187,values[i+1],21,violet)+eqs[i+1](226);
      return {ask,note,svg,alt:values[i]+'에서 '+op+'. 결과는 '+values[i+1]+'이다.'};
    }
  });
})();
