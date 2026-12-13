// Run the app's own copy comparison over every active card. No user records.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const source=process.argv[3]?path.resolve(process.argv[3]):root;
const read=name=>fs.readFileSync(path.join(name.startsWith('app/')?source:root,name),'utf8');
const app=read('app/naturegoyang.html');
function section(start,end){
 const a=app.indexOf(start),b=app.indexOf(end,a);
 if(a<0||b<0)throw Error(start);
 return app.slice(a,b);
}
const {cardKey,cardKeyOk,deTex,sameKey,divisorHint}=vm.runInNewContext(
 section('const GREEK=','function itemKey(')+section('function texArg(','function cfFormula(')+
 '\n;({cardKey,cardKeyOk,deTex,sameKey,divisorHint:typeof divisorHint==="function"&&divisorHint})',{NODE:{}});
let units=0,cards=0,wrong=0,accepted=0,broken=0;
const errors=[],details=[];
for(const u of fs.readdirSync(path.join(root,'content')).sort()){
 const file='content/'+u+'/cards.json';
 if(!fs.existsSync(path.join(root,file)))continue;
 units++;
 for(const c of JSON.parse(read(file))){
  if(c.x)continue;
  cards++;
  const tag=u+'/'+c.id,key=cardKey(c),full=deTex(c.a);
  if(!key||!cardKeyOk(key,c)||!cardKeyOk(full,c))errors.push(tag+' 정답');
  if(tag==='f-algebra/c24'&&key.includes('a<x<b')&&cardKeyOk(key.replace('a<x<b','a<=x<b'),c))errors.push(tag+' 끝점');
  if(tag==='f-hyper/c09'&&(!divisorHint||!divisorHint('1/1+x^2',c)||divisorHint('1/(1+x²)',c)))errors.push(tag+' 분모');
  if(/(?:[dt]?frac(?=[0-9A-Z(]| [a-z]\d)|mathrm |mathbb |binom(?!ial)|bigl|bigr)/.test(key)){
    broken++;details.push(tag+' '+key.slice(0,75));
  }
  // Mutate each operator in turn. Do not mistake possessive apostrophes for derivatives.
  if(!u.startsWith('f-')||c.k==='용어')continue;
  for(const v of new Set([key,full])){
   for(const m of v.matchAll(/(?<=[fghFy)])['′’]+(?![a-z])|(?<=[nrmk0-9)])!(?!=\s*0\b)/g)){
    const changed=v.slice(0,m.index)+v.slice(m.index+1);
    wrong++;
    if(cardKeyOk(changed,c)){accepted++;details.push(tag+' '+m[0]+' 누락');}
   }
  }
 }
}
for(const [a,b] of [['f′(x)',"f'(x)"],['f″(x)',"f''(x)"],['x≠0','x!=0'],['Cauchy’s','Cauchys'],['(평균) 값!','평균값'],['F × Δt','F * Delta t'],['a²','a2'],['선택 (항목)','선택 항목']]){
 if(!sameKey(a,b))errors.push(a+' ≠ '+b);
}
for(const [a,b] of [['f(x)',"f'(x)"],["f'(x)","f''(x)"],['0 = 1','0! = 1'],['x=0','x!=0'],['F','f'],['CO','Co']]){
 if(sameKey(a,b))errors.push(a+' = '+b);
}
console.log({units,cards,wrong,accepted,broken,errors:errors.length});
if(errors.length)console.log(errors.slice(0,12));
if(process.env.DETAILS)console.log(details.join('\n'));
if(accepted||broken||errors.length)process.exitCode=1;
