// 풀이를 펼친 뒤에만 보이는 비교 그림. 같은 관계를 바로 아래의 두 언어로도 읽는다.
(()=>{
 const {rect,circle,path,line,txt,many,arrow}=ngVisual;
 const ink='#20364b',blue='#175f92',leaf='#096956',rust='#a9431b',faint='#b5cbd5',
   pale='#d8efe8',sky='#dceefa',peach='#ffe3ce';
 const t=(x,y,v,c=ink,s=16)=>txt(x,y,v,s,c,650);
 const pill=(x,y,w,str,c=leaf,fill=pale)=>rect(x-w/2,y-18,w,36,fill,8)+t(x,y+6,str,c);
 const link=(x,y,X,Y,c=blue)=>arrow(x,y,X,Y,c,2.6);
 const dot=(x,y,c=blue)=>circle(x,y,5,c,'white',1.5);
 const cards={
  'f-algebra':()=>many(8,i=>{
    const x=11+40*i;
    return rect(x,15,37,62,'#fff',5,faint,1)+rect(x+1,16,35,28,pale,4)+
     t(x+18.5,36,19,leaf)+t(x+18.5,67,1,rust)+line(x+8,69,x+29,51,rust,2);
  })+t(170,102,'8 × 20 − 8 × 1',rust)+t(170,129,'160 − 8 = 152',ink,19),
  'f-measure':()=>line(41,86,313,86,ink,1.5)+many(6,i=>{
    const x=53+i*48;
    return line(x,81,x,92,ink,1.5)+t(x,111,(9.8+i*.2).toFixed(1),ink,14);
  })+line(101,27,101,79,leaf,1.6,'stroke-dasharray="3 3"')+
    many(3,i=>dot(53+i*48,69,leaf)+dot(293,69-14*i,rust))+
    t(101,21,'평균 10.0',leaf)+t(261,21,'평균 10.8',rust)+t(170,133,'cm'),
  'f-method':()=>many(2,i=>{
    const x=90+160*i;
    return t(x,24,i?'바람 강함':'바람 약함',blue)+rect(x-60,38,120,65,sky,6)+
     many(3,j=>link(x-43,52+j*18,x+(i?42:-10),52+j*18));
  })+t(170,128,'온도와 습도는 같게',leaf),
  'f-ratio':()=>rect(35,49,48,48,sky,0,blue,2)+t(59,39,1)+t(22,79,1)+
    link(101,73,134,73)+many(3,i=>rect(154+48*i,49,48,48,pale,0,leaf,2))+
    t(226,39,3)+t(312,79,1)+t(59,122,'1 × 1',blue)+t(226,122,'3 × 1',leaf),
  'f-func':()=>pill(43,36,60,'3')+pill(43,109,60,'−3',rust,peach)+
    link(77,36,138,68)+link(77,109,138,76)+pill(170,72,50,'9',blue,sky)+
    t(111,29,'제곱',blue,14)+t(111,131,'제곱',blue,14)+link(201,72,258,72)+t(230,58,'+ 2')+pill(291,72,54,'11'),
  'f-sci':()=>many(2,j=>{
    const x=42+78*Math.log10(2)*j,y=43+69*j,c=j?leaf:blue;
    return line(x,y,x+234,y,c,2)+many(4,i=>dot(x+78*i,y,c)+
     t(x+78*i,y-14,(2+2*j)*10**i,c))+many(3,i=>t(x+39+78*i,y+20,'× 10',ink,14));
  })+t(314,79,'mm',ink,14),
  'f-trig':()=>{
    const x=36+90*Math.sqrt(3);
    return line(36,120,x,120,faint,2)+line(x,120,x,30,rust,2,'stroke-dasharray="4 4"')+
      line(36,120,x,30,blue,4)+line(x,30,x+60,30,leaf,4)+
      t(104,60,'6 m',blue)+t(x+32,20,'2 m',leaf)+t(x+28,82,'3 m',rust)+
      path('M81 120 A45 45 0 0 0 75 97.5','none',ink,1.5)+t(103,113,'30°');
  },
  'f-vector':()=>link(66,110,178,110)+link(178,110,178,26)+link(178,26,66,110,leaf)+
    dot(66,110)+t(122,132,'4 km',blue)+t(206,74,'3 km',blue)+t(96,53,'5 km',leaf)+
    t(276,54,'거리 12 km')+t(276,102,'변위 0 km',leaf),
  'c-matter':()=>rect(24,14,126,76,sky,6)+many(2,i=>rect(40+46*i,22,38,38,'white',6,blue,1.6))+
    rect(190,14,126,76,sky,6)+t(253,59,'소금물',blue)+t(87,81,'얼음과 물',blue,15)+
    t(87,119,'물 한 성분',leaf)+t(253,119,'물과 소금',leaf),
  'f-logic':()=>many(2,j=>{
    const n=j?4:6,x=j?247:89,c=j?rust:blue;
    return many(12,i=>circle(x+(i%n-(n-1)/2)*22,56+(Math.floor(i/n)-(12/n-1)/2)*22,7,c))+
      t(x,120,j?'3 × 4 = 12':'2 × 6 = 12',c);
  }),
  'f-proof':()=>many(2,j=>{
    const y=33+60*j;
    return t(46,y+6,j?'홀수':'짝수',j?blue:leaf)+many(4,i=>{
     const x=95+60*i;
     return (i<3?line(x,y,x+60,y,faint,1.6):'')+
      circle(x,y,18,j?sky:pale)+t(x,y+6,2*i+2+j,j?blue:leaf);
    });
  })+t(185,134,'오른쪽으로 두 칸 가면 +4'),
  'b-life':()=>many(2,j=>{
    const x=90+j*160;
    return t(x,22,j?'증발이 많을 때':'증발이 적을 때',blue,15)+rect(x-64,95,128,14,peach,6)+
     many(4,k=>{
      const u=x-45+30*k;
      return circle(u,82,8,blue)+(k<(j?3:1)?link(u,67,u,36,rust):'');
     })+t(x,131,j?'더 많은 열':'더 적은 열',rust);
  }),
  'f-set':()=>pill(55,34,70,'3')+pill(55,108,70,'−3',rust,peach)+link(96,34,208,67,leaf)+
    link(96,108,208,75,rust)+pill(252,71,74,'9',blue,sky)+t(159,29,'제곱',leaf)+t(161,129,'제곱',rust),
  'f-induct':()=>many(3,i=>{
    const x=121+i*85;
    return t(x,25,'k = '+(i+1))+t(x,62,(i+1)*(i+2),leaf,18)+t(x,111,(i+1)*(i+2)+2,rust,18)+
     (i===2?'':t(x+42,61,'+'+(4+2*i),leaf,14)+t(x+42,110,'+'+(4+2*i),rust,14));
  })+line(16,81,325,81,faint,1.2)+t(50,62,'실제 합',leaf)+t(50,111,'k(k+1)+2',rust)
 };
 ngVisual.review=id=>{
  if(!cards[id])return;
  const box=document.createElement('div');
  box.className='review-diagram';
  box.dataset.review=id;
  box.setAttribute('aria-hidden','true');
  box.innerHTML='<svg viewBox="0 0 340 144">'+cards[id]()+'</svg>';
  return box;
 };
})();
