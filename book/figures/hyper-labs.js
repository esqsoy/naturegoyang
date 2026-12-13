const $=s=>root.querySelector(s), svg=$('svg'), control=$('input');
const dark='#193e45',teal='#00756b',rust='#b9430d',grey='#849c9e',grid='#d3e1df',violet='#675298';
const fmt=(x,n=3)=>String(+x.toFixed(n)).replace('-','−');
const line=(x,y,X,Y,c=grey,w=1,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>';
const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.6"/>';
const label=(x,y,v,c=dark,a='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="16">'+v+'</text>';
const path=(points,c,w=3)=>'<polyline points="'+points.join(' ')+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-width="'+w+'"/>';
function show(drawing,result,description){
  svg.innerHTML=drawing;
  $('output').textContent=result;
  root.dataset.observation=description+' · '+result;
  svg.setAttribute('aria-label',root.dataset.observation);
  if(control)control.setAttribute('aria-valuetext',description);
}
function press(attr,key){
  for(const b of root.querySelectorAll('['+attr+']'))b.setAttribute('aria-pressed',b.getAttribute(attr)===String(key));
}
