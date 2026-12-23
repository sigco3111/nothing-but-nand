// What to say about a gate: the job it has, and what happened when it broke. The job comes from
// the wiring: follow the output until it reaches a wire with a name. What happened is measured,
// by running a healthy copy of the chip next to the broken one (see twin.js).
(function (root) {
  const NN = (root.NN = root.NN || {});

  /** Each kind of named wire, and what it is there for: "Its job is to help ..." */
  const JOBS = [
    [/^(next )?address (bit|carry|\+)/, () => "다음에 실행할 명령어 번호를 추적하는 것"],
    [/^program word (\d+)/, (n) => `차례가 되면 프로그램의 ${n}번 명령어를 선택하는 것`],
    [/^program (row group|block)/, () => "프로그램에서 실행할 명령어를 찾는 것"],
    [/^instruction bit/, () => "프로그램에서 다음 명령어를 읽는 것"],
    [/^r(\d) bit/, (n) => `${n}번 레지스터의 값을 기억하는 것`],
    [/^write r (\d)/, (n) => `${n}번 레지스터에 새 값을 기록하는 것`],
    [/^read [AB] from r (\d)/, (n) => `${n}번 레지스터의 값을 읽는 것`],
    [/^(operand A bit|register operand bit)/, () => "레지스터의 값을 연산부에 전달하는 것"],
    [/^operand B bit/, () => "계산에 쓸 두 번째 값을 불러오는 것"],
    [/^write now/, () => "레지스터에 쓸 시점을 알리는 것"],
    [/^A differs from B/, () => "한 비트씩 두 값을 비교하는 것"],
    [/^sum bit/, () => "두 수를 더하는 것"],
    [/^carry out of bit/, () => "덧셈에서 자리올림 값을 전달하는 것"],
    [/^(answer|result) bit/, () => "계산 결과를 내보내는 것"],
    [/^memory data bit/, (_, block) => (block === "picture" ? "프로그램에 픽셀의 점등 상태를 알려 주는 것" : block === "scratch" ? "작업 메모리에서 수를 읽는 것" : "메모리에서 읽은 값을 가져오는 것")],
    [/^new value bit/, () => "계산 결과와 메모리에서 읽은 값 중 레지스터에 넣을 값을 고르는 것"],
    [/^do (MOV|AND|OR|XOR|ADD|SHR)/, (n) => `${n} 명령어를 식별하는 것`],
    [/^(do subtract|use adder)/, () => "덧셈과 뺄셈 중 어느 쪽을 할지 고르는 것"],
    [/^(is |operand is)/, () => "어떤 종류의 명령어인지 알아내는 것"],
    [/^(destination bit|write a register)/, () => "결과를 받을 레지스터를 고르는 것"],
    [/^store data bit/, () => "메모리에 쓸 값을 전달하는 것"],
    [/^memory address bit/, () => "사용할 메모리 주소를 전달하는 것"],
    [/^write memory now/, () => "메모리에 쓸 시점을 알리는 것"],
    [/^picture selected/, () => "프로그램이 화면 메모리에 접근한다는 것을 감지하는 것"],
    [/^scratch selected/, () => "프로그램이 작업 메모리에 접근한다는 것을 감지하는 것"],
    [/^outside selected/, () => "프로그램이 버튼이나 스피커에 접근한다는 것을 감지하는 것"],
    [/^(answer is zero|zero flag)/, () => "마지막 계산 결과가 0이었는지 기억하는 것"],
    [/^(carry|carry flag)$/, () => "마지막 계산에서 자리올림이 발생했는지 기억하는 것"],
    [/^negative flag/, () => "마지막 계산 결과가 음수였는지 기억하는 것"],
    [/^write flags/, () => "플래그를 갱신할 시점을 알리는 것"],
    [/^(test passes|jump)/, () => "프로그램이 점프할지 결정하는 것"],
    [/^(phase|clock)/, () => "다른 회로들이 따르는 클록을 만드는 것"],
    [/^(sound bit|write sound)/, () => "스피커로 보낼 음을 유지하는 것"],
    [/^(left|right) button read/, (n) => `프로그램에 ${n === "left" ? "왼쪽" : "오른쪽"} 버튼 상태를 알려 주는 것`],
    [/^frame tick read/, () => "프로그램에 새 프레임의 시작을 알리는 것"],
    [/^scratch byte (\d+) bit/, (n) => remember(n)],
    [/^write scratch byte (\d+)/, (n) => remember(n)],
    [/^scratch byte (\d+)/, (n) => remember(n)],
    [/^picture row (\d+)/, (n) => `화면의 ${+n + 1}번째 행을 선택하는 것`],
    [/^picture column (\d+)/, (n) => `화면의 ${n * 8 + 1}~${n * 8 + 8}번째 열을 선택하는 것`],
  ];
  const remember = (n) => { const b = NN.game.bytes[n]; return b ? `${b} 값을 기억하는 것` : "이 게임에서 사용하지 않는 값을 보관하는 것"; };

  NN.Why = class {
    constructor(info, sim) {
      this.info = info; this.nl = info.nl; this.sim = sim;
      this.pixel = new Map(info.screen.flat().map((q, i) => [this.nl.name[q], [i % 32, i >> 5]]));
    }

    /** The nearest wire with a name, at or after this gate. */
    named(g) {
      const { first, fan } = this.sim, name = this.nl.name, seen = new Set([g]);
      for (let at = [g]; at.length; ) {
        const next = [];
        for (const x of at) { if (name[x]) return name[x]; for (let j = first[x]; j < first[x + 1]; j++) if (!seen.has(fan[j])) { seen.add(fan[j]); next.push(fan[j]); } }
        at = next;
      }
      return "";
    }

    job(g) {
      const n = this.named(g), at = this.pixel.get(n); let m;
      if (at) return `화면의 ${at[0] + 1}번째 열, ${at[1] + 1}번째 행에 있는 픽셀을 기억하는 데 쓰여요.`;
      if ((m = /^(write )?picture byte (\d+)$/.exec(n))) { const [x, y] = this.pixel.get(`picture byte ${m[2]} bit 0`), [z] = this.pixel.get(`picture byte ${m[2]} bit 7`); return `${m[1] ? "그 위치에 그림을 그릴 때 " : ""}화면의 ${y + 1}번째 행에서 ${Math.min(x, z) + 1}~${Math.max(x, z) + 1}번째 열을 선택하는 데 쓰여요.`; }
      for (const [is, say] of JOBS) if ((m = is.exec(n))) return `이 게이트의 역할은 ${say(m[1], this.nl.block[g])}이에요.`;
      return "";
    }

    /** What twin.js measured, in words. r is a finished comparison; v is where the gate is stuck. */
    effect(r, v) {
      const HZ = NN.Machine.HZ, late = r.beats - 1.5 * HZ, sure = r.beats >= 2 * HZ, num = (n) => n.toLocaleString("ko-KR");
      if (sure && r.movedA < late) return "이 게이트가 고장 나기 전에 게임이 이미 멈춰 비교할 수 없어요. 칩을 수리하고 다시 시도하세요.";
      if (!r.wrong && !r.differ && r.astray < 0) return `아무것도 바뀌지 않아요. 이 ${Math.round(r.beats / HZ)}초 동안 정상 게이트도 ${v ? "켜짐" : "꺼짐"} 상태여야 해서 차이가 없어요.`;
      const share = r.wrong / r.beats, often = !share ? "잠시" : share > .995 ? "계속" : share > .6 ? "대부분의 시간 동안" : share > .4 ? "절반가량의 시간 동안" : `클록 ${num(Math.round(1 / share))}주기당 한 번꼴로`;
      if (r.astray < 0) {
        if (!r.most) return r.spread ? `이 게이트가 ${often} 잘못된 값을 출력하고 다른 게이트도 최대 ${num(r.spread)}개까지 영향을 받아요. 프로그램이나 화면에는 차이가 없어 게임이 계속돼요.` : `이 게이트가 ${often} 잘못된 값을 출력하지만 다른 게이트에는 영향이 없어 게임이 계속돼요.`;
        return r.most === 1 && !r.wander ? `화면의 ${(r.pixel % 32) + 1}번째 열, ${(r.pixel >> 5) + 1}번째 행에서 픽셀 하나가 잘못 표시돼요. 프로그램은 차이를 감지하지 못해 게임이 계속돼요.` : `한 번에 최대 ${num(r.most)}개 픽셀이 잘못 표시돼요. 프로그램은 차이를 감지하지 못해 게임이 계속돼요.`;
      }
      const when = r.astray < HZ / 10 ? `클록 ${num(r.astray)}주기` : `${(r.astray / HZ).toFixed(1)}초`;
      const then = !sure ? "" : r.moved < late ? (r.lit ? "그러고 나서 화면이 멈춰요." : "그러고 나서 화면이 꺼져요.") : r.restarts > 1 ? "게임이 계속 재시작돼요." : r.lit > 2 * r.litA ? "화면이 엉뚱한 픽셀로 가득 차요." : "게임은 계속되지만 정상 동작은 아니에요.";
      return `${when} 뒤 프로그램이 ${r.should}번 대신 ${r.address}번 명령어로 잘못 이동해요. 그때 이미 다른 게이트 ${num(r.spread)}개도 잘못된 값을 내고 있어요. ${then}`.trim();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
