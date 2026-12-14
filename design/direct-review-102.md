# 첫 질문과 마지막 답을 대조한 102개 단원

26.12.14 협업 팀 아르키·에우클레이데스·베타·아폴로니오스. 기준 feee33f, 수정 23bffdd.

## 무엇을 읽었나

아르키가 1~9번과 단원 사이의 표기를, 에우클레이데스가 10~25번을, 베타가 26~69번 중 원고 38개를, 아폴로니오스가 70~126번 중 원고 39개를 읽었다. 각 단원 기록은 아래 제목에서 연다. 교재를 새로 전수 대조하거나 모든 문제를 가리고 다시 풀지는 않았다.

## 같은 판을 두 번 본 결과

기존 원고 검사는 기준판에서 오류가 없었다. 이 검사로는 도입의 예가 요약에서 어떻게 풀리는지, 한 장에 여러 예제가 붙는지, 목차만 보고 원하는 대목을 찾을 수 있는지 알 수 없었다. 첫 질문을 끝에서 찾아 읽고 예제 이름과 화면을 맞춰 보는 검사를 더했다.

- 기준판 원고의 층 이름 1,021개가 긴 글을 나누는 과정에서 화면에서는 1,024번 나왔다. 각 쪽을 여는 이름은 내용을 보고 새로 붙였다. 설명의 순서와 중간 점검 345개는 유지했다.
- 별도 예제 절을 둔 95단원의 예제 223개가 140쪽에 섞여 있었다. 수정판은 223개 모두 이름으로 찾을 수 있다. 목표 안에 직접 쓴 다른 7단원의 예제는 이 집계에서 뺐다. 자동으로 긴 쪽을 나누는 규칙이 있어 차이만으로 늘어난 쪽 수를 추론하지 않는다.
- 독립된 답 문단 뒤에 요약 목록을 둔 형식을 세면 0개에서 102개가 됐다. 과거에 답이 전혀 없었다는 뜻은 아니다. 도입과 요약에서 실제 예와 조건이 맞는지는 읽어서 판정했다. 102개 단원마다 도입과 요약을 펼쳐 본문 일치도 확인했다.
- 용어와 카드 수, 빈칸 밀도, 단원 연결과 번호에 관한 권고는 163건에서 161건이 됐다. 기계적으로 지우지 않았다. 긴 수식은 여전히 가로로 읽는 경우가 있다. 320·390·1150 px 연습 화면에서 폭을 넘겨 따로 읽는 수식은 각각 253·71·1곳에서 231·68·1곳으로 바뀌었다.
- 1번의 분수 지수 약속을 5번의 정의역 문항, 이후 미분과 적분의 0·음수 예와 대조했다. 2번에서는 두 가지 불확실도 계산이 어떤 가정에서 나오는지, 6번에서는 로그 눈금의 가운데를 언제 고르는지 물었다. 이후 검토에서도 하나의 규칙이 다른 단원의 반례와 맞는지 확인한다.

## 다시 확인하는 방법

1. 두 판을 별도 폴더에 준비하고 각각에서 `python3 -I tools/content-check.py --all`을 실행한다. 독립 웹앱은 [실행 안내](../web/README.md)에 따라 만든다. 수정판의 tools/structure-review.cjs를 두 서버에 각각 실행한다. 기준판만 --baseline을 붙인다.
2. 빈 연습 상태에서 `python3 -I tools/playtest.py --out <시험 폴더> <단원 id 목록>`으로 앱을 만든다. id 목록은 content 아래 lesson.md가 있는 모든 폴더의 이름이다. `node tools/play-reader-check.cjs <시험 폴더> <로컬 katex.min.js>`로 세 폭을 확인한다. 아래는 390 px 결과다.
3. 단원별 연습 쪽 수에서 교재 문제 장 수를 빼 독립 웹앱과 대조한다. 두 판 모두 별도 교재 문제 장은 총 60개다. 독립 웹앱 실측 총합은 2,103 → 2,185쪽이고 연습 앱은 2,163 → 2,245쪽이다. 두 판의 카드와 확인 문제 id 및 순서도 대조했다. 다음 검토에서는 바뀐 항목을 중심으로 답을 가리고 다시 풀어 본다.

## 단원별 쪽 수와 함께 올릴 자료

