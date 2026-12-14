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
  window.ngVisual={register,scenes,rect,line,path,txt,circle};
})();
