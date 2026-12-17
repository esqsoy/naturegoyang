// 단원 id와 원고 제목으로 그림을 잇는다. 한 본문에 여러 그림을 나누어 둘 수 있다.
(()=>{
  const scenes=new Map();
  const register=(key,scene)=>{
    if(scenes.has(key))throw Error('그림 이름이 겹침 '+key);
    scenes.set(key,scene);
  };
  const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const paint=(f,s,w,a)=>' fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+a;
  const rect=(x,y,w,h,f,r=0,s='none',sw=1,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+paint(f,s,sw,a)+'/>';
  const circle=(x,y,r,f,s='none',sw=1,a='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+paint(f,s,sw,a)+'/>';
  const line=(x,y,X,Y,s='#20364b',w=2,a='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke-linecap="round"'+paint('none',s,w,a)+'/>';
  const path=(d,f='none',s='none',w=2,a='')=>'<path d="'+d+'" stroke-linejoin="round"'+paint(f,s,w,a)+'/>';
  const txt=(x,y,t,size=16,f='#20364b',weight=600,anchor='middle',a='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+f+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+a+'>'+escape(t)+'</text>';
  const arrow=(x,y,X,Y,c,w=3)=>{
    const a=Math.atan2(Y-y,X-x)*180/Math.PI;
    return line(x,y,X,Y,c,w)+path('M'+X+' '+Y+'l-9 -4.5v9Z',c,'none',1,'transform="rotate('+a+' '+X+' '+Y+')"');
  };
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  // 각 단계의 이름, 두 언어의 질문, 설명을 한곳에서 대조한다.
  function story(id,title,parts,draw,height=246){
    register(id,{title,height,steps:parts.map(row=>row[0]),prompts:parts.map(row=>row[2]),
      frame(i,k){
        const [,ask,,note]=parts[i],{svg,alt,control}=draw(i,k);
        return {svg,ask,note,alt,control};
      }
    });
  }
  window.ngVisual={register,scenes,rect,line,path,txt,circle,story,arrow,many};
})();
