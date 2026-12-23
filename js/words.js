// What the page says. Everything here is about this chip and can be checked against it.
(function (root) {
  const NN = (root.NN = root.NN || {});

  NN.blockNames = {
    counter: ["주소 카운터", "실행할 명령어 번호를 저장해요. 점프 명령이 없으면 번호를 1씩 올려요."],
    control: ["제어부", "16비트 명령어를 읽고 다른 회로에 무엇을 할지 알려 줘요."],
    flags: ["플래그", "마지막 결과가 0인지, 음수인지, 자릿수를 넘쳤는지 기억해요. 점프 여부를 결정할 때 써요."],
    registers: ["레지스터", "칩이 처리 중인 수 8개를 여기에 저장해요. 밝은 칸은 1이에요."],
    arithmetic: ["연산부", "한 비트씩 더하고 빼고 비교해요. 자리올림 값이 게이트를 따라 전달돼요."],
    result: ["결과", "계산 결과를 받아 저장이 끝날 때까지 유지해요."],
    clock: ["클록", "바깥의 수정 발진기에서 클록을 받아요. 신호를 서로 겹치지 않는 두 단계로 나눠 먼저 계산하고 나중에 저장해요."],
    outside: ["외부 입출력", "버튼 두 개와 프레임 신호가 들어오고 소리 신호가 나가요."],
    scratch: ["작업 메모리", "16바이트에 공의 속도, 남은 벽돌 수, 조작 주체를 저장해요."],
    program: ["프로그램", "게임 프로그램을 회로에 고정해 뒀어요. 밝은 줄은 지금 실행하는 명령어예요."],
    picture: ["화면 메모리", "픽셀 하나마다 게이트 네 개짜리 래치가 있어요. 지금 보는 것은 화면의 복사본이 아니라 화면 자체예요."],
  };

  NN.levels = [
    { id: "console", name: "게임기" },
    { id: "board", name: "기판", title: "기판", text: "위의 긴 단자는 화면으로 이어지고 은빛 부품은 클록을 만들어요. 계산은 모두 칩 하나에서 이루어져요. 칩의 덮개를 열어 뒀어요." },
    { id: "chip", name: "칩", title: "칩", text: "오른쪽 화면 메모리에는 게임 화면이, 왼쪽에는 프로그램이 있어요. 위쪽의 회로 블록들이 계산해요." },
    { id: "logic", name: "논리 회로" },
    { id: "gate", name: "게이트", title: "NAND 게이트", text: "신호 두 개를 받아요. 두 입력이 모두 켜졌을 때만 출력이 꺼져요. 게임기 전체가 이 규칙으로 움직여요." },
    { id: "transistor", name: "트랜지스터" },
    { id: "atoms", name: "원자", title: "실리콘", text: "각 원자가 이웃 원자 넷과 결합한 결정이에요. 밝은 점은 전자예요. 눈에 보이도록 다른 부분보다 훨씬 느리게 나타냈어요. 전자가 충분히 지나가면 픽셀이 바뀌어요." },
  ];

  // The two programs. Everything outside the program is the same chip, gate for gate.
  // faults: single jammed gates, found by trying them on the running game.
  NN.games = {
    bricks: {
      name: "벽돌깨기", source: "gameSource", hint: "직접 조작하려면",
      scratch: "16바이트에 공의 속도, 남은 벽돌 수, 조작 주체를 저장해요.",
      bytes: ["공을 마지막으로 그린 위치", "공을 마지막으로 그린 위치", "공의 가로 속도", "공의 세로 속도", "조작 주체", "남은 벽돌 수", "패들에서 공을 받을 위치", "효과음 길이", "현재 프레임 번호", "마지막 난수", "게임 진행 속도"],
      // the film stuck on the screen glass: coloured strips over the wall
      tint: (y) => (y >= 3 && y < 15 ? [[1, .33, .20], [1, .60, .16], [.96, .86, .30], [.42, .86, .52]][Math.floor((y - 3) / 3)] : [.72, .93, 1]),
      film: "row < 3. || row >= 15. ? vec3(.62, .88, 1.) : row < 6. ? vec3(1., .30, .17) : row < 9. ? vec3(1., .56, .12) : row < 12. ? vec3(.98, .88, .28) : vec3(.38, .92, .55)",
      faults: [
        { net: "store data bit 4", v: 1, title: "데이터선이 켜진 채 고정됨", text: "칩이 무엇을 그려도 이 열이 같이 켜져요. 공이 화면에 세로줄을 남기는 모습을 보세요." },
        { net: "memory address bit 5", v: 0, title: "주소선이 꺼진 채 고정됨", text: "칩이 절반의 행에만 접근할 수 있어요. 패들이 여덟 줄 위에 떠 있고, 원래 모습은 화면 아래에 남아요." },
        { net: "store data bit 1", v: 0, fresh: true, title: "데이터선이 꺼진 채 고정됨", text: "여덟 열마다 한 열이 켜지지 않아 공이 그 틈에서 사라져요." },
        { net: "picture row 30", v: 1, fresh: true, title: "항상 선택된 메모리 행", text: "다른 행을 읽거나 쓸 때도 패들의 행이 함께 선택돼요. 서로 뒤섞여 화면이 무너져요." },
        { net: "memory address bit 4", v: 0, fresh: true, title: "다른 주소선이 꺼진 채 고정됨", text: "네 행씩 묶은 그룹 중 짝수 번째 그룹이 바로 위 그룹에 겹쳐 그려져요." },
        { net: "store data bit 3", v: 0, title: "사라진 비트 하나", text: "8이 필요한 순간마다 게임이 위치를 잃어버려요. 공이 움직인 자리에 잔상이 남아요." },
        { net: "memory address bit 3", v: 1, title: "주소선이 켜진 채 고정됨", text: "네 행 중 두 행에 접근할 수 없어 공이 그 위를 건너뛰어요." },
        { net: "store data bit 6", v: 1, title: "다른 데이터선이 켜진 채 고정됨", text: "공이 한 바이트에서 다음 바이트로 넘어가면서 이번에는 밝은 줄 두 개가 생겨요." },
      ],
    },
    snake: {
      name: "스네이크", source: "snakeSource", hint: "뱀의 방향을 바꾸려면", note: 10,       // note: where it keeps the buttons it saw last
      scratch: "16바이트에 머리와 꼬리의 위치, 먹이 위치, 조작 주체를 기록해요. 몸통의 나머지 위치는 화면에 저장돼요.",
      bytes: ["머리 위치", "머리 위치", "뱀의 이동 방향", "꼬리 위치", "꼬리 위치", "더 자랄 길이", "먹이 위치", "먹은 먹이 수", "다음 이동 시점", "현재 프레임 번호", "눌렸던 버튼", "조작 주체", "효과음 길이", "이동 경로에서의 진행 거리", "안전하게 건너뛸 수 있는 거리", "현재까지 가장 좋은 건너뛰기"],
      tint: () => [.66, 1, .46],
      film: "vec3(.55, 1., .34)",
      faults: [
        { net: "read B from r 1", v: 0, title: "읽을 수 없는 레지스터", text: "레지스터 8개 중 하나를 읽지 못해요. 뱀이 모퉁이를 놓치고 엉뚱한 방향으로 달려가요." },
        { net: "register operand bit 0", v: 1, title: "비트 하나가 1로 고정됨", text: "레지스터에서 나오는 값이 전부 홀수가 됐어요. 화면이 덩어리째 채워지는 모습을 보세요." },
        { net: "picture column 3", v: 1, title: "항상 선택된 메모리 열", text: "화면 메모리의 4분의 1이 모든 신호를 받아 뱀이 여러 곳에 동시에 나타나요." },
        { net: "carry out of bit 7", v: 0, title: "사라진 마지막 자리올림", text: "칩이 두 수 중 어느 쪽이 큰지 구분하지 못해요. 뱀이 뒤엉키고 사방에 먹이가 나타나요." },
        { net: "picture row 17", v: 0, title: "접근할 수 없는 행", text: "뱀이 화면 가운데를 건널 때까지 기다려 보세요. 그곳에서 끊어진 자국을 남겨요." },
        { net: "sum bit 7", v: 0, title: "덧셈 결과의 최상위 비트가 0으로 고정됨", text: "뱀이 조각나고 지나온 자리에 몸통 일부가 남아요." },
      ],
    },
  };
  NN.choose = (id) => {
    const g = (NN.game = NN.games[id]);
    NN.faults = g.faults; NN.tint = g.tint; NN.blockNames.scratch[1] = g.scratch;
    return g;
  };

  NN.rideWords = {
    clock: "수정 발진기에서 클록 신호가 들어와요. 여기에서 모든 일이 시작돼요.",
    counter: "주소 카운터가 새 명령어 번호를 내보내요.",
    program: "번호가 프로그램에서 실행할 명령어 한 줄을 골라요.",
    control: "제어부가 명령어를 읽어요.",
    registers: "명령어가 그릴 위치를 레지스터에 물어요.",
    arithmetic: "계산 결과가 메모리로 가는 길에 이곳을 지나가요.",
    picture: "주소로 행 하나를 고른 뒤 바이트 하나를 골라요.",
    flags: "플래그를 지나가요.", result: "결과를 받아요.", outside: "외부 입출력 회로를 지나가요.", scratch: "작업 메모리를 지나가요.",
  };
})(typeof window !== "undefined" ? window : globalThis);