전 단원의 설명이 바뀌었다. 카드와 확인 문제는 바뀐 항목만 옆에 표시했다.

- [1 수와 식](../content/f-algebra/check.md) · 독립 86 → 86쪽 · 연습 88 → 88쪽
- [2 측정과 단위](../content/f-measure/check.md) · 독립 41 → 41쪽 · 연습 44 → 44쪽 · 카드 c24·c53·c54
- [3 과학적 탐구](../content/f-method/check.md) · 독립 26 → 25쪽 · 연습 28 → 27쪽
- [4 비례와 그래프](../content/f-ratio/check.md) · 독립 31 → 31쪽 · 연습 34 → 34쪽
- [5 함수와 그래프](../content/f-func/check.md) · 독립 20 → 20쪽 · 연습 23 → 23쪽 · 카드 c46, 확인 문제 q12·q20
- [6 지수·로그와 규모](../content/f-sci/check.md) · 독립 24 → 24쪽 · 연습 24 → 24쪽 · 카드 c19·c22, 확인 문제 q28·q34
- [7 삼각비와 삼각함수](../content/f-trig/check.md) · 독립 26 → 26쪽 · 연습 29 → 29쪽
- [8 벡터](../content/f-vector/check.md) · 독립 32 → 32쪽 · 연습 35 → 35쪽
- [9 물질의 분류와 상태](../content/c-matter/check.md) · 독립 32 → 32쪽 · 연습 34 → 34쪽
- [10 명제와 논리](../content/f-logic/check.md) · 독립 38 → 38쪽 · 연습 41 → 41쪽
- [11 증명 방법](../content/f-proof/check.md) · 독립 32 → 32쪽 · 연습 35 → 35쪽
- [12 생명의 특성](../content/b-life/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [13 집합과 함수의 정의](../content/f-set/check.md) · 독립 33 → 33쪽 · 연습 36 → 36쪽
- [14 합의 기호와 수학적 귀납법](../content/f-induct/check.md) · 독립 17 → 18쪽 · 연습 20 → 21쪽
- [15 극한과 연속](../content/f-limit/check.md) · 독립 17 → 19쪽 · 연습 20 → 22쪽
- [16 지구계](../content/e-sphere/check.md) · 독립 19 → 20쪽 · 연습 19 → 20쪽
- [17 도함수와 미분 법칙](../content/f-deriv/check.md) · 독립 17 → 20쪽 · 연습 20 → 23쪽 · 카드 c08
- [18 연쇄 법칙과 음함수 미분](../content/f-chain/check.md) · 독립 21 → 22쪽 · 연습 24 → 25쪽
- [19 극값과 그래프의 개형](../content/f-curve/check.md) · 독립 30 → 31쪽 · 연습 33 → 34쪽 · 카드 c04·c20
- [20 천체의 운동](../content/e-sky/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [21 최적화와 역도함수](../content/f-optim/check.md) · 독립 27 → 29쪽 · 연습 30 → 32쪽
- [22 적분과 미적분의 기본 정리](../content/f-rate/check.md) · 독립 27 → 28쪽 · 연습 30 → 31쪽
- [23 벡터 함수의 미분과 적분(성분별)](../content/f-vdiff/check.md) · 독립 17 → 18쪽 · 연습 18 → 19쪽
- [24 운동의 기술](../content/p-motion/check.md) · 독립 33 → 35쪽 · 연습 36 → 38쪽
- [25 힘과 뉴턴 법칙](../content/p-force/check.md) · 독립 29 → 31쪽 · 연습 32 → 34쪽
- [26 일과 에너지](../content/p-energy/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [27 입자 모형](../content/c-particle/check.md) · 독립 18 → 19쪽 · 연습 18 → 19쪽
- [28 원자 구조](../content/c-atom/check.md) · 독립 34 → 35쪽 · 연습 36 → 37쪽
- [29 경우의 수](../content/f-count/check.md) · 독립 20 → 20쪽 · 연습 20 → 20쪽
- [30 몰과 화학 반응식](../content/c-mole/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [31 데이터와 확률](../content/f-stats/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [32 전자 배치와 주기율](../content/c-periodic/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽 · 카드 c01
- [33 통계적 추론](../content/f-infer/check.md) · 독립 21 → 21쪽 · 연습 21 → 21쪽
- [34 화학 결합](../content/c-bond/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [35 광물과 암석](../content/e-rock/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [36 정적분의 응용](../content/f-intapp/check.md) · 독립 29 → 29쪽 · 연습 29 → 29쪽
- [37 산과 염기](../content/c-acid/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [38 벡터곱과 공간의 직선·평면](../content/f-space/check.md) · 독립 33 → 33쪽 · 연습 33 → 33쪽
- [39 산화와 환원](../content/c-redox/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [40 풍화·침식과 물의 순환](../content/e-surface/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [41 지수·로그 함수의 미적분](../content/f-expo/check.md) · 독립 33 → 33쪽 · 연습 33 → 33쪽
- [42 운동량과 충돌](../content/p-momentum/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [43 지질 시대와 지구의 역사](../content/e-history/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽 · 카드 c19
- [44 로피탈 법칙과 역삼각·쌍곡선 함수](../content/f-hyper/check.md) · 독립 44 → 44쪽 · 연습 44 → 44쪽
- [45 회전 운동과 평형](../content/p-rotation/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [47 열과 온도](../content/p-heat/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [50 유체](../content/p-fluid/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [51 기체의 성질](../content/c-gas/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [53 열역학 법칙](../content/p-thermo/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [54 열화학](../content/c-thermochem/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [56 분자 구조와 분자 간 힘](../content/c-shape/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [57 생체 분자](../content/b-molecule/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [59 만유인력과 궤도 운동](../content/p-gravity/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [60 대기와 날씨](../content/e-atmos/check.md) · 독립 16 → 16쪽 · 연습 16 → 16쪽
- [61 용액과 농도](../content/c-solution/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [62 세포의 구조](../content/b-cell/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [63 해양](../content/e-ocean/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [64 세포막과 물질 수송](../content/b-membrane/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [65 태양계](../content/e-solar/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [66 효소와 대사](../content/b-enzyme/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [67 세포 호흡](../content/b-respiration/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [68 세포 분열](../content/b-division/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [69 유전의 원리](../content/b-mendel/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [70 DNA와 유전자 발현](../content/b-dna/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [71 항상성과 인체](../content/b-body/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [73 반응 속도](../content/c-kinetics/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [74 진화와 자연선택](../content/b-evolution/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [76 화학 평형](../content/c-equilibrium/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [77 면역](../content/b-immune/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽 · 카드 c23·c24·c25
- [79 탄소 화합물](../content/c-organic/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [80 유전자 조절과 발생](../content/b-regulation/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [82 진동과 공명](../content/p-osc/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [83 산·염기 평형과 완충](../content/c-buffer/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [84 미생물과 바이러스](../content/b-micro/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [85 벡터 공간과 행렬](../content/f-linalg/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [91 파동의 기초](../content/p-wave/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [97 전하와 전기장](../content/p-electric/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [98 전류와 회로](../content/p-circuit/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [99 전기 화학](../content/c-electro/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [100 신경과 근육](../content/b-nerve/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [101 자기장과 전자기 유도](../content/p-magnet/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [102 판 구조론](../content/e-plate/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [103 빛과 전자기파](../content/p-light/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [104 특수 상대성 이론](../content/p-relativity/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [105 양자의 발견](../content/p-quantum/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [106 광합성](../content/b-photo/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [107 생태계](../content/b-ecology/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [108 기후와 기후 변화](../content/e-climate/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [110 양자역학](../content/p-qm/check.md) · 독립 17 → 17쪽 · 연습 17 → 17쪽
- [111 양자 화학과 분자 오비탈](../content/c-qchem/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [112 생명 공학](../content/b-biotech/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [113 원자핵과 방사선](../content/p-nuclear/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [114 별의 일생](../content/e-star/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [115 생명의 기원과 계통](../content/b-origin/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [116 통계역학](../content/p-statmech/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [117 분광학과 물질 분석](../content/c-spectro/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [119 고체와 반도체](../content/p-semicon/check.md) · 독립 16 → 17쪽 · 연습 16 → 17쪽
- [122 일반 상대성 이론](../content/p-gr/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [123 은하와 우주론](../content/e-galaxy/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [124 뇌와 인지](../content/b-brain/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [125 기본 상호작용과 표준 모형](../content/p-field/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
- [126 외계 행성과 생명](../content/e-life/check.md) · 독립 17 → 18쪽 · 연습 17 → 18쪽
