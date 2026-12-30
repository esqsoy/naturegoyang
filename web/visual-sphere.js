// 16. 바뀐 물질과 달라진 축척을 서로 다른 그림으로 읽는다.
(()=>{
 const {register,rect,line,path,circle,txt,arrow,many}=ngVisual;
 const ink='#19384a',blue='#17669b',aqua='#b8e1ef',rust='#a33e23',
   brown='#805641',leaf='#146655',mint='#8dc5a2',slate='#556576',dash='stroke-dasharray="4 4"';
 const scene=(heading,title,parts,draw,height=240)=>{
   register('e-sphere'+(heading?'/'+heading:''),{
     title,height,steps:parts.map(p=>p[0]),prompts:parts.map(p=>p[2]),notes:parts.map(p=>p[4]),
     frame(i,k){return {...draw(i,k),ask:parts[i][1],note:parts[i][3]}}
   });
 };
 const sky=h=>rect(4,4,332,h-4,'#e3f3fb',12);
 const cloud=(x,y,c)=>path('M-37 10Q-47 -7 -26 -8Q-13 -31 5 -14Q25 -24 28 -7Q46 -8 40 10Z',c,'none',0,'transform="translate('+x+' '+y+')"');
 const sun=(x,y)=>many(12,j=>{const a=j*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
   return line(x+17*c,y+17*s,x+22*c,y+22*s,'#eca037',2.6)})+circle(x,y,13,'#ffbf49');
 const village=rain=>{
   const hut=(x,y)=>rect(x-10,y-13,20,13,'#fff3da',0,brown,1)+rect(x-3,y-8,6,8,brown)+path('M'+(x-15)+' '+(y-13)+'l15 -11l15 11Z',rust);
   let svg=sky(201)+path('M4 144L53 120L130 132L187 99L239 135L301 114L336 125V189H4Z','#9cc5bd')+
     path('M4 135Q36 126 70 80Q84 84 95 80Q128 142 217 167L4 187Z','#817776')+
     path('M4 136Q51 119 70 80L77 84L62 124L51 118L33 142L4 152ZM90 84L95 80Q128 142 217 167L180 167L124 143L112 122L107 132Z','#ada49b')+
     path('M4 155Q99 125 157 158L232 150L336 146V209H4Z','#b5ce7b')+
     many(4,j=>line(212+j*28,155,174+j*49,207,'#7e9c55',1.6))+
     many(2,j=>line(187,170+j*18,335,165+j*18,'#7e9c55',2.5))+
     hut(242,154)+hut(275,150)+hut(309,149)+
     path('M115 135Q137 159 99 164T128 209H209Q81 174 143 169T115 135Z','#549dcc')+
     many(5,j=>circle(20+j*12,151+5*Math.sin(j*3),10,leaf));
   if(!rain){
     svg+=path('M75 83L61 41L109 47L91 83Z',slate)+cloud(79,44,slate)+cloud(129,41,'#7f8891')+cloud(115,27,'#929ca4')+
       many(52,j=>circle(108+(j*73)%207,58+(j*41)%72,1+(j%4)*.35,'#626575'))+
       txt(246,34,'화산재와 가스',16,ink)+arrow(204,39,163,44,ink,2)+
       txt(170,231,'피나투보 화산과 주변 마을',16,ink);
   }else{
     svg+=cloud(63,32,'#8199ab')+cloud(120,30,'#91a6b5')+cloud(175,33,'#7a96ab')+
       many(22,j=>{const x=26+(j%11)*18,y=52+Math.floor(j/11)*18;return line(x,y,x-6,y+12,blue,2)})+
       path('M99 100Q164 144 115 166Q199 172 272 147L305 160Q274 189 328 205L326 209H114Q38 174 105 158Q129 151 99 100Z','#a57b59')+
       many(26,j=>circle(126+(j*59)%166,178+(j*11)%27,1.7,'#74543d'))+
       arrow(154,167,232,177,'#fff4c8',3)+txt(269,75,'강을 따라',15,brown)+txt(269,96,'논까지',15,brown)+
       txt(170,231,'빗물에 쓸려 내려간 화산재',16,brown);
   }
   return svg;
 };
 const air=i=>{
   let svg=sky(211)+path('M4 144Q170 57 336 144V210H4Z','#bfdfee')+
     path('M4 185Q170 96 336 185V210H4Z','#418cba')+
     path('M37 170L64 163L76 156L116 146L149 146L168 164L130 169L122 192L96 202L72 174Z',mint)+
     path('M207 151L252 151L296 167L318 182L273 190L246 171L220 172Z',mint);
   if(i===2){
     svg+=txt(170,30,'성층권',17,slate)+txt(65,73,'SO₂',22,brown)+arrow(98,66,157,66,brown)+
       many(12,j=>circle(181+j*12,67+Math.sin(j*4)*9,4,'#f8fbff',blue,1.4))+
       txt(247,104,'황산을 품은 방울',14,ink)+txt(170,233,'기체가 반응해 작은 방울이 된다',15,ink);
   }else{
     svg+=sun(40,35)+many(27,j=>circle(14+12*j,81+((j-13)/3)**2+Math.sin(j*4)*7,3,'#f8fbff',blue,1))+
       arrow(77,24,175,78,rust,3)+arrow(178,78,217,28,rust,3)+
       arrow(54,54,122,148,rust,2)+txt(257,31,'우주로',15,rust)+
       txt(241,129,'지표로',15,ink)+txt(170,233,'햇빛의 경로를 나타낸 모형',15,ink);
   }
   return svg;
 };
 scene('','피나투보 화산에서 멀리까지',[
   ['분화','피나투보 화산이 분화하면서 무엇이 달라졌을까?','What changed when Mount Pinatubo erupted?',
    '땅에 내려앉은 화산재와 공기 중으로 올라간 가스를 따로 따라가 보자.','Follow the ash that settled on the ground and the gases that rose into the air.'],
   ['강바닥','비가 내리자 화산재가 어디로 갔을까?','Where did the ash go when it rained?',
    '빗물이 화산재와 돌을 휩쓸었다. 골짜기를 타고 내려온 진흙이 강바닥에 쌓이고 논을 덮었다.','Rain swept up ash and rock. Mud flowed down valleys, accumulated on riverbeds and buried rice fields.'],
   ['성층권','공기 중에 높이 올라간 가스는 어떻게 됐을까?','What happened to the gas that rose high into the atmosphere?',
    '높은 대기층인 성층권까지 올라간 이산화 황(SO₂)이 공기 중에서 반응했다. 황산과 물로 이루어진 작은 방울이 생겨 멀리 퍼졌다.','Sulfur dioxide (SO₂) reacted high in the atmosphere, in the stratosphere. Tiny droplets of sulfuric acid and water formed and spread far from the volcano.'],
   ['기온','황산 방울에 부딪힌 햇빛은 어디로 갈까?','Where does the sunlight go when it hits the sulfuric acid droplets?',
    '일부는 우주로 흩어져 나간다. 지표에 닿는 햇빛이 줄면 화산에서 멀리 떨어진 곳도 덜 데워진다.','Some of the light scatters back into space. With less sunlight reaching the surface, even distant places receive less heat.']
 ],i=>({svg:i<2?village(i):air(i),alt:[
   '화산에서 솟은 분출 기둥 옆으로 화산재가 내려온다.','비에 섞인 화산재가 산 아래 강을 따라 논에 퍼진다.',
   '성층권에서 이산화 황이 반응해 황산과 물로 된 방울이 생긴다.','지표로 향하던 햇빛 일부가 작은 방울에 부딪혀 우주로 나간다.'
 ][i]}));
 scene('물 한 방울이 지나는 곳','바다에서 나뭇잎까지',[
   ['바다','바다에서 증발한 물은 눈에 보일까?','Can you see water vapor rising from the sea?',
    '수증기는 보이지 않는다. 공기가 식어 수증기의 일부가 작은 물방울로 변하면 구름이 보인다.','Water vapor is invisible. A cloud becomes visible when air cools and some of the vapor condenses into droplets.'],
   ['빗방울','구름의 물은 땅에 어떻게 닿을까?','How can water in a cloud reach the ground?',
    '물방울이 커지면 비로 내린다. 빗물 중 일부가 흙에 스며든다.','Droplets can grow large enough to fall as rain. Some of this water soaks into the soil.'],
   ['나뭇잎','뿌리가 빨아들인 물은 어디로 갈까?','Where does the water taken up by roots go?',
    '줄기를 따라 잎까지 올라간 물의 일부가 수증기로 다시 공기 중에 나간다.','Some water travels up the stem to the leaves and returns to the air as water vapor.']
 ],i=>{
   const svg=sky(208)+sun(287,38)+cloud(87,52,'white')+cloud(139,50,'white')+
     rect(4,154,332,56,'#70b7d9')+many(4,j=>line(10+j*4,163+j*11,73-j*9,163+j*11,'#ccebf5',2))+
     path('M46 210Q118 177 132 141L336 136V210Z','#c29a70')+path('M123 155L135 135L336 132V143Z',mint)+
     path('M225 141L231 85L239 85L244 143Z',brown)+many(5,j=>circle(202+j*16,88-16*Math.sin(j*Math.PI/4),22,j%2?'#529775':'#358568'))+
     many(5,j=>path('M235 139Q'+(219+j*9)+' 164 '+(173+28*j)+' '+(170+7*(j%3)),'none',brown,3))+
     [arrow(55,146,76,70,blue,3)+txt(38,105,'증발',16,blue),
      many(10,j=>{const x=110+(j%5)*13,y=70+20*Math.floor(j/5);return line(x,y,x-3,y+12,blue,2.6)})+
        arrow(157,113,157,172,blue,3)+txt(116,127,'비',15,blue),
      arrow(180,170,233,138,blue)+arrow(235,137,235,86,'#edfaff')+arrow(222,56,203,19,blue)+txt(159,23,'수증기',15,blue)
     ][i]+txt(170,234,['수권 → 기권','빗물이 땅속으로','뿌리 → 줄기 → 잎 → 공기'][i],16,ink);
   return {svg,alt:['바다에서 구름으로 향하는 화살표.','비가 내리고 물이 흙 속으로 스며든다.','나무뿌리에서 잎을 거쳐 물이 공기로 돌아간다.'][i]};
 });
 const bracket=(x,y,X,c)=>line(x,y,X,y,c,1.5)+line(x,y-5,x,y+5,c,1.5)+line(X,y-5,X,y+5,c,1.5);
 const radius=6371,core=3480;
 scene('지구를 지름 1 m로 줄여 보면','한 손으로 짚어 보는 지구의 층',[
   ['지구와 핵','지구의 지름이 1 m라면 핵의 지름은 얼마일까?','If Earth were 1 m across, how wide would its core be?',
    '반지름의 비는 지름의 비와 같다. 100 cm에 3480 / 6371을 곱하면 약 55 cm다.','The ratio of the radii is also the ratio of the diameters. Multiplying 100 cm by 3480 / 6371 gives about 55 cm.'],
   ['얇은 껍질','모형의 지름을 두 배로 늘리면 지각은 얼마나 두꺼워질까?','What happens to the thickness of the crust if we double the model’s diameter?',
    '대륙 지각 35 km는 지름 1 m인 모형에서 약 2.75 mm다. 모형의 지름을 두 배로 키우면 지각의 두께도 두 배가 된다. 그림은 모형에 맞춰 확대하거나 줄였다.','A 35 km continental crust is about 2.75 mm thick on a model 1 m across. Double the diameter and the crust is twice as thick. The picture is rescaled to fit.']
 ],(i,d=100)=>{
   const r=90,R=r*core/radius,D=Math.round(d*core/radius),mm=(10*d*35/(2*radius)).toFixed(2);
   const svg=circle(105,121,r,'#875c45')+circle(105,121,r*(1-35/radius),'#efba7a')+
     circle(105,121,R,'#bf4b3b')+circle(105,121,r*1221.5/radius,'#764560')+
     bracket(15,24,195,ink)+txt(105,16,d+' cm',16,ink)+
     bracket(105-R,121,105+R,'white')+
     line(105+R,121,203,121,ink,1.5)+txt(212,112,'핵 지름',15,ink,600,'start')+
     txt(212,139,'약 '+D+' cm',19,rust,700,'start')+
     (i?line(168,57,202,40,brown,1.5)+circle(168,57,3,brown)+txt(212,34,'대륙 지각',15,brown,600,'start')+
         txt(212,61,mm+' mm',18,brown,700,'start')+txt(170,235,'지각 두께 35 km를 축소한 값',15,brown):
       txt(170,235,'핵 반지름 3480 km ÷ 지구 반지름 6371 km',14,ink));
   return {svg,alt:'지구 지름 '+d+' cm, 핵 지름 약 '+D+' cm'+(i?', 대륙 지각 두께 약 '+mm+' mm.':'.'),
     control:i?{label:'모형 지름',min:50,max:200,step:10,value:d,text:d+' cm'}:null};
 });
 scene('대륙과 바다 밑의 지각 비교하기','같은 눈금으로 잰 두 지각',[
   ['두께','해양 지각의 두께를 잴 때 어디서 시작할까?','Where do we start measuring the thickness of oceanic crust?',
    '해수면에서 바닥까지 약 4 km는 바닷물이다. 바닥부터 모호면까지가 해양 지각이다. 여기서는 7 km로 그렸다.','The first 4 km or so below sea level is water. Oceanic crust extends from the seafloor to the Moho. This example uses a thickness of 7 km.'],
   ['밀도','같은 부피의 암석을 떼어 내면 어느 쪽이 더 무거울까?','Which would weigh more if we took equal volumes of rock?',
    '이 예에서 대륙 지각은 해양 지각보다 다섯 배나 두껍다. 그래도 같은 부피의 암석을 비교하면 해양 지각 쪽이 더 무겁다.','Here continental crust is five times as thick as oceanic crust. Yet the oceanic rock weighs more for the same volume.']
 ],i=>{
   const col=(x,h,w,c)=>rect(x,34+w*4,105,h*4,c)+rect(x,34+(w+h)*4,105,4*(40-w-h),'#ecc38a')+
     line(x,34+(w+h)*4,x+105,34+(w+h)*4,rust,2);
   const svg=txt(98,22,'대륙',16)+txt(261,22,'바다',16)+
     col(46,35,0,'#d8a47c')+col(208,7,4,slate)+rect(208,34,105,16,aqua)+
     txt(260,47,'물 4 km',13,blue)+txt(260,70,'7 km',15,'white')+txt(98,113,'35 km',16,ink)+
     txt(260,142,'맨틀',16,brown)+txt(98,189,'맨틀',14,brown)+
     txt(24,22,'km',13,slate)+many(5,j=>line(33,34+40*j,41,34+40*j,slate,1.6)+txt(19,39+40*j,j*10,14,slate))+
     (i?txt(98,225,'2.7 g/cm³',17,brown)+txt(260,225,'3.0 g/cm³',17,ink)+
       rect(58,56,16,16,'#fff9e6',1,brown)+rect(216,56,16,16,'#fff9e6',1,brown):
       line(66,221,98,221,rust,2)+txt(182,226,'모호면 · 지각의 밑면',15,rust));
   return {svg,alt:'지표와 해수면의 높이를 맞춘 모형이다. 대륙 지각은 35 km, 물 4 km 아래 해양 지각은 7 km다.'+(i?'같은 크기의 네모가 같은 부피의 암석을 나타낸다.':'')};
 });
 scene('지진파와 평균 밀도가 알려 주는 지구 내부','땅을 파지 않고 알아낸 것',[
   ['S파','옆으로 흔들리는 S파는 어느 층까지 갈까?','How far can a shear wave travel into Earth?',
    '맨틀은 지진파가 지나는 짧은 시간에 고체처럼 버틴다. 액체인 외핵에서는 이 흔들림이 S파로 전해지지 않는다.','The mantle behaves as a solid over the short time it takes the wave to pass. The liquid outer core cannot transmit this motion as a shear wave.'],
   ['평균 밀도','어느 곳도 3.0 g/cm³보다 조밀하지 않다면 평균이 5.5 g/cm³일 수 있을까?','Could the mean density be 5.5 g/cm³ if the density nowhere exceeded 3.0 g/cm³?',
    '평균은 가장 큰 값보다 클 수 없다. 밀도가 평균보다 낮은 지각이 있으니 안쪽 어딘가에는 평균보다 높은 곳도 있어야 한다.','A mean cannot exceed the largest value. Since the crust is less dense than the mean, some material inside must be denser than the mean.']
 ],i=>{
   if(!i){
     const svg=rect(12,35,200,150,'#f5d6ab',0)+rect(212,35,116,150,'#f6b3a5')+line(212,35,212,185,brown,2)+
       txt(112,23,'맨틀 · 고체',16,brown)+txt(270,23,'외핵 · 액체',16,rust)+
       line(22,112,211,112,slate,1,dash)+
       path(many(121,j=>(j?'L':'M')+(32+1.5*j)+' '+(112-25*Math.sin(j*Math.PI/20)).toFixed(2)),'none',blue,3)+
       arrow(57,64,172,64,blue,2.6)+txt(117,55,'진행',14,blue)+
       arrow(42,135,42,90,leaf,2.5)+arrow(42,90,42,135,leaf,2.5)+txt(65,168,'흔들림',15,leaf)+
       txt(270,103,'S파로는',15,rust)+txt(270,126,'전달 안 됨',15,rust)+txt(170,222,'S파의 진행과 흔들림은 서로 수직이다',15);
     return {svg,alt:'맨틀에서 오른쪽으로 가는 S파는 위아래로 흔들리며, 액체 외핵을 S파로 통과할 수 없다.'};
   }
   const svg=txt(170,24,'밀도 (g/cm³)',16)+
    many(3,j=>{const value=[2.7,3,5.5][j],y=43+53*j,c=[brown,slate,blue][j];
      return txt(91,y+19,['대륙 지각','해양 지각','지구 평균'][j],15,c,600,'end')+rect(103,y,value*34,27,c,2)+
        txt(109+value*34,y+20,value.toFixed(1),16,c,700,'start')})+
    line(103,38,103,183,ink,1.3)+line(205,127,205,188,slate,1.5,dash)+txt(170,218,'지각의 암석만으로는 설명할 수 없다',15);
   return {svg,alt:'대륙 지각의 밀도 2.7, 해양 지각 3.0, 지구 평균 5.5 g/cm³를 같은 축에서 비교했다.'};
 });
 scene('더 뜨거운 내핵이 고체인 까닭','온도와 그 자리의 녹는점',[
   ['외핵','외핵의 온도는 그곳의 녹는점보다 높을까?','Is the outer core hotter than its melting point at that pressure?',
    '외핵에서는 실제 온도가 그 압력에서 철을 주성분으로 하는 물질이 녹는 온도보다 높다.','In the outer core, the temperature is above the melting temperature of the iron-rich material at that pressure.'],
   ['내핵','압력이 더 큰 내핵에서는 어느 쪽이 위에 있을까?','Which is higher under the greater pressure in the inner core?',
    '안으로 가면 온도도 높아진다. 하지만 내핵에서는 녹는점이 실제 온도보다 높아서 고체다.','The temperature also rises with depth. In the inner core the melting point is higher than the actual temperature, so the material is solid.']
 ],i=>{
   const column=(x,actual,melt,label)=>rect(x-61,32,122,154,'#eff3f6',8)+
     rect(x-55,melt,110,186-melt,'#d5eee8',4)+line(x-54,melt,x+54,melt,leaf,2,dash)+txt(x,melt-7,'녹는점',15,leaf)+
     line(x-54,actual,x+54,actual,rust,3)+txt(x,actual+19,'실제 온도',15,rust)+txt(x,207,label,16);
   const svg=arrow(22,182,22,43,slate,2)+txt(25,29,'온도',14,slate)+column(105,96,149,'외핵 · 액체')+
    (i?column(258,86,55,'내핵 · 고체'):'')+txt(170,233,'높낮이만 비교한 모형',14,slate);
   return {svg,alt:i?'내핵의 온도는 외핵보다 높지만 내핵의 녹는점보다는 낮다.':'실제 온도 선이 외핵의 녹는점보다 위에 있다.'};
 });
 scene('지구가 받는 햇빛의 양','햇빛을 가로막는 넓이',[
   ['한 방향에서','햇빛을 정면으로 받는 판은 1 m²에 몇 W를 받을까?','How much solar power falls on a 1 m² panel facing the Sun directly?',
    '대기 바깥에서 태양을 정면으로 향한 판은 지구와 태양 사이의 평균 거리에서 1 m²당 약 1361 W를 받는다.','Outside the atmosphere, a panel facing the Sun at Earth’s mean distance receives about 1361 W per square meter.'],
   ['둥근 그림자','태양 쪽에서 본 지구의 윤곽은 어떤 모양일까?','What outline does Earth present to the Sun?',
    '지구가 가로막는 빛의 다발을 직각으로 자르면 반지름 R인 원이 나온다. 이 원의 넓이는 πR²이다.','Cut the beam intercepted by Earth at right angles to the light. The cross section is a disk of radius R and area πR².'],
   ['온 지구에','지구 전체의 평균을 구할 때는 어느 넓이로 나눌까?','What area should we divide by to find the global average?',
    '밤인 쪽도 포함한 구의 겉넓이는 원 넓이의 네 배다. 340 W/m²는 평균이므로 어느 곳에서나 이만큼 받는다는 뜻은 아니다.','The surface of the sphere, including the night side, has four times the area of the disk. The average of 340 W/m² does not describe every place.']
 ],i=>{
   if(!i)return {svg:sky(192)+sun(44,104)+
     many(5,j=>arrow(78,55+24*j,207,55+24*j,'#bc5b1c',2.5))+
     path('M214 52L255 33V137L214 156Z',mint,leaf,2.5)+path('M201 104V117H214','none',ink,2)+
     txt(286,97,'1 m²',17,leaf)+txt(170,222,'햇빛에 수직인 판 · 약 1361 W',17,ink),
     alt:'나란히 들어오는 햇빛에 판을 직각으로 세웠다. 판의 넓이는 1 m²다.'};
   if(i===1){
     const svg=rect(5,41,150,116,'#ffefc8')+
       many(5,j=>arrow(10,43+28*j,146-Math.sqrt(58**2-(56-28*j)**2),43+28*j,'#bc5b1c',2))+
       circle(150,99,58,ink)+path('M150 41A58 58 0 0 0 150 157Z','#56a9c6')+
       line(9,41,150,41,rust,1,dash)+line(9,157,150,157,rust,1,dash)+
       circle(272,99,58,'#ffd87b',rust,1.5)+circle(272,99,3,rust)+line(272,99,330,99,rust,2)+
       txt(301,91,'R',17,rust)+txt(108,26,'옆에서',15,slate)+txt(272,26,'태양 쪽에서',15,slate)+
       txt(170,193,'가로막는 넓이 = πR²',18,ink)+txt(170,225,'받는 일률 ≈ 1361 W/m² × πR²',16,blue);
     return {svg,alt:'옆에서 보면 평행한 빛이 지구에 가로막힌다. 태양 쪽에서 보면 반지름 R인 원이 보인다.'};
   }
   const svg=circle(67,92,49,ink)+path('M67 43A49 49 0 0 0 67 141Z','#56a9c6')+
     path('M67 43C34 57 34 126 67 141M67 43C100 57 100 126 67 141M18 92Q67 119 116 92','none','#e7f5ff',1.4)+
     txt(143,99,'=',24)+many(4,j=>circle(205+79*(j%2),54+77*Math.floor(j/2),36,'#ffdb8b',rust,1.5))+
     txt(67,174,'구의 겉넓이',15,ink)+txt(244,192,'원 넓이의 4배',15,rust)+
     txt(170,227,'1361 W/m² ÷ 4 ≈ 340 W/m²',18,blue);
   return {svg,alt:'구의 겉넓이 4πR²는 같은 반지름을 가진 원 네 개의 넓이와 같다.'};
 });
 // 본문 모형의 연평균 12.5+0.025d를 각 깊이에서 뺀다. 가로축은 같은 해의 한 주기다.
 scene('땅속 몇 m까지 계절을 느낄 수 있을까','같은 한 해를 깊이별로 비교하기',[
   ['지표','땅 표면에서 가장 더운 때와 추운 때는 얼마나 차이 날까?','How far apart are the warmest and coldest surface temperatures?',
    '이 모형에서 지표 온도는 연평균보다 14 °C 높아졌다가 14 °C 낮아진다. 가장 더울 때와 추울 때의 차이는 28 °C다.','In this model the surface temperature rises 14 °C above its annual mean and falls 14 °C below it. The difference is 28 °C.'],
   ['땅속','땅속 15 m에서도 여름과 겨울을 구별하기 쉬울까?','At a depth of 15 m, is it easy to tell summer from winter?',
    '15 m에서는 연평균에서 위아래로 약 0.09 °C만 변한다. 3 m에서는 지표보다 늦게 가장 따뜻해진다. 두 곡선 모두 각 깊이의 연평균을 기준으로 그렸다.','At 15 m the temperature varies by only about 0.09 °C on either side of its annual mean. At 3 m the peak comes later than at the surface. Each curve shows departures from the annual mean at its own depth.']
 ],(i,k=15)=>{
   const x=m=>45+22*(m-1),y=a=>112-4.4*a,amp=d=>14*Math.exp(-d/3);
   const curve=(d,c,w)=>path(many(121,j=>{
     const m=1+j/10,a=amp(d)*Math.cos(2*Math.PI*(m-7.5)/12-d/3);
     return (j?'L':'M')+x(m).toFixed(2)+' '+y(a).toFixed(2);
   }),'none',c,w);
   const svg=txt(170,21,'연평균과의 차이 (°C)',15,ink)+
     many(3,j=>line(45,y(14-14*j),309,y(14-14*j),slate,1,j===1?'':dash)+txt(23,y(14-14*j)+5,['+14','0','−14'][j],14,slate))+
     many(5,j=>line(x(1+3*j),46,x(1+3*j),178,'#b5c6ce',1,dash)+txt(x(1+3*j),196,['1월','4월','7월','10월','1월'][j],14,slate))+
     curve(0,rust,2.7)+(i?curve(k,blue,3):'')+
     line(18,222,41,222,rust,3)+txt(49,227,'지표 ±14 °C',15,rust,600,'start')+
     (i?line(160,222,183,222,blue,3)+txt(190,227,k+' m  ±'+amp(k).toFixed(2)+' °C',15,blue,600,'start'):'');
   return {svg,alt:'지표는 가장 더울 때 연평균보다 14도 높고 약 6개월 뒤에는 14도 낮다.'+(i?' 깊이 '+k+' m의 진폭은 '+amp(k).toFixed(2)+'도다.':''),
     control:i?{label:'깊이',value:k,min:0,max:15,step:1,text:k+' m'}:null};
 });
})();
