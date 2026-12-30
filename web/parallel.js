// 두 언어로 읽어도 현재 쪽과 그림, 본문 해설은 한 벌만 둔다.
const parallelReader=(()=>{
  const key='ng.parallel.1';
  // Keep the page's footnote numbers in both languages, including the notes themselves.
  const inline=s=>s.startsWith('$$')&&s.endsWith('$$')?tex(s.slice(2,-2),true):inl(s).replace(/\[\^(\d+)\]/g,'<sup class="fn-ref">$1</sup>');
  const notes={
    'f-deriv':["At 1 s the car is at the 1 m mark. At 2 s it is at 8 m. It travels 7 m in one second, so its average speed is 7 m/s.", "The rise is 7 m over a run of one second. The slope of the line through these points is the average velocity over that interval.", "At 1.5 s the position is 3.375 m. Subtract 1 m to get 2.375 m in half a second. The average speed is now 4.75 m/s.", "The average speed approaches 3 m/s. This is the instantaneous speed one second after the car starts."],
    'f-algebra/대각선을 수직선에 옮기면':["Go one unit right and one unit up to reach the opposite corner.", "The segment stays the same length. The dashed arc traces the path of its tip.", "The distance from zero to this point is the length of the diagonal. It lies between one and two units."],
    'f-ratio/가로 눈금에 어떤 수를 적을까?':["The orange point is 3 units to the right and 9 units up. The other points represent the two smaller squares.", "The height stays at 9. Only the horizontal coordinate changes, from 3 to 9. Open circles show the old positions."],
    'f-set/반대쪽 가지를 남겨도 될까?':["The dashed branch is outside the domain. At height 4 the solid branch has horizontal coordinate 2.", "This time the input is −2. Both branches include the origin, so 0 still takes us back to 0."],
    'f-limit':['The ball travels 1.22 m. Dividing by 0.1 seconds gives 12.2 m/s. The bar shows the excess over 12.','The dot marks the center of the ball at 3 seconds. Another 0.1202 m gives an average of 12.02 m/s.','The average is 12.002 m/s. Can three readings alone tell us the next value?','For h seconds after the 3-second mark, the difference from 12 is 2h. Setting h to zero would mean dividing by zero.'],
    'f-limit/공이 지나간 두 지점':['Read 3 seconds on the horizontal axis and 18 m on the vertical axis.','The heights differ by 6.5 m.','Divide the change in distance by the change in time.'],
    'f-limit/한 점에만 손을 대면':['The point on the line is (2, 3).','The open circle marks the missing point.','Everywhere except at 2, the graph follows the same line.'],
    'f-limit/한 수에 가까워지지 않는 세 가지 모습':['The value is −1 to the left of zero and 1 to the right.','Near zero the graph rises beyond the top of the picture.','Oscillations continue in the omitted central region.'],
    'f-limit/진동이 계속돼도 극한이 있는 경우':['The blue curve lies between the two green parabolas.','Halving the horizontal distance reduces the height of the upper bound to a quarter.'],
    'f-induct':['The numbers from 1 through 4 add up to 10. What shape will two copies make?','The two staircases give five squares in every row. One staircase fills half the rectangle.','Five squares were added to one staircase. Half the new rectangle also gives 15 squares.','In row k, the two parts add up to n + 1 squares. One staircase has n(n + 1) ÷ 2 squares.'],
    'f-induct/마지막 줄과 계단 전체':['The four rows contain 10 squares in all.','We added five orange squares at the bottom.','The index is the same, but one value counts just the new row and the other counts the whole staircase.'],
    'f-induct/처음 세 항만 보고 다음 항을 알 수 있을까?':['Doubling 4 gives 8.','This time we add 3 to 4 to get 7.'],
    'f-induct/가운데 항이 사라지는 합':['Each row shows one pair of parentheses.','Each neighboring pair of rows subtracts and adds the same amount.','Subtract the final 1/5 from the initial 1.'],
    'f-induct/책 네 권을 꽂는 순서':['Choose one of four different books.','Here we placed A first.','For each choice of the first book, there are six orders for the other three.'],
    'f-set':['The upper line shows the allowed inputs. The lower line shows the allowed outputs.','Both 2 and −2 square to 4. No real number squares to a negative number.','The formula stays the same. Removing −2 from the inputs leaves only 2 when we trace 4 back.','Only zero squares to zero. Every nonnegative real number has exactly one nonnegative square root.'],
    'f-set/연못 속 붕어 한 마리와 붕어 전체':['The blue outline encloses all the crucian carp in the pond.','Everything inside the blue outline is inside the green one.','The paramecium lies outside the blue outline.'],
    'f-set/예제 1. 두 명단에 다 있는 번호':['The overlap contains 3 and 4.','The combined list has five people.','Removing the overlap leaves 1 and 2.','The number 6 lies outside both circles.'],
    'f-set/왼쪽 끝이 0에 가까워지면':['The right endpoint stays at 2.','The entire first interval remains.','The open circle at 0 excludes zero.'],
    'f-set/세 자리로 부분집합을 고르면':['Keep 3, 4 and 5 in that order.','The first and third bits are 1.','The two strings in each row differ only in their last bit.'],
    'b-life':['This seed can sprout, even though there is no visible change yet.','The flame grows as fuel burns. How fast something grows is not enough to tell us whether it is alive.','The seed contains living cells. We also look for other features of life, such as metabolism.'],
    'b-life/예제 1. 딱정벌레의 색이 달라졌을까?':['There are ten beetles in all.','The lower row shows descendants of the beetles in the upper row.','The beetles in each row are grouped by color.'],
    'b-life/예제 2. 연못에 그은 세 개의 선':['We grouped the crucian carp of one species in the same pond.','The green circle also encloses the blue one.','Only the brown circle includes water and light.'],
    'f-proof':["Each group leaves one dot, both for 3 and 5 and for 7 and 11. What happens if we combine the colors?", "3 + 5 = 8 and 7 + 11 = 18. Do two examples cover every pair of odd integers?", "The integers k and ℓ can be negative. The sum is always twice an integer, so it is even."],
    'f-algebra/거듭제곱근':["The equation x² = 9 has two solutions, 3 and −3.", "The radical sign √ selects the nonnegative square root. So √9 is 3."],
    'f-algebra/분수 지수':["Look at the green area. What number times itself gives 2?", "The area grows by a factor of about 1.41 every 30 minutes. The area after an hour alone doesn’t determine the intermediate value."],
    'f-algebra/과학적 표기법':["Each multiplication by 10 moves the decimal point one place to the right.", "We divided by 10 four times. Three zeros follow the decimal point."],
    'f-algebra/과학적 표기법으로 셈하기':["Reorder the factors to group the coefficients together and the powers of 10 together.", "To multiply powers with the same base, add the exponents. Here 3 + 5 = 8."],
    'f-algebra/예제 1. 과학적 표기법으로 분자 수 세기':["Even one drop contains many molecules. Each dot represents many of them.", "One drop has about 1/360 of the total mass and about 1/360 of the molecules."],
    'f-algebra/거듭제곱과 지수 법칙':["10¹ equals 10.", "10² equals 10 × 10.", "There are two multiplication signs. The exponent 3 counts the factors of 10."],
    'f-algebra/0과 음수 지수':["Reducing the exponent from 2 to 1 takes us from 100 to 10.", "Divide 10 by 10 again to get 1. That’s why 10⁰ equals 1.", "Dividing 1 by 10 gives 0.1. The exponent is negative, but the value is positive."],
    'f-algebra/등식의 성질과 이항':["All the weights are identical. Take three orange weights off each side.", "Subtracting equal amounts preserves equality. One box weighs as much as four weights."],
    'f-method/아이스크림 판매량과 물놀이 사고':["Two quantities rising together doesn’t establish that one caused the other.", "Heat could affect both. We need more evidence to check that explanation too."],
    'f-logic':["Playing in the rain breaks the rule. The rule says nothing about dry days.", "Both cancellations follow the rule. A cancellation alone does not tell us whether it rained.", "Rain would have required a cancellation. If the game went ahead and the rule was followed, it did not rain."],
    'c-matter':["Before looking at the results, picture what will be left in each dish.", "Water escaped as vapor from both dishes. Salt and other solids stayed behind on the left.", "Count two hydrogen atoms (H) and one oxygen atom (O) in each group on both sides.", "Switch between the two outcomes. Count four H atoms and two O atoms on each side. Which atoms are joined together?"],
    'f-vector':["Right is east. The yellow dot shows your position.", "You walked 6 km but returned to school, so you are 0 km from the start.", "You walked 3 km east and 3 km north. Picture these legs as the sides of a right triangle.", "Turning north gives a straight-line distance of \u221a(3\u00b2 + 3\u00b2) = 3\u221a2 km. As you turn the second leg toward the west, the dot moves closer to school. You still walk 6 km."],
    'f-trig':['The 2 m runs along the slope. Measure the height straight down from the tip to the floor.', 'Both ramps rise at 30°. The full 4 m includes the part that overlaps the shorter ramp.', 'The shorter ramp rises 1 m and the longer one rises 2 m. Doubling the ramp length doubles the rise.', 'Both 1 ÷ 2 and 2 ÷ 4 give 1/2. At 30° the rise is half the ramp length.'],
    'f-sci':["Move the circle one step to the right. The length increases tenfold. What happens if you move back one step?", "It takes ten steps to raise the exponent from −10 to 0. At exponent 0 the length is 1 m.", "Go 21 more steps from 1 m. Add the 10 steps from the atom to 1 m for a total of 31."],
    'f-func':["Multiplying 3 by itself gives 9. Now trace the arrow backward.", "The product of two negative numbers is positive too. The result 9 can’t tell us whether the input was 3 or −3.", "Three rows of three give a side length of 3 cm. The square of −3 is also 9, but −3 cannot be a length."],
    'f-ratio':["The colored part of the path shows how far you walked in 5 minutes. Below it is one square tile.", "In 10 minutes we cover two equal stretches. Now look at the square tile underfoot.", "Two tiles make a rectangle with twice the area. Its height hasn’t changed.", "Add two more tiles. Both the width and the height double, so the area is 2 × 2 = 4 times as large."],
    'f-method':["White grains are visible only in the cold water. Can we tell from this picture whether anyone used a spoon?", "Saying “because the water was warm” singles out temperature as the cause. If only one cup was stirred, we cannot tell whether warmth or stirring shortened the time.", "Change only the temperature and repeat the comparison. A consistent difference would support the temperature explanation."],
    'f-measure':["The same number can stand for different lengths if the units differ.", "There are 50 intervals of 1 mm each. The same length is 5 cm or 50 mm.", "The right end reaches mark 7. Count the five shaded intervals from 2 to 7. Each spans 1 cm, so the rod is 5 cm long."],
    'f-algebra/유리수를 소수로 나타내면':["Each bar has ten parts. Two bars and seven extra parts make 2.7.", "Each small square is one hundredth. Two rows and five squares make 25 hundredths."],
    'f-algebra/순환소수를 분수로 고치기':["Call the number x. The pair 14 in green repeats forever.", "Multiplying by 100 leaves all the digits after the decimal point unchanged.", "Taking one copy of x away from 100 copies leaves 99 copies. Divide both sides by 99."],
    'f-algebra/교환 법칙과 결합 법칙':["25 and 4 make 100 when multiplied. For now, 7 is between them.", "The product stays the same. Now 25 and 4 are neighbors.", "Either grouping gives the same product. This is the associative law."],
    'f-algebra/분배 법칙':["We left two pencils in each box. Here we separate two tiles from each row.", "There are three rows on the right too. That gives us three groups of two.", "Counting all three rows at once or adding the two parts gives 18 tiles either way."],
    'f-algebra/뺄셈과 나눗셈':["Subtracting 3 and adding −3 move you the same distance in the same direction.", "Multiplying 2 by 1/2 gives 1. Dividing by 2 is equivalent to multiplying by 1/2."],
    'f-algebra/음수를 곱하면':["The numbers go up by 3. Predict the next two.", "Subtracting 1 on top subtracts −3 on the bottom. Can you explain why with the distributive law?"],
    'f-algebra':["The green packet holds 100 pencils. Two loose pencils lie beside it.", "700 counts only the pencils we took out. Look inside the boxes.", "Two are left in each box. Seven pairs make 14 pencils.", "There are seven bundles and seven pairs of loose pencils. That is why we multiply both 100 and 2 by 7."],
    'f-algebra/수직선과 실수':['Each equal step to the right adds 1.','Half a step from 0 toward 1 takes us to 1/2.','From 2, take seven steps of 0.1 to the right to reach 2.7.'],
    'f-algebra/자연수, 정수, 유리수, 무리수':["One, two. The numbers 1 and 2 that you used to count the pencils are natural numbers.", "The 2 stays where it is. Include zero and the negative integers to get all the integers.", "The number 2 is both an integer and a rational number. One half is rational but is not an integer."]
  };
  const asks={
    'f-algebra/대각선을 수직선에 옮기면':["Is the diagonal of a unit square longer than one unit?", "Keep the lower left endpoint at 0 and rotate the orange segment.", "Between which two marks does the other end land?"],
    'f-ratio/가로 눈금에 어떤 수를 적을까?':["Three rows of three squares. How can one point show both side length and area?", "Where does the orange point go if the horizontal axis shows the square of the side length?"],
    'f-set/반대쪽 가지를 남겨도 될까?':["If we keep the right branch, which input gives 4?", "What if we keep the left branch instead?"],
    'f-algebra/거듭제곱과 지수 법칙':['What exponent gives a single factor of 10?', 'What if we multiply two 10s?', 'Does 10³ have three multiplication signs?'],
    'f-algebra/0과 음수 지수':Array(3).fill('What do we divide by at each step to the right?'),
    'f-algebra/거듭제곱근':['Which numbers square to 9?', 'Which of those two numbers does √9 denote?'],
    'f-algebra/분수 지수':['Suppose the area grows by the same factor in each of two half-hour intervals.', 'How many times the original area do we have after 30 minutes?'],
    'f-algebra/과학적 표기법':['Start at 3. Where do you end up after moving the decimal point eight places right?', 'Start at 5 and move four places left.'],
    'f-algebra/과학적 표기법으로 셈하기':['How can we regroup (2 × 10³) × (4 × 10⁵)?', 'What do we multiply and what do we add?'],
    'f-algebra/예제 1. 과학적 표기법으로 분자 수 세기':['A drop of water has a mass of 0.050 g. How many drops make 18 g?', 'Given the number of molecules in 18 g of water, how can we find the number in one drop?'],
    'f-algebra/등식의 성질과 이항':['The scale balances. How many weights equal the green box?', 'How many weights remain to balance the box?'],
    'f-method/아이스크림 판매량과 물놀이 사고':['On hot days both ice cream sales and swimming accidents increased.', 'What might influence both?'],
    'f-algebra/유리수를 소수로 나타내면':["One bar stands for 1. How many full bars fit into 2.7?", "Now one square stands for 1. How would you shade 0.25?"],
    'f-algebra/순환소수를 분수로 고치기':["Which digits repeat as a block in 0.1414…?", "Move the decimal point two places to the right. Compare the numbers.", "When you subtract the bottom number from the top one, which part cancels?"],
    'f-algebra/교환 법칙과 결합 법칙':["In 25 × 7 × 4, which two numbers would you multiply first?", "Swap 25 and 7.", "Multiply 25 and 4 first."],
    'f-algebra/분배 법칙':["There are three rows of six tiles. How many tiles do you take off if you remove two from every row?", "How many rows are in the part you moved?", "Does splitting the tiles change the total?"],
    'f-algebra/뺄셈과 나눗셈':["Where do you land if you go three steps left from 3?", "Divide the six pieces into two equal groups."],
    'f-algebra/음수를 곱하면':["The numbers on top go down by 1 at each step. What happens in the bottom row?", "What comes next if the pattern continues?"],
    'f-algebra/수직선과 실수':['From 0, take one step to the right. Where are you?','Mark the point halfway between 0 and 1.','Divide the interval from 2 to 3 into ten equal parts. Where is 2.7?'],
    'f-algebra/자연수, 정수, 유리수, 무리수':["Count the pencils left in the box one by one.", "Draw a larger box around the natural numbers.", "Look at the fraction 1/2 outside the box of integers."],
    'f-ratio':['Take the distance you walk in 5 minutes as one unit.','How far will you get if you walk for another 5 minutes at the same speed?','What shape do two tiles make when you place them side by side?','How many more tiles do you need to double the height as well?'],
    'f-func':['What do you get when you square 3?','Check whether the lower arrow also leads to 9.','Each small square covers 1 cm². How many centimeters long is one side of the tile?'],
    'f-sci':['First, find the mark labeled 1 m.','How many steps take us from the diameter of an atom to 1 m?','How many more steps take us from 1 m to the diameter of the galaxy?'],
    'f-trig':["A 2 m ramp rises at 30°. Is it also 2 m high?", "Line up the bases of the two ramps and lay one slope over the other.", "Measure straight down from each endpoint to the floor. What do you find?", "Divide the rise of each ramp by its length along the slope."],
    'f-vector':["Which way is east on this map?", "You retraced your steps. Where are you now?", "Draw the second 3 km of the walk heading north.", "Compare the turn north with the walk back along the original path."],
    'c-matter':["Can you see any grains in the seawater?", "Did evaporation turn water into salt?", "Do the groups break up as water evaporates?", "What changes when water decomposes?"],
    'f-logic':["Start with a rainy day. What must we do to follow the rule?", "Find the case where the game was canceled on a dry day.", "On both days the game went ahead. On which day was the rule broken?"],
    'f-proof':['If we pair up the dots, how many are left over in each group?','Pair up the two remaining dots in the middle.','Does the argument still work for negative odd numbers?'],
    'b-life':['Which is alive, a fire or a seed that can sprout?','Is the growth of a flame enough to tell us that fire is alive?','What do you see in this enlarged view of the inside of a seed?'],
    'f-set':["Find 4 on the lower number line. Which numbers on the upper line square to 4?", "Why do both arrows end at the same point?", "What if we restrict both inputs and outputs to nonnegative numbers?", "Zero squared is zero. Is there a unique answer in reverse?"],
    'f-induct':['How many squares are there in a staircase with four rows?','Rotate a copy half a turn and fit it against the original. How many squares are there now?','Add another row and fit the two staircases together again.','Will the same method work for any number of rows?'],
    'f-limit':['Starting at the 3-second mark, how far does the ball travel in 0.1 seconds?','What is the average speed over just 0.01 seconds starting at the same instant?','Now look at the average over 0.001 seconds.','Why does the result approach 12 as we shorten the interval h?'],
    'f-deriv':['How far did the car travel between 1 second and 2 seconds?','What is the slope of the line through the two points?','Keep the start at 1 second and move the end back to 1.5 seconds.','What happens as the end of the interval approaches 1 second?'],
    'f-chain':['How far did the balloon rise in one minute?','Suppose the temperature drops by 6.5 °C for every kilometer of altitude gained.','How much does the temperature change as the balloon rises three divisions?'],
    'f-algebra':["Look inside one box. How many loose pencils lie beside the green bundle?", "Point to what is left beside each empty space.", "Count one pair of pencils for each of the seven boxes.", "Each time you see a 7 in the equation, point to what you counted seven times."],
    'f-measure':["Put the two rods your friend has in mind side by side.", "Read the length of the longer rod using the smaller divisions.", "How do we read the length if we line up the left end with mark 2?"],
    'f-method':["We dropped the sugar cubes in at the same time. What do you see in each cup?", "Suppose someone stirred only the warm water.", "What should we hold constant to test the effect of temperature?"],
    'p-rotation':['Look down at a skater spinning with arms extended. How far are the hands from the axis of rotation?','How far does the skater turn in the same time with arms pulled in? Compare the orange arcs.','Rotational kinetic energy rose from 6 J to 15 J. Who did the work?'],
    'f-techn':['Slice the green region into thin vertical strips. What is the height of each strip?','Slice the other region horizontally. How far is it from the left edge to the curve?','Subtract the orange area from the area of the rectangle. How much is left?'],
    'p-heat':['We add ice at 0 °C to one cup and water at 0 °C to the other. Will they reach the same final temperature?','If the temperature of the melting ice stays constant, does that mean it absorbs no heat?','What happens if we replace some of the ice on the left with water at the same temperature?'],
    'f-improp':['How much heat does the water lose in the first minute?','Does tripling the time triple the heat lost?','Will the bar ever extend past the 1 kJ mark?'],
    'f-ode':['At first, the tea cools at 6 °C per minute. Will it really reach room temperature in 10 minutes?','What if we use the estimated temperature after 5 minutes to recalculate the cooling rate?','Will the orange line approach the green curve if we update the rate more often?'],
    'p-fluid':['A block of iron is fully submerged. Does the seawater it displaces weigh as much as the block?','We shape the same iron into a wide, flat-bottomed ship. How has the volume that water cannot enter changed?','The ship floats at rest. What mass of seawater would fill the space below the waterline occupied by the ship?']
  };
  function prompt(node,id,i,ko){
    const scene=ngVisual.scenes.get(id);
    const english=node.classList.contains('see-note')?scene?.notes?.[i]??notes[id]?.[i]:asks[id]?.[i]??scene?.prompts?.[i];
    const units=s=>s.replace(/(\d) (°C|cm|mm|km|m|s|g|N)(?![a-zA-Z])/g,'$1\u00a0$2');
    ko=units(ko);
    if(mode==='ko'||!english){node.textContent=ko;return}
    const en=el('span','parallel-question',units(english));en.lang='en';
    node.replaceChildren(en);
    if(mode==='both')node.append(document.createTextNode(ko));
    else{
      const b=el('button','parallel-reveal','한국어로 보기');
      b.type='button';b.onclick=()=>b.replaceWith(document.createTextNode(ko));node.append(b);
    }
  }
  const modes={ko:'한국어',both:'영어 + 한국어',en:'영어 먼저'};
  let mode=new URLSearchParams(location.search).get('lang');
  if(!Object.hasOwn(modes,mode)){
    try{mode=localStorage.getItem(key)}catch{}
    if(!Object.hasOwn(modes,mode))mode='ko';
  }
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);n.className=cls;
    if(text)n.textContent=text;
    return n;
  };
  // 긴 단원의 다른 쪽에 있는 수식까지 매번 다시 그리지 않는다.
  const norm=n=>n.textContent.replace(/\s+/g,'');
  const indexes=new Map();
  function indexFor(id){
    const saved=indexes.get(id);
    if(saved&&saved.math===window.katex)return saved.rows;
    const tmp=el('div',''),rows=new Map();
    parallelBody[id].forEach((pairs,index)=>{
      tmp.innerHTML=inline(pairs.map(p=>p[1]).join(' '));
      rows.set(norm(tmp),{pairs,index});
    });
    indexes.set(id,{math:window.katex,rows});
    return rows;
  }
  function setMode(name){
    mode=name;
    const url=new URL(location.href);
    if(url.searchParams.has('lang')){
      url.searchParams.delete('lang');
      history.replaceState(null,'',url);
    }
    try{localStorage.setItem(key,name)}catch{}
  }
  function mount(sv,c){
    const body=document.querySelector('.rd-body');
    if(!body||body.querySelector('.parallel-mode'))return;
    if(c.type==='scene'){
      window.sceneParallel?.mount(sv,c,body,{mode,modes,setMode});
      return;
    }
    const intro=c.sec==='핵심 질문'&&c.type==='text'&&parallelText[sv.id];
    const segments=[];
    if(intro){
      const copy=body.querySelector(':scope > .md');
      if(!copy)return;
      segments.push({pairs:intro,node:copy,original:copy});
    }else if(parallelBody[sv.id]){
      const complete=['f-algebra','f-measure','f-method','f-ratio','f-proof','f-func','f-sci','f-trig','f-vector','c-matter','f-logic','b-life','f-set','f-induct','f-limit','e-sphere','f-deriv'].includes(sv.id);
      if(!complete){
        if(c.sec!=='원리')return;
        // A repeated sentence later on must not switch on a partial translation.
        const lastCheck=1;
        const passed=readChunks(sv).slice(0,sv.reader.i).filter(x=>x.type==='check').length;
        if(passed>=lastCheck)return;
      }
      // Keep the language disclosure outside the video link.
      if(complete)for(const why of body.querySelectorAll('.g-link a .g-lk-w')){
        why.closest('.g-link').after(why);
      }
      const rows=indexFor(sv.id);
      const selector='.md p,figure.graph figcaption'+(complete?',.g-lk-w,.md th,.md td,.md .math-block,.md li:not(.mis),.md .mis-x,.md .mis-o':'');
      for(const node of body.querySelectorAll(selector)){
        if(node.closest('.see'))continue;
        const badge=node.querySelector(':scope > .mis-k');
        const credit=node.querySelector(':scope > .g-credit');
        const key=norm(node).slice(badge?norm(badge).length:0,credit?-norm(credit).length:undefined);
        const match=rows.get(key);
        if(match)segments.push({...match,node,original:node,badge,credit});
      }
    }
    if(!segments.length)return;
    const group=el('div','parallel-mode');
    group.setAttribute('role','group');
    group.setAttribute('aria-label','본문 읽는 방법');
    const buttons=Object.entries(modes).map(([name,text])=>{
      const b=el('button','',text);
      b.type='button';b.dataset.lang=name;
      b.onclick=()=>{
        if(mode===name)return;
        setMode(name);
        render();
        const panel=body.querySelector('.see');
        panel?.stages.translate();
      };
      group.append(b);return b;
    });
    function render(){
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.lang===mode));
      for(const segment of segments){
        const {pairs,index,node,original}=segment;
        if(mode==='ko'){
          if(node!==original)node.replaceWith(original);
          segment.node=original;
          continue;
        }
        const tag=original.matches('figcaption,li,th,td')?original.localName:'div';
        const copy=el(tag,intro?'md parallel-copy':'parallel-segment');
        if(segment.badge){
          copy.classList.add(...original.classList);
          copy.append(segment.badge.cloneNode(true));
        }
        if(!intro)copy.dataset.pairIndex=index;
        const lines=pairs.map(([english,korean])=>{
          const row=el('div','parallel-pair');
          const en=el('p','parallel-en'),ko=el('p','parallel-ko');
          en.lang='en';en.innerHTML=inline(english.replace(/(\d) (°C|cm|mm|kJ|g)\b/g,'$1\u00a0$2'));
          for(const ref of en.querySelectorAll('.xref.xnum'))ref.textContent='Unit '+NODE[ref.dataset.id].no;
          ko.lang='ko';ko.innerHTML=inline(korean.replace(/(\d) (°C|cm|mm)/g,'$1\u00a0$2'));
          row.append(en);
          if(mode==='both')row.append(ko);
          else{
            const d=el('details','parallel-hint');
            d.append(el('summary','','한국어로 보기'),ko);
            d.ontoggle=()=>{if(d.open)fitMath()};
            row.append(d);
          }
          return row;
        });
        copy.append(...lines);
        if(segment.credit)copy.append(segment.credit.cloneNode(true));
        node.replaceWith(copy);
        segment.node=copy;
      }
      fitMath();
    }
    body.prepend(group);render();
  }
  return {mount,prompt};
})();
