// 2·3번 실습의 본문과 조작에 따라 달라지는 질문 및 피드백.
window.sceneParallel=(()=>{
  const lines=new Map([
    ["눈금 0이 지워진 자로도 길이를 잴 수 있을까?",
     "Can you measure length if the zero mark is missing?"],
    ["오래 쓰던 자를 꺼냈더니 눈금 0이 지워졌어. 막대의 왼쪽 끝을 눈금 2에 맞추니 오른쪽 끝이 눈금 7에 와. 막대는 자의 몇 칸을 차지할까?",
     "The zero mark on your old ruler has worn off. When the rod’s left end is at 2, the right end is at 7. How many intervals does the rod span?"],
    ["처음에는 눈금 2에서 7까지였지. 2에서 3까지가 한 칸이야. 거기서 7까지 가려면 몇 칸을 더 가야 할까? 먼저 세어 보고 길이 확인 버튼을 눌러 봐.",
     "Start at 2 and end at 7. From 2 to 3 is one interval. How many more intervals take you to 7? Count first, then tap **길이 확인** to check."],
    ["네 칸을 더 가면 돼. 처음 한 칸까지 합치면 다섯 칸이야. 양 끝을 포함해 눈금선은 여섯 개지만 그 사이는 다섯 칸이지.",
     "Four more. Including the first interval, that makes five. Count both endpoints and you get six marks, but only five intervals between them."],
    ["그림을 보지 못한 친구에게 전화로 이 막대만큼 긴 선을 그려 달라고 해 보자. “다섯 칸만큼 그으면 돼.” 친구는 모눈종이에 다섯 칸짜리 선을 그었어. 그 선은 막대와 길이가 같을까?",
     "Call a friend who can’t see the picture. Ask for a line as long as the rod. “Just make it five intervals long.” Your friend draws a line across five squares on graph paper. Is it as long as the rod?"],
    ["막대를 처음처럼 눈금 2에 맞춰 놓고, 그 아래에 친구가 그은 선을 나란히 놓았어. 왼쪽 끝은 맞췄는데 오른쪽 끝은 어때? 모눈을 어떻게 바꾸면 양쪽 끝이 모두 맞을까?",
     "The rod starts at 2 again. Your friend’s line lies just below it. The left ends line up. What about the right ends? How would you change the grid to make both ends line up?"],
    ["모눈 한 칸의 너비를 바꿔 봐.",
     "Change the width of a grid square."],
    ["둘 다 다섯 칸을 셌는데도 길이가 달라질 수 있어. 그러니 친구에게는 한 칸이 얼마나 긴지도 알려 줘야 해.",
     "You both counted five intervals, yet the lengths can differ. You also need to tell your friend **how long each interval is**."],
    ["이 자의 한 칸은 1센티미터야. 센티미터는 줄여서 cm라고 써. 그러니까 이번에는 이렇게 말해 보자. “자로 5 cm 길이의 선을 그어 줘.”",
     "Each interval on this ruler measures 1 centimeter, abbreviated cm. This time say, “Use a ruler to draw a line **5 cm** long.”"],
    ["위의 자로 돌아가서 처음으로 버튼을 눌러 봐. 막대는 가만히 두고 자만 왼쪽으로 밀어 보자. 막대 왼쪽 끝에 눈금 4가 오면 오른쪽 끝에는 어떤 눈금이 올까?",
     "Return to the ruler above and tap **처음으로** to reset it. Keep the rod still and slide the ruler to the left. When the left end lines up with 4, what mark is at the right end?"],
    ["오른쪽 끝에는 눈금 9가 와. 자에서 오른쪽으로 한 칸 갈 때마다 눈금에 적힌 수가 1씩 커지니까, 4에서 9까지 간 칸 수는 9 − 4 = 5야. 처음에도 7 − 2 = 5였지. 자를 옮기면 양 끝의 눈금은 달라져도 두 눈금값의 차이는 그대로야.",
     "The right end is at 9. The numbers increase by 1 per interval to the right, so from 4 to 9 there are 9 − 4 = 5 intervals. Initially we had 7 − 2 = 5. Slide the ruler and the readings change, but **the difference between them** stays the same."],
    ["혼자 확인하기. 이번엔 같은 막대의 왼쪽 끝을 눈금 3에 맞췄어. 오른쪽 끝은 어느 눈금에 맞을까? 친구가 “오른쪽 끝에 적힌 숫자만 보면 길이를 알 수 있잖아”라고 해. 이 막대를 예로 들어 친구에게 설명해 봐.",
     "**Try it yourself.** Place the same rod’s left end at 3. Where is the right end? Your friend says, “Just read the number at the right end to get the length.” Use the rod to explain your answer."],
    ["푼 뒤 확인",
     "Check your answer"],
    ["눈금 3에서 오른쪽으로 다섯 칸을 가면 눈금 8이야. 친구 말대로 8 cm가 되려면 막대가 눈금 0에서 시작해야 해. 막대는 눈금 3에서 시작하니까 앞의 3 cm를 빼야 해. 그래서 막대의 길이는 8 cm − 3 cm = 5 cm야.",
     "Five intervals to the right of 3 take us to 8. The rod would measure 8 cm if it started at 0. Since it starts at 3, subtract the first 3 cm. Its length is 8 cm − 3 cm = 5 cm."],
    ["막대 끝이 두 눈금 사이에 걸리면 어떨까? 그때도 양 끝에서 읽은 값의 차이를 구하면 돼. 그런데 두 눈금 사이의 어디쯤인지 읽기는 쉽지 않겠지. 눈금이 더 촘촘한 자를 쓰면 무엇을 더 알 수 있을까?",
     "**What if an end falls between two marks?** Still take the difference between the readings at the two ends. But judging just where the end falls can be difficult. What else could you learn using a ruler with more closely spaced marks?"],
    ["친구도 자를 꺼내서 5 cm 길이의 선을 그었어. 그런데 친구가 센 칸 수는 우리와 달랐대. 어떻게 된 걸까?",
     "Your friend used a ruler to draw a line 5 cm long but counted a different number of intervals. How could that happen?"],
    ["같은 막대인데 왜 5가 50이 될까?",
     "Why does 5 become 50 for the same rod?"],
    ["아까 통화한 친구가 자로 선을 긋더니 이렇게 말해. “5 cm면 내 자로는 쉰 칸인데?”",
     "After drawing the line, your friend says, “On my ruler, 5 cm is fifty intervals!”"],
    ["우리는 다섯 칸을 셌지. 둘 다 제대로 쟀다면 어느 자의 눈금이 더 촘촘할까?",
     "We counted five. If both measurements are right, whose ruler has more closely spaced marks?"],
    ["자를 짚어 봐. 작은 칸을 몇 개 채우면 막대 끝에 닿을까?",
     "Trace the ruler. How many small intervals will take you to the end of the rod?"],
    ["막대 전체 길이를 어느 단위로 바꿔 볼까?",
     "Which unit will you use for the whole rod?"],
    ["친구의 자에서 눈금 20부터 30까지 가려면 +1칸 버튼을 몇 번 눌러야 할까? 이미 몇 칸 채웠다면 다시 세기를 누르고 해 봐.",
     "How many taps on **+1칸** will take you from 20 to 30 on your friend’s ruler? If you’ve started counting, tap **다시 세기** to start over."],
    ["양 끝을 포함해 눈금선은 열한 개지만 그 사이에는 열 칸이 있어. 밀리미터(millimetre, mm)는 1 cm를 똑같이 열 칸으로 나눴을 때 한 칸의 길이야. 그러니까 1 cm와 10 mm는 같은 길이야.",
     "Including the endpoints, there are eleven marks but ten intervals. A **millimeter** (mm) is one of ten equal intervals in 1 cm. So 1 cm equals 10 mm."],
    ["친구의 자가 더 촘촘하니까 같은 길이에 더 많은 칸이 들어가. 큰 칸 다섯 개를 작은 칸으로 채우면 5 × 10 = 50칸이야. 자에서 막대의 오른쪽 끝은 70 mm에 닿는데 길이는 왜 70 mm가 아닐까?",
     "Your friend’s ruler has closer marks, so more intervals fit in the same length. Five large intervals hold 5 × 10 = 50 small ones. The rod’s right end is at 70 mm. Why isn’t the length 70 mm?"],
    ["왼쪽 끝이 눈금 20에 있으니까 앞의 20 mm를 빼야 해. 70 mm − 20 mm = 50 mm야. 거꾸로 작은 칸 쉰 개를 열 개씩 묶으면 큰 칸 다섯 개가 되지.",
     "The left end is at 20, so subtract the first 20 mm. We get 70 mm − 20 mm = 50 mm. Conversely, group fifty small intervals in tens to get five large intervals."],
    ["어느 쪽을 위에 놓을까?",
     "Which unit goes on top?"],
    ["이번에는 자를 보지 않고 5 cm를 mm로 바꿔 보자. 방금 그림에서 한 일을 차례로 식에 옮기면 돼.",
     "Convert 5 cm to mm without looking at the ruler. Translate what we just did in the picture into an equation, step by step."],
    ["먼저 5 cm를 1 cm로 나누면 큰 칸이 몇 개인지 알 수 있어. 다섯 칸이지. 그다음 한 칸의 길이인 10 mm에 5를 곱하면 50 mm야.",
     "Divide 5 cm by 1 cm to count large intervals. There are five. Multiply the length of each, 10 mm, by 5 to get 50 mm."],
    ["이 두 계산을 분수 하나로 묶을 수 있어. 분수의 가로줄은 위의 수를 아래의 수로 나눈다는 뜻이야. 위에 쓰는 수를 분자, 아래에 쓰는 수를 분모라고 해. 1 cm로 나누고 10 mm를 곱하려면 아래에 1 cm를, 위에 10 mm를 쓰면 돼.",
     "Combine the two steps in one fraction. The fraction bar means divide the top number, the numerator, by the bottom number, the denominator. To divide by 1 cm and multiply by 10 mm, put 1 cm on the bottom and 10 mm on top."],
    ["그런데 10 mm와 1 cm는 같은 길이잖아. 0이 아닌 길이를 그와 같은 길이로 나누면 값은 1이야. 그러니 이 분수를 곱해도 막대의 길이는 그대로야.",
     "But 10 mm and 1 cm are the same length. **Dividing a nonzero length by an equal length gives 1.** Multiplying by this fraction leaves the rod’s length unchanged."],
    ["식에서 5 cm를 1 cm로 나눈 자리를 봐. 1 cm짜리 칸이 다섯 개니까 5만 남아. 이렇게 분자와 분모에서 같은 단위가 약분되는 걸 두고 단위가 소거된다고 해. 여기에 10 mm를 곱하니 길이를 mm로 나타낼 수 있지.",
     "Where we divide 5 cm by 1 cm, only the number 5 remains, counting intervals of 1 cm. The same unit in numerator and denominator **cancels**. Multiply by 10 mm to express the length in mm."],
    ["환산 인자(換算因子, conversion factor)는 단위를 바꿀 때 곱하는 수야. 길이를 환산할 때는 0이 아닌 길이 하나를 서로 다른 두 단위로 나타내고, 하나를 다른 하나로 나눠. 이렇게 만든 환산 인자의 값은 언제나 1이야.",
     "A **conversion factor** is a multiplier used to change units. Express a nonzero length in two units and divide one expression by the other. The resulting factor always equals 1."],
    ["분수를 뒤집은 1 cm10 mm도 값은 1이야. 그럼 언제 뒤집어서 쓸까? 50 mm를 다시 cm로 바꿀 때야. 이번에는 10 mm씩 몇 묶음인지 세어야 하니까 10 mm로 나누고, 한 묶음의 길이인 1 cm를 곱해. 이렇게 처음에 쓴 단위를 분모에, 바꾸려는 단위를 분자에 놓으면 돼.",
     "The reciprocal (1 cm)/(10 mm) also equals 1. When would we use it? To convert 50 mm back to cm. Divide by 10 mm to count groups, then multiply by the length of one group, 1 cm. Put the **original unit in the denominator and the desired unit in the numerator**."],
    ["혼자 확인하기",
     "Try it yourself"],
    ["다른 막대를 자에 대 보니 왼쪽 끝은 눈금 30에, 오른쪽 끝은 눈금 70에 맞았어. 이번 자는 한 칸이 1 mm야.",
     "Another rod extends from mark 30 to mark 70. Each interval on this ruler measures 1 mm."],
    ["막대의 길이를 mm로 구해 봐. 같은 길이를 cm로 쓰면 숫자가 더 커질까, 더 작아질까? 예상해 본 뒤 환산 인자를 곱하는 식을 써 봐. 곱한 분수의 값이 왜 1인지, 어떤 단위가 소거되고 어떤 단위가 남는지도 설명해 봐.",
     "Find the length in mm. Will the number grow or shrink if you use cm? Predict, then write an equation using a conversion factor. Explain why the fraction equals 1, which unit cancels, and which remains."],
    ["70 mm − 30 mm = 40 mm야. 1 cm가 1 mm보다 길어서 같은 길이를 채우는 데 필요한 칸 수는 줄어들겠지.",
     "We get 70 mm − 30 mm = 40 mm. Since 1 cm is longer than 1 mm, fewer intervals will span the same length."],
    ["10 mm짜리 묶음이 네 개라서 mm가 소거된 자리에 4가 남아. 여기에 한 묶음의 길이인 1 cm를 곱하면 4 cm야. 분자의 1 cm와 분모의 10 mm는 같은 길이니까 분수의 값은 1이지.",
     "We have four groups of 10 mm. When mm cancels, the number 4 remains. Multiply by 1 cm per group to get 4 cm. The fraction equals 1 because 1 cm in the numerator equals 10 mm in the denominator."],
    ["혹시 400 cm가 나왔어? 그럼 40 mm에 10을 곱한 자리를 봐. (10 mm)/(1 cm)를 곱했다면 분자에는 mm가 두 번, 분모에는 cm가 한 번 들어가. 이대로는 mm가 지워지지 않아. 숫자 옆에 단위를 계속 써 두면 이렇게 분수를 거꾸로 곱한 걸 찾아낼 수 있어.",
     "Did you get 400 cm? Look at the step where you multiplied 40 mm by 10. Multiplying by (10 mm)/(1 cm) gives two factors of mm in the numerator and one of cm in the denominator. No mm cancels. Writing units beside the numbers helps you spot an upside-down factor."],
    ["어제 잰 길이를 5 cm라고 적어 뒀어. 오늘 그 옆에 50 mm라고 쓰면 어제보다 더 작은 차이까지 알아낸 셈일까?",
     "**Yesterday you recorded 5 cm.** If you add “50 mm” beside it today, have you learned to distinguish any smaller differences than yesterday?"],
    ["단위만 바꿔 적어서는 어제 보지 못한 걸 알아낼 수 없어. 가령 다른 막대의 왼쪽 끝을 눈금 0에 맞췄더니 오른쪽 끝이 5 cm와 6 cm 사이에 걸쳤다고 해 보자. 친구의 자로 다시 재면 그 끝이 52 mm에 닿는지, 53 mm에 닿는지도 살펴볼 수 있지.",
     "Changing units can’t reveal what you missed yesterday. Suppose another rod starts at 0 and ends between 5 cm and 6 cm. **Measuring again** with your friend’s ruler might tell you whether the end lines up with 52 mm or 53 mm."],
    ["5 cm를 50 mm로 고쳐 적는 일과 더 촘촘한 자로 다시 재는 일은 어떻게 다를까?",
     "How does rewriting 5 cm as 50 mm differ from measuring again with a finer ruler?"],
    ["여덟 조각으로 나누면 겉넓이도 여덟 배일까?",
     "Will eight pieces have eight times the surface area?"],
    ["앞에서 자의 눈금을 더 잘게 나눠도 막대의 길이는 그대로였어. 이번엔 눈금 대신 물체를 나눠 보자. 작은 블록 여덟 개를 빈틈없이 붙였다가 하나씩 떼어 놓으면, 같은 양의 페인트로 겉을 다 칠할 수 있을까?",
     "Finer markings didn’t change the rod’s length. Now divide the object itself. **Fit eight small blocks together without gaps, then separate them. Will the same amount of paint cover the outside in both cases?**"],
    ["블록은 여섯 면이 모두 똑같은 정사각형인 정육면체야. 한 변이 1 cm라서 면 하나의 넓이는 1 cm²(제곱센티미터), 블록 하나가 차지하는 부피는 1 cm³(세제곱센티미터)야.",
     "Each block is a **cube** with six identical square faces. Its edges measure 1 cm, so each face has area 1 cm² (one square centimeter), and each block occupies 1 cm³ (one cubic centimeter)."],
    ["어느 면에 페인트가 닿을까?",
     "Which faces can the paint reach?"],
    ["여덟 개를 가로, 세로, 높이로 두 개씩 붙였어. 페인트는 밑면과 벌어진 틈 안쪽까지 고르게 칠할 수 있지만, 딱 붙은 면 사이로는 들어가지 않아. 매번 칠하지 않은 블록으로 시작해. 먼저 위층만 들어 올리면 칠할 넓이가 얼마나 늘지 예상해 봐.",
     "Arrange the eight blocks two across, two deep, and two high. Paint can reach the bottom and any open gaps, but it cannot get between touching faces. Start with unpainted blocks each time. How much extra area will you expose by lifting just the top layer?"],
    ["위층을 들자 왜 두 면이 생길까?",
     "Why does lifting a layer expose two surfaces?"],
    ["처음에는 큰 정육면체 한 면에 작은 정사각형이 네 개씩 있어. 밑면까지 여섯 면이니 6 × 4 = 24 cm²를 칠하면 돼.",
     "Each face of the large cube has four squares. Including the bottom, we have six faces to paint, or **6 × 4 = 24 cm²**."],
    ["위층을 들어 올리면 아래층 윗면 네 칸이 보여. 위층을 뒤집어 보면 그 바닥에도 네 칸이 있어. 서로 맞닿던 한 쌍이 떨어질 때마다 두 칸을 더 칠해야 해. 그래서 24 + 4 + 4 = 32 cm²야.",
     "Lift the top layer and you see four squares on top of the bottom layer. Turn over the top layer and there are four more underneath. Each pair of touching faces adds **two squares** when separated. That gives 24 + 4 + 4 = **32 cm²**."],
    ["모두 떼어 놓은 뒤 두 가지 방법으로 검산하기",
     "Check two ways after separating all the blocks"],
    ["두 층을 각각 좌우로 벌리면 층마다 두 쌍씩, 모두 네 쌍이 떨어져. 여덟 칸이 더 드러나서 40 cm²야. 마지막으로 남은 네 쌍을 앞뒤로 떼면 여덟 칸이 또 드러나서 48 cm²가 돼.",
     "Pull each layer apart sideways. Two pairs separate per layer, four in all. Eight more squares appear, giving 40 cm². Separate the last four pairs front to back to expose eight more squares, giving **48 cm²**."],
    ["처음부터 따로 놓인 작은 블록을 세어도 돼. 여덟 개에 여섯 면씩이니 8 × 6 = 48 cm²야. 블록을 여덟 조각으로 나눠도 칠할 넓이는 처음의 두 배야. 같은 두께로 칠하려면 페인트도 두 배가 필요해.",
     "Or count all the small cubes separately. Eight blocks times six faces gives 8 × 6 = 48 cm². Dividing the cube into eight pieces only **doubles** the area to paint. A coat of the same thickness takes twice as much paint."],
    ["겉넓이가 늘면 부피도 늘까?",
     "Does a larger surface mean a larger volume?"],
    ["블록 하나가 차지하는 부피는 1 cm³야. 여덟 개를 어떻게 벌려 놓아도 블록 자체의 부피를 더하면 8 cm³야. 사이에 들어온 공기는 세지 않아.",
     "Each block occupies 1 cm³. However far apart we move them, the eight blocks themselves occupy 8 cm³ in all. We don’t count the air between them."],
    ["재료 1 cm³마다 바깥과 닿는 면이 평균적으로 얼마나 되는지 보자. 처음에는 24를 8로 나눠 3 cm², 다 떼면 48을 8로 나눠 6 cm²야. 겉넓이를 표면적이라고도 해. 이렇게 표면적을 부피로 나눈 값을 표면적 대 부피 비라고 해.",
     "How much area faces the surroundings per 1 cm³ of material? Initially, 24 divided by 8 gives **3 cm²**. After separation, 48 divided by 8 gives **6 cm²**. Dividing the exposed surface area by the volume gives the **surface-area-to-volume ratio**."],
    ["왜 교과서에서는 단위를 1/cm로 쓸까?",
     "Why do textbooks give the unit as 1/cm?"],
    ["밑면이 1 cm²이고 높이가 1 cm인 블록의 부피가 1 cm³였지. 그래서 cm³를 cm² × cm로 풀어 쓸 수 있어. 넓이 단위를 부피 단위로 나눌 때 위아래에 있는 cm²가 소거돼. cm² ÷ (cm² × cm) = 1/cm야. 그래서 처음의 비를 3/cm라고도 써. 재료 1 cm³당 바깥과 맞닿은 넓이가 3 cm²라는 뜻이야.",
     "A block with base area 1 cm² and height 1 cm occupies 1 cm³. Write cm³ as cm² × cm. Divide area by volume and cm² cancels, leaving cm² ÷ (cm² × cm) = 1/cm. We can write the original ratio as 3/cm, meaning 3 cm² of exposed surface per 1 cm³ of material."],
    ["같은 블록 27개를 가로, 세로, 높이로 세 개씩 쌓았어. 이번에는 층과 층 사이만 벌려서, 아홉 개가 붙어 있는 판 세 장을 만들었어. 위판, 가운데판, 아래판에서 각각 몇 칸이 새로 드러날까? 처음보다 몇 cm²를 더 칠해야 할까?",
     "Stack 27 blocks three across, three deep, and three high. Separate only the layers, leaving three slabs of nine blocks each. How many new squares appear on the top, middle, and bottom slabs? How many extra cm² need painting?"],
    ["블록 자체의 총부피는 얼마일까? 재료 1 cm³당 칠할 넓이가 처음보다 커졌는지, 작아졌는지, 그대로인지 나눗셈 없이 설명해 봐.",
     "What’s the total volume of the blocks alone? Without dividing, explain whether the area to paint per 1 cm³ of material increases, decreases, or stays the same."],
    ["판을 하나씩 세어 확인하기",
     "Check one slab at a time"],
    ["위판은 바닥 아홉 칸, 가운데판은 위아래 열여덟 칸, 아래판은 윗면 아홉 칸이 새로 드러나. 9 + 18 + 9 = 36 cm²가 더 필요해. 틈마다 한쪽만 세면 반대편 열여덟 칸을 놓쳐.",
     "The top slab exposes nine squares underneath, the middle slab eighteen above and below, and the bottom slab nine on top. The extra area is 9 + 18 + 9 = **36 cm²**. Counting only one side of each gap would miss eighteen squares."],
    ["처음 겉넓이는 6 × 9 = 54 cm²야. 판 한 장의 위아래는 18 cm², 옆면은 세 칸씩 네 줄이라 12 cm²야. 세 장이면 30 × 3 = 90 cm²야. 90 − 54 = 36 cm²로 같은 답이 나와.",
     "The original surface area is 6 × 9 = 54 cm². Each slab has 18 cm² on top and bottom and four rows of three squares on the sides, giving another 12 cm². Three slabs give 30 × 3 = 90 cm². The difference is again 90 − 54 = 36 cm²."],
    ["블록은 여전히 27개라서 총부피는 27 cm³야. 같은 부피에 칠할 넓이가 늘었으니 1 cm³당 칠할 넓이도 커졌어.",
     "We still have 27 blocks, so the total volume is 27 cm³. More area needs painting for the same volume, so the area per 1 cm³ increases."],
    ["캠벨의 그림으로 한 걸음 더 · 125개를 떼면 몇 배일까?",
     "Going further with Campbell. What happens with 125 blocks?"],
    ["한 변이 1 cm인 블록을 가로, 세로, 높이로 다섯 개씩 붙였어. 모두 떼어 놓으면 겉넓이는 몇 배가 될까? 아래에서 한 줄에 놓는 블록 수를 2개에서 5개까지 늘려 봐. 매번 같은 수의 블록을 붙였을 때와 떼었을 때를 비교하는 거야.",
     "Arrange blocks with 1 cm edges five across, five deep, and five high. By what factor will the surface area increase when we separate them all? Increase the number per row from 2 to 5 below. Each time, compare **the same number of blocks joined and separated**."],
    ["큰 블록의 윗면에 보이는 칸 수는 한 층에 든 블록 수와 같아. 모두 떼어 놓으면 밑에 숨어 있던 층의 윗면도 전부 칠할 수 있어. 다섯 층이면 위를 향한 면이 다섯 배야. 나머지 다섯 방향에서도 마찬가지니까 겉넓이도 다섯 배지.",
     "The squares visible on top of the big cube equal the number of blocks in one layer. Separate the blocks and you can also paint the tops of every hidden layer. With five layers, the upward-facing area increases fivefold. The same holds for the other five directions, so the total surface area increases fivefold."],
    ["캠벨 7장 그림 7.7에서 가운데와 오른쪽을 비교해 봐. 양쪽의 총부피는 같은데 한쪽에서 물질이 드나들 수 있는 면이 더 넓어. 세포의 크기를 이야기할 때도 이 차이가 중요해져.",
     "Compare the middle and right parts of Figure 7.7 in Chapter 7 of Campbell. The total volumes match, yet one arrangement exposes a larger area for substances to enter or leave. We’ll need that distinction when we study cell size."],
    ["다음에 다시 만날 질문",
     "A question we’ll revisit"],
    ["각설탕을 잘게 부쉈는데 가루가 바닥에 뭉쳐 있다면, 새로 생긴 면에 물이 전부 닿을까? 과학적 탐구에서 각설탕 실험을 설계할 때 새로 드러난 면과 물이 실제로 닿는 면을 다시 생각해 보자.",
     "If crushed sugar clumps on the bottom, can water reach all the new surfaces? When we design the sugar experiment in Scientific Inquiry, remember the difference between **newly exposed surfaces** and **surfaces the water actually touches**."],
    ["한 변은 cm, 한 면의 넓이는 cm², 블록의 부피는 cm³로 썼지. 이제 길이의 단위 하나에서 어떻게 다른 단위들이 생기는지 살펴보자.",
     "We used cm for an edge, cm² for a face, and cm³ for the block’s volume. Let’s see how other units arise from a single unit of length."],
    ["사진 한 장이 더 생기면 무엇을 고쳐야 할까?",
     "What changes when we get one more photo?"],
    ["모의 연구 01 · 관찰과 추론",
     "**Investigation 01 · Observation and inference**"],
    ["책상에 자를 고정하고 구슬을 그 옆에서 직선으로 굴렸어. 오른쪽이 양의 방향이야. 카메라는 구슬의 중심이 어느 눈금에 있는지 찍었어. 여기서는 눈금값을 정확히 읽을 수 있다고 하자.",
     "Fix a ruler to a desk and roll a marble in a straight line beside it. Take right as positive. The camera records the ruler mark at the center of the marble. Assume we can read positions exactly."],
    ["처음 자리에서 어느 쪽으로 얼마나 옮겨 갔는지가 변위야. 오른쪽이면 +, 왼쪽이면 −를 붙여. 이동 거리는 구슬이 지나온 길을 따라 잰 길이야. 도중에 돌아섰다면 되짚어 온 길까지 세야 해.",
     "**Displacement** tells us how far and in which direction the marble ends up from its starting point. Use + for right and − for left. **Distance traveled** measures the entire path, including any stretches the marble retraces."],
    ["사진 두 장만 보고 변위와 가능한 가장 짧은 이동 거리를 각각 구해 봐. 구슬이 도중에 어디까지 갔는지는 아직 몰라.",
     "Use only the two photos to find the displacement and the shortest possible distance traveled. We don’t yet know how far the marble went in between."],
    ["두 사진으로 내린 판단을 확인하기",
     "Check your judgment from two photos"],
    ["처음보다 오른쪽으로 2 cm 떨어진 곳에 도착했으니 변위는 +2 cm야. 2에서 4로 가려면 적어도 두 칸은 지나야 해. 곧장 갔다면 딱 2 cm지만 3까지 갔다가 2로 돌아온 뒤 4까지 갔다면 4 cm야. 두 사진은 두 경우에 똑같이 찍혀.",
     "The marble ends 2 cm to the right of where it started, so its displacement is **+2 cm**. From 2 to 4 it must cross at least two intervals. Going straight there takes 2 cm. Going to 3, back to 2, then to 4 takes 4 cm. Both paths give the same two photos."],
    ["처음과 마지막 사이에 찍힌 사진 열기",
     "Reveal the photo taken between the first and last"],
    ["처음에 적은 두 줄을 다시 봐. 어느 줄을 그대로 두고 어느 줄을 고치겠어? 세 사진에 모두 맞으면서 이동 거리가 다른 두 경로를 그려 봐.",
     "Revisit your two answers. Which would you keep and which would you change? Draw two paths that fit all three photos but have different lengths."],
    ["두 경로를 그린 뒤 비교하기",
     "Compare after drawing both paths"],
    ["변위는 여전히 +2 cm야. 그런데 2에서 6까지 가는 데 적어도 네 칸, 6에서 4까지 돌아오는 데 적어도 두 칸이 필요해. 이제 적어도 6 cm라고 할 수 있어.",
     "The displacement is still **+2 cm**. But the marble must cover at least four intervals from 2 to 6 and at least two from 6 back to 4. The distance is now **at least 6 cm**."],
    ["아래에서 화살표 하나는 도중에 되돌아가지 않은 구간이야. 굵은 수가 사진에 찍힌 위치야.",
     "Each arrow below marks a stretch with no reversal. Bold numbers give the photographed positions."],
    ["가설 A 2 → 6 → 4 총 4 + 2 = 6 cm",
     "Hypothesis A   **2** → **6** → **4**   Total 4 + 2 = **6 cm**"],
    ["가설 B 2 → 7 → 6 → 4 총 5 + 1 + 2 = 8 cm",
     "Hypothesis B   **2** → 7 → **6** → **4**   Total 5 + 1 + 2 = **8 cm**"],
    ["B에서는 6을 두 번 지나. 두 번째로 6을 지날 때 사진이 찍혔다고 본 거야. 이 두 가설을 가려내려면 첫 사진과 중간 사진 사이에 무엇을 확인하면 좋을까? 각 가설이 맞다면 어떤 기록이 남을지 먼저 말해 봐.",
     "In B the marble passes 6 twice. We suppose the camera caught it the second time. What could we check between the first and middle photos to distinguish these hypotheses? Predict what each would leave on record."],
    ["추가 기록으로 가설 시험하기",
     "Test the hypotheses with another observation"],
    ["6 cm 눈금 오른쪽으로 구슬의 중심이 넘어갈 때마다 빠짐없이 기록하는 장치를 생각해 보자. 첫 사진부터 중간 사진까지 A라면 넘어간 기록이 없어야 하고, B라면 있어야 해.",
     "Imagine a device that records every time the marble’s center crosses the 6 cm mark to the right. Between the first and middle photos, A predicts no crossing, while B predicts a crossing."],
    ["기록이 한 번 남았어. 어느 가설을 지울 수 있을까? 이제 이동 거리가 정확히 8 cm라고 써도 될까?",
     "**The device recorded one crossing.** Which hypothesis can we rule out? Can we now say the distance was exactly 8 cm?"],
    ["결론을 고쳐 쓰기",
     "Revise your conclusion"],
    ["A는 지워야 해. B는 기록과 맞아. 그런데 2 → 8 → 6 → 4로 가도 오른쪽으로 넘어간 기록이 한 번 남아. 이때는 6 + 2 + 2 = 10 cm를 굴러. 반대로 6과 7의 딱 중간까지만 갔다 돌아오면 어떨까? 반 칸 더 갔다가 반 칸 돌아오니 6 cm에 1 cm만 더한 7 cm야. 우리가 생각한 두 가설 밖에도 가능한 길이 있었어.",
     "Rule out A. B fits, but **2 → 8 → 6 → 4** also gives one crossing to the right, with a distance of 6 + 2 + 2 = 10 cm. What if the marble turned halfway between 6 and 7? Half an interval out and half back would add just 1 cm to 6 cm, giving 7 cm. There are possibilities beyond our two hypotheses."],
    ["그래서 연구 노트에 이렇게 적을 수 있어. “변위는 +2 cm다. 구슬이 6 cm 눈금을 넘어갔다가 돌아왔으므로 이동 거리는 6 cm보다 길다. 얼마나 더 갔는지는 아직 모른다.”",
     "We could write in our notebook, “The displacement is +2 cm. The marble passed the 6 cm mark and came back, so it traveled more than 6 cm. We don’t yet know how much farther.”"],
    ["이번에는 다른 실험을 생각해 보자. 눈금 6을 넘었는지 기록하는 장치 대신, 구슬이 방향을 바꿀 때마다 빠짐없이 사진을 찍는 카메라를 썼어. 출발과 도착 사진 사이에 딱 한 장, 눈금 6에서 돌아서는 사진만 남았다면 이동 거리는 정확히 6 cm야. 같은 세 위치를 읽어도 언제 사진을 찍었는지에 따라 결론이 달라져.",
     "Try a **different experiment**. Replace the crossing detector with a camera that photographs every reversal. If the only photo between start and finish shows the marble turning at 6, the distance is exactly 6 cm. The same three positions can lead to different conclusions depending on **when the photos were taken**."],
    ["다른 구슬을 찍었어. 차례로 7 cm, 3 cm, 7 cm가 찍혔어. 친구가 “처음 자리로 돌아왔으니까 움직이지 않았을 수도 있겠네”라고 해. 어떤 사진을 근거로 뭐라고 답하겠어? 변위와 가장 짧은 이동 거리를 구하고, 그보다 더 움직였을 수도 있는 경로를 하나 만들어 봐.",
     "Photos of another marble show **7 cm, 3 cm, 7 cm** in order. A friend says, “It ended where it started. Maybe it never moved.” Which photo would you use to reply, and what would you say? Find the displacement and minimum distance. Give a possible longer path."],
    ["내 경로를 그린 뒤 새 기록 열기",
     "Draw your path, then reveal a new observation"],
    ["첫 사진과 가운데 사진 사이에 구슬의 중심이 3 cm 눈금을 왼쪽으로 한 번 넘어갔어. 친구가 이번엔 “그럼 2 cm까지 갔다가 돌아왔구나. 총 10 cm네”라고 말해. 친구의 설명이 기록과 맞는지 확인해 봐. 새 기록에도 맞으면서 총 이동 거리가 다른 경로를 하나 그려 봐. 두 경로를 가려낼 기록도 하나 제안해 봐.",
     "Between the first and middle photos, the center crossed the 3 cm mark once to the left. Your friend says, “It went to 2 cm and back, then. That makes 10 cm.” Does this fit the records? Draw another path of a different length that also fits. Propose one observation that could distinguish the paths."],
    ["두 판단을 모두 마친 뒤 확인",
     "Check after making both judgments"],
    ["세 사진만 보면 가운데 사진에서 3에 있었으니 가만히 있을 수는 없어. 처음과 끝이 같아 변위는 0 cm야. 왼쪽으로 네 칸, 오른쪽으로 네 칸은 가야 하므로 이동 거리는 최소 8 cm야.",
     "Even with just the three photos, we know it moved because the middle one shows it at 3. The initial and final positions agree, giving a displacement of 0 cm. Four intervals to the left and four back give a minimum distance of 8 cm."],
    ["새 기록을 더하면 8 cm보다 길어야 해. 7에서 2까지 갔다가 돌아오는 길에 3에서 찍히고 그대로 7까지 갔다면 5 + 5 = 10 cm야. 하지만 1까지 갔다가 곧장 7로 돌아와도 같은 기록이 남고 이때는 6 + 6 = 12 cm야. 이 두 경로만 가려 보려면 처음과 가운데 사진 사이에 2 cm 눈금보다 왼쪽으로 간 적이 있는지 확인하면 돼. 2에서 돌아선 경로에서는 없고 1에서 돌아선 경로에서는 있어.",
     "The extra record requires more than 8 cm. From 7 to 2, past 3 on the way back when photographed, then straight to 7 gives 5 + 5 = 10 cm. But going to 1 and straight back to 7 gives the same records and 6 + 6 = 12 cm. To distinguish just these paths, check whether the center ever went left of 2 cm between the first and middle photos. Only the path turning at 1 did."],
    ["가운데 사진을 보고 처음 답을 두 개 다 고쳤어? 그대로 둔 값이 있다면 그 까닭을 말해 봐.",
     "Did the middle photo make you change both answers? Explain why you kept any answer that stayed the same."],
    ["각설탕이 먼저 녹은 건 물이 따뜻해서일까?",
     "Did the sugar dissolve faster because the water was warm?"],
    ["찬물에는 각설탕 한 덩이를 그대로, 따뜻한 물에는 같은 양의 각설탕을 여덟 조각으로 나눠 넣었어. 따뜻한 물에서 설탕이 먼저 다 녹았다고 하자. 친구가 말했어. “역시 물이 따뜻해서 그래.”",
     "We put one whole sugar cube in cold water and the same amount of sugar in eight pieces in warm water. Suppose the sugar dissolves first in the warm water. Your friend says, “Just as I thought. It’s because the water is warm.”"],
    ["블록을 떼어 놓으면 맞붙어 있던 면까지 칠할 수 있었지. 각설탕도 조각을 떼어 놓으면 물이 닿을 자리가 늘어나. 조각을 작게 만든 것만으로도 녹는 시간이 달라질 수 있지 않을까? 같은 구슬 사진 세 장에 여러 경로가 맞았듯이, 먼저 녹았다는 관찰 하나에도 여러 설명이 맞을 수 있어.",
     "Separating the blocks let us paint faces that had been touching. Breaking up sugar also exposes more surface to water. **Could smaller pieces alone change the dissolving time?** Just as several paths fit the same three photos, several explanations may fit the same observation."],
    ["두 컵으로 무엇을 시험할까?",
     "What can two cups test?"],
    ["같은 모양의 컵에 같은 양의 물을 담아. 같은 제품에서 질량이 같은 각설탕 두 개를 골라 컵마다 하나씩 써. 나눌 때는 크기가 같은 여덟 조각으로 만들어 모두 넣어. 물은 각 컵에서 정한 온도로 유지하고, 젓는 방법도 같게 해.",
     "Use identical cups with equal amounts of water. Choose two sugar cubes of the same mass from the same product, one per cup. When dividing a cube, make eight equal pieces and add them all. Maintain each cup at its chosen temperature and stir both the same way."],
    ["설탕을 한꺼번에 넣는 순간부터 마지막 알갱이가 눈에 보이지 않을 때까지 시간을 재기로 하자. 두 컵을 같은 조명 아래에서 같은 방법으로 살펴봐. 바닥에 작은 알갱이가 남아 있어도 눈에 안 보이면 여기서는 시계를 멈춰. 두 컵을 비교하려면 언제 시계를 멈출지도 미리 맞춰 둬야 해.",
     "Add all the sugar at once and start timing. Stop **when the last grain is no longer visible**. Use the same lighting and viewing method for both cups. Even if tiny grains remain on the bottom, stop when you can no longer see them. Agree beforehand on **when to stop the clock**."],
    ["아래에서 A는 찬물에 각설탕 한 덩이로 고정했어. 두 컵의 물 온도만 다르게 하려면 B에서 무엇을 바꿔야 할까? 먼저 예상하고 바꾼 뒤 무엇을 비교할 수 있을까? 버튼을 눌러 봐. 이번에는 조각 크기만 다르게 만들어 봐. 그림에서는 조각 수가 잘 보이게 펼쳐 놓았어. 실제로 물속에서 이렇게 떠 있는 건 아니야.",
     "Cup A stays fixed at one whole cube in cold water. What should you change in B so only **water temperature** differs? Predict, make the change, then tap **무엇을 비교할 수 있을까?** to check. Now make only the **piece size** differ. The drawing spreads the pieces out for counting. It doesn’t show how they actually float or settle."],
    ["두 가지 비교를 만들었다면",
     "After setting up both comparisons"],
    ["A는 찬물에 한 덩이야. B를 따뜻한 물에 한 덩이로 바꾸면 온도만 달라. B를 찬물에 여덟 조각으로 바꾸면 조각 크기만 달라. 두 비교에서 각각 어느 쪽이 먼저 녹을지 예상하고, 새 물과 설탕으로 여러 번 되풀이해 보자.",
     "A has one whole cube in cold water. In B, use one whole cube in warm water to vary only temperature, or eight pieces in cold water to vary only piece size. Predict which dissolves first in each comparison. Repeat several times with fresh water and sugar."],
    ["찬물에서 여덟 조각으로 나눴을 때마다 시간이 짧아졌다면, 이 조건에서 조각을 나누면 더 빨리 녹는다는 설명에 힘이 실려. 따뜻한 물에서도 그럴지는 어떻게 시험할까? 그런데 조각들이 바닥에 뭉쳐 있으면 새로 드러난 면에 물이 얼마나 닿을까? 조각을 어떻게 나눴는지는 알아도 실제로 물이 닿은 넓이까지 잰 건 아니야.",
     "If eight pieces consistently take less time in cold water, that supports the idea that dividing the cube helps it dissolve faster under these conditions. How would you test warm water? If the pieces clump together on the bottom, how much new surface does water reach? Knowing **how we divided the cube** doesn’t tell us **how much surface the water actually touched**."],
    ["친구가 이번엔 따뜻한 물 두 컵에 같은 양의 각설탕을 넣었어. 한쪽은 한 덩이로 두고, 다른 쪽은 여덟 조각으로 나눠 넣었어. 조각이 뭉칠까 봐 여덟 조각을 넣은 컵만 저었더니 그쪽에서 먼저 녹았대. 조각 크기의 영향을 알아보려면 무엇을 고쳐야 할까? 이 비교로 물의 온도가 미치는 영향도 알 수 있을까?",
     "Your friend puts equal amounts of sugar into two cups of warm water, one whole cube in one and eight pieces in the other. To prevent clumping, your friend stirs only the cup with eight pieces. It dissolves first. What should change to test the effect of piece size? Can this comparison also tell us how temperature affects dissolving time?"],
    ["조각 크기와 젓는 방법이 함께 달랐어. 두 컵을 같은 방법으로 저으며 다시 비교해 보자. 두 컵 모두 따뜻한 물이어서 온도를 바꿨을 때의 차이는 알 수 없어. 그걸 알아보려면 한쪽에 찬물을 쓰고, 두 컵의 조각 크기와 젓는 방법은 같게 맞춰야 해.",
     "Both piece size and stirring differed. Repeat the comparison, stirring both cups the same way. Both cups contained warm water, so the experiment tells us nothing about changing temperature. To test that, use cold water in one cup and keep piece size and stirring the same in both."],
    ["두 컵으로 어떤 차이를 살필 수 있었어? 컵을 하나 더 놓으면 온도의 영향과 조각 수의 영향을 어떻게 나눠 볼 수 있을까?",
     "What difference could you investigate with two cups? How could a third cup help separate the effects of temperature and the number of pieces?"],
    ['친구가 그은 선은 막대 길이의 절반이야.','Your friend’s line is half as long as the rod.'],
    ['오른쪽 끝도 딱 맞아. 한 칸의 너비가 같거든.','The right ends line up too. The intervals are equally wide.'],
    ['다섯 칸을 다 그으니 막대 끝을 지나쳤어.','Five grid squares take the line past the end of the rod.'],
    ['왼쪽 끝이 4에 오면 오른쪽 끝은?','If the left end is at 4, where’s the right end?'],
    ['다시 움직여도 다섯 칸일까?','Move it again. Does it still span five intervals?'],
    ['4에서 9까지 몇 칸일까?','How many intervals separate 4 and 9?'],
    ['처음과 비교해 봐. 길이도 달라졌을까?','Compare with the starting position. Did the length change?'],
    ['5 cm는 몇 mm일까?','How many mm are in 5 cm?'],
    ['50 mm는 몇 cm일까?','How many cm are in 50 mm?'],
    ['칸이 더 작아지면 필요한 칸 수는 어떻게 될까?','If the intervals get smaller, how many will you need?'],
    ['작은 칸을 열 개씩 묶으면 묶음 수는 어떻게 될까?','If you group the small intervals in tens, how many groups will you have?'],
    ['5 × 10 = 50. 큰 칸 다섯 개에 작은 칸이 열 개씩 들어가. 그래서 5 cm = 50 mm야.','5 × 10 = 50. Each of five large intervals contains ten small ones. So 5 cm = 50 mm.'],
    ['50 ÷ 10 = 5. 작은 칸 쉰 개를 열 개씩 묶으면 다섯 묶음이야. 그래서 50 mm = 5 cm야.','50 ÷ 10 = 5. Fifty small intervals make five groups of ten. So 50 mm = 5 cm.'],
    ['5를 10으로 나누면 한 칸도 안 돼. 확대해 보니 큰 칸 하나에만 작은 칸이 열 개 들어가네. 다시 골라 봐.','Dividing 5 by 10 gives less than one interval. Look closely. Just one large interval holds ten small ones. Try again.'],
    ['50에 10을 곱하면 500이야. 막대 양 끝을 봐. 큰 칸이 작은 칸 쉰 개보다 더 많이 들어갈까? 다시 골라 봐.','Multiplying 50 by 10 gives 500. Look at the ends of the rod. Could more large intervals fit than the fifty small ones? Try again.'],
    ['두 사진으로 내린 판단','Your judgment from two photos'],
    ['세 장을 보고 다시 적어 봐. 세 사진에 모두 맞으면서 이동 거리가 다른 두 경로도 그려 봐.','Revise your answers using all three photos. Draw two paths of different lengths that fit all three photos.'],
    ['두 칸에 숫자를 써 줘. 왼쪽으로 옮겨 갔다면 변위에 −를 붙여. 거리는 0 이상이야.','Fill in both numbers. Use a minus sign for displacement to the left. Distance must be at least 0.'],
    ['맞아. 변위는 처음부터 +2 cm였어. 최소 거리는 두 장일 때 2 cm, 세 장일 때 6 cm야. 실제로는 더 갔을 수도 있지.','Correct. The displacement was +2 cm all along. The minimum distance was 2 cm with two photos and 6 cm with three. The marble might have traveled farther.'],
    ['두 컵의 조건이 같아. 같은 조건에서 시간이 얼마나 달라지는지 살펴볼 수 있어. 온도나 조각 크기를 바꾼 효과는 알 수 없어.','The conditions match. You can study how much the time varies under identical conditions. Neither temperature nor piece size changed, so you can’t test their effects.'],
    ['물은 둘 다 차갑고 조각 크기만 달라. 찬물에서 각설탕을 나누면 시간이 달라지는지 시험할 수 있어.','Both cups contain cold water. Only piece size differs. Test whether dividing the cube changes the dissolving time in cold water.'],
    ['각설탕은 둘 다 한 덩이고 물의 온도만 달라. 한 덩이가 녹는 시간이 온도에 따라 달라지는지 시험할 수 있어.','Both cubes are whole. Only water temperature differs. Test whether temperature changes how long a whole cube takes to dissolve.'],
    ['온도와 조각 크기가 함께 달라. 시간이 달라도 어느 조건이 얼마나 영향을 줬는지 이 두 컵만으로는 가릴 수 없어.','Temperature and piece size both differ. These two cups alone can’t tell us how much each condition contributed to any difference in time.']
  ]);
  const cache=new WeakMap();
  const clean=node=>node.textContent.trim().replace(/\s+/g,' ');
  function translation(node){
    const ko=clean(node);
    if(node.matches('#rulelab .hint')){
      const question=lines.get(clean(node.querySelector('span')));
      return question&&'Drag the rod or ruler left or right. '+question;
    }
    if(node.matches('#frames-lab output')&&/^(변위는 마지막|2에서 6까지)/.test(ko)){
      const feedback=[];
      if(ko.includes('변위는 마지막'))feedback.push('For displacement, subtract the initial 2 from the final 4. The middle photo changes neither endpoint.');
      if(ko.includes('2에서 6까지'))feedback.push('Add the distance from 2 to 6 and the distance back from 6 to 4.');
      return feedback.join(' ');
    }
    if(node.matches('#layers-lab output')){
      const n=node.closest('section').querySelector('input').valueAsNumber,a=n*n,v=a*n;
      return a+' per layer × '+n+' layers gives '+v+' blocks. Upward-facing squares go from '+a+' to '+v+'. Across all six directions, surface area goes from '+6*a+' cm² to '+6*v+' cm²'+(n>1?', a factor of '+n:' with no change')+'.';
    }
    return lines.get(ko);
  }

  // 조작기와 열린 풀이를 그대로 두고, 설명 바로 앞에만 영어를 넣는다.
  function prepare(root){
    const entries=[];
    const live='#rulelab .hint,#paper output,.ul-ask,.ul-note,#layers-lab output,#frames-lab .prompt,#frames-lab output,#sugar-lab .result';
    const selector='h2,h3,summary,p,li,blockquote,.ul-prompt,'+live;
    let current;
    for(const target of root.querySelectorAll(selector)){
      let ko=target;
      const heading=ko.matches('h2,h3,summary');
      const dynamic=ko.matches(live);
      if(!dynamic&&!translation(ko))continue;
      // 제목의 원문은 실습 메모에서도 읽는다. 번역은 앞줄에 한 번만 붙인다.
      if(heading){
        const title=translation(ko);
        const titleEn=document.createElement('span');
        titleEn.lang='en';titleEn.className='parallel-question';titleEn.textContent=title;
        entries.push(()=>{if(current==='ko')titleEn.remove();else ko.prepend(titleEn)});

        continue;
      }
      if(target.matches('li')){
        ko=document.createElement('span');
        ko.append(...target.childNodes);
        target.append(ko);
      }
      const host=document.createElement('div'),en=document.createElement('p'),reveal=document.createElement('button');
      host.className='parallel-pair';host.style.marginBottom='0';en.className='parallel-en';en.lang='en';
      if(dynamic){
        host.style.margin='0';en.style.fontSize='1rem';
        if(ko.matches('output,[aria-live]'))host.setAttribute('aria-live','polite');
      }
      reveal.type='button';reveal.className='linkbtn parallel-reveal';reveal.textContent='한국어로 보기';
      reveal.onclick=()=>{ko.style.display=display;reveal.hidden=true};
      const display=ko.style.display,marginTop=ko.style.marginTop;
      function update(){
        const text=translation(ko);
        const active=current!=='ko'&&!!text;
        if(ko.matches('p'))ko.style.marginTop=active?'0':marginTop;
        ko.style.display=active&&current==='en'?'none':display;
        if(!active){host.remove();return}
        if(!host.parentElement)ko.before(host);
        if(!en.parentElement)host.append(en);
        if(en.dataset.text!==text){
          en.dataset.text=text;en.innerHTML=inl(text.replace(/(\d) (cm|mm|m|s|g)\b/g,'$1\u00a0$2'));
        }
        if(current==='en'){reveal.hidden=false;host.append(reveal)}
        else reveal.remove();
      }
      entries.push(update);
      if(dynamic)new MutationObserver(update).observe(ko,{childList:true,characterData:true,subtree:true});
    }
    return mode=>{current=mode;for(const render of entries)render()};
  }
  function mount(sv,c,body,{mode,modes,setMode}){
    if(!['length','units','cube','research','sugar'].includes(c.key))return;
    const root=body.querySelector('[data-scene]');
    if(!root)return;
    if(!cache.has(root))cache.set(root,prepare(root));
    const group=document.createElement('div');
    group.className='parallel-mode';
    group.setAttribute('role','group');group.setAttribute('aria-label','본문 읽는 방법');
    const buttons=Object.entries(modes).map(([key,label])=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=label;b.dataset.lang=key;
      b.onclick=()=>{if(key!==mode){setMode(key);mode=key;render()}};
      group.append(b);return b;
    });
    function render(){
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.lang===mode));
      cache.get(root)(mode);
    }
    body.prepend(group);render();
  }
  return {mount};
})();
