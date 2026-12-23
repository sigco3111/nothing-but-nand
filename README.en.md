<h1 align="center">Nothing but NAND</h1>

<p align="center">
  <b>A working computer inside your browser, built from 12,989 copies of one tiny switch.</b><br>
  It plays a game. You can zoom in until you see the atoms.
</p>

<p align="center">
  <a href="https://nand.sebthe.dev"><b>Play it live</b></a> ·
  <a href="#things-to-try">Things to try</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#write-your-own-program">Write your own program</a>
</p>

<p align="center">
  <a href="https://github.com/Rektoooooo/nothing-but-nand/actions/workflows/tests.yml"><img src="https://github.com/Rektoooooo/nothing-but-nand/actions/workflows/tests.yml/badge.svg" alt="Tests"></a>
  <img src="https://img.shields.io/badge/dependencies-0-f5c117" alt="No dependencies">
  <img src="https://img.shields.io/badge/build%20step-none-f5c117" alt="No build step">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://nand.sebthe.dev"><img src="docs/images/zoom.webp" width="800" alt="Zooming from a yellow handheld console into its circuit board, the chip, the logic, one gate, one transistor and the silicon atoms, while the game keeps running"></a>
</p>

## What is this?

In a normal browser game, the page's code moves the ball. Here the code only does one job: it turns tiny switches on and off. The switches are wired up as a computer, and that computer moves the ball.

Every switch is a **NAND gate**: two inputs, one output, and the output goes off only when both inputs are on. Four of them can remember one bit. Nine can do one step of an addition. 12,989 of them make an 8-bit processor, its memory, its screen memory and the program it runs.

Nothing on the way down is a video. The lights you see on the chip are the real state of the simulation at that moment, and the bricks on the screen are the same bricks you find in the chip's memory.

## Things to try

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/chip.webp" alt="The whole chip: the program on the left, the picture memory with the bricks in it on the right"><br><sub><b>Go inside.</b> Scroll or pinch. The picture memory really holds the picture.</sub></td>
    <td width="50%" valign="top"><img src="docs/images/logic.webp" alt="The arithmetic block with glowing wires, slowed down 15,000 times"><br><sub><b>Slow down time.</b> From real time to one gate after another.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/follow-a-signal.webp" alt="A glowing trail running from gate to gate through the clock block"><br><sub><b>Follow a signal.</b> From one beat of the clock to one pixel, through every gate on the way.</sub></td>
    <td width="50%" valign="top"><img src="docs/images/broken-gate.webp" alt="The console with a garbled screen, and a box that explains what the jammed gate does"><br><sub><b>Break a gate.</b> Jam any switch and the page works out what it did to the game.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/gate.webp" alt="A row of NAND gates in three dimensions, with one gate's inputs, output, supply and ground labelled"><br><sub><b>One gate.</b> Four transistors each, 51,956 in all.</sub></td>
    <td width="50%" valign="top"><img src="docs/images/atoms.webp" alt="A silicon crystal with bright electrons moving through it"><br><sub><b>The bottom.</b> Electrons cross the crystal only while that transistor is on.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/snake.webp" alt="Snake running on the same console"><br><sub><b>Play Snake.</b> <a href="https://nand.sebthe.dev/?snake">Another program</a>, the same processor.</sub></td>
    <td width="50%" valign="top"><img src="docs/images/triangle.webp" alt="Sierpinski's triangle on the console's screen"><br><sub><b><a href="#write-your-own-program">Write your own.</a></b> 25 instructions drew this.</sub></td>
  </tr>
</table>

It works on phones too:

<p align="center">
  <img src="docs/images/phone-console.webp" width="240" alt="The console on a phone">&nbsp;&nbsp;
  <img src="docs/images/phone-chip.webp" width="240" alt="The chip on a phone">&nbsp;&nbsp;
  <img src="docs/images/phone-gate.webp" width="240" alt="One gate on a phone">
</p>

## The numbers

| Part | Details |
|---|---|
| Processor | 8-bit, 8 registers, one instruction per clock cycle |
| Clock | 7,200 cycles per second |
| Memory | 128 bytes for the picture, 16 bytes for everything else |
| Program | Bricks is 239 instructions, Snake is 249. The limit is 256 |
| Gates | 12,989 with Bricks, 13,321 with Snake. 10,222 of them are the same in both |
| Wiring | 65,954 pieces of wire on two layers of metal, placed and routed by the page while it loads |
| Work | About 11.7 million gate flips for every second of play |
| Code | About 4,000 lines of plain JavaScript |

## How it works

```mermaid
flowchart TB
  A["Game in assembly<br>js/game.js"] -->|js/asm.js| B["239 instructions"]
  B -->|js/chip.js| C["12,989 NAND gates"]
  C -->|js/layout.js| D["A place for every gate,<br>a path for every wire"]
  C -->|js/sim.js| E["Live state<br>of every gate"]
  D --> F["WebGL 2 picture"]
  E --> F
```

1. **The chip** is written out gate by gate in [`js/chip.js`](js/chip.js): adders, latches, registers, decoders. The program is wired in as gates too, so changing the game builds a new chip.
2. **The simulator** in [`js/sim.js`](js/sim.js) knows one thing, NAND. It looks at the gates whose inputs just changed, works out their new outputs, and repeats.
3. **The layout** in [`js/layout.js`](js/layout.js) gives every gate a place and routes every wire, without shorts. What you zoom into is that layout.
4. **The picture** is drawn with WebGL 2 directly, no library, with one camera that goes from the whole console down to a few nanometers.

"Follow a signal" isn't an animation. The simulator can record which flip caused which, so the page walks backwards from a pixel that just lit up until it arrives at the clock. "Break a gate" isn't scripted either: a second chip without the fault runs next to the broken one, and the page compares them beat by beat.

Snake has only 16 bytes to work with, too few to remember a long snake. So the program reads its own body back from the picture.

### What is real and what isn't

The processor, the program, the picture memory and the scratch memory are all NAND gates. The world around the chip isn't: the clock, the reset, the two buttons, the frame tick, the screen glass and the speaker are ordinary code. The processor was designed for this project, so it isn't a copy of a real chip. The atoms are an illustration, not a physics simulation.

## Run it yourself

There is nothing to install or build:

```sh
git clone https://github.com/Rektoooooo/nothing-but-nand.git
cd nothing-but-nand
python3 -m http.server 4173
```

Then open http://localhost:4173.

The live site is published from [its own repo](https://github.com/Rektoooooo/nand.sebthe.dev), with the same files.

## Write your own program

This one lights every pixel whose x and y have no bit in common, and Sierpinski's triangle comes out:

```asm
        MOV r2, #0        ; the byte of picture memory to fill
next:   MOV r1, #0        ; its eight pixels
        SHR r4, r2        ; y is the address divided by four
        SHR r4, r4
        MOV r3, r2        ; x of its last pixel
        AND r3, #3
        ADD r3, r3
        ADD r3, r3
        ADD r3, r3
        OR  r3, #7
pixel:  ADD r1, r1        ; make room for one more
        MOV r0, r3
        AND r0, r4        ; light it if x AND y is zero
        JNZ dark
        OR  r1, #1
dark:   SUB r3, #1
        MOV r0, r3
        AND r0, #7
        CMP r0, #7        ; all eight done?
        JNZ pixel
        ST  r1, [r2]
        ADD r2, #1
        CMP r2, #128      ; all 128 bytes done?
        JNZ next
stop:   JMP stop
```

Put it in place of the text in `NN.gameSource` in [`js/game.js`](js/game.js) and reload. The page builds a new chip around it, with 10,565 gates this time.

The screen is 32 by 32 pixels and lives at addresses 0 to 127, four bytes for each row, with the lowest bit on the left. Reading address `0xC0` gives you the buttons, and writing to it makes a sound. The full instruction set is in [docs/isa.md](docs/isa.md).

## Tests

```sh
node test/all.js
```

Plain Node, no packages, done in under a minute. Among other things they check that:

- random programs do exactly the same on the gates as on a separate emulator, written only from the instruction set document
- both games run on the same processor, gate for gate
- the chip's layout has no shorts and every wire is connected
- every gate that "Follow a signal" shows really listens to the one before it
- what the page says about a broken gate is what happens

## Where things are

| Files | What they do |
|---|---|
| `js/hdl.js`, `js/chip.js` | The chip, described in gates |
| `js/asm.js`, `js/game.js`, `js/snake.js` | The assembler and the two games |
| `js/sim.js`, `js/machine.js` | The gate simulator, and the clock and buttons around it |
| `js/layout.js` | Places the gates and routes the wires |
| `js/stage.js`, `js/chipview.js`, `js/outer.js`, `js/gpu.js` | The WebGL 2 picture |
| `js/twin.js`, `js/why.js` | What a broken gate does, measured and put into words |
| `js/app.js`, `js/flight.js`, `js/camera.js`, `js/ride.js`, `js/labels.js`, `js/words.js`, `js/how.js` | Controls, camera, signal ride and text |

## Contributing

A third game would be great. So would bug reports and clearer explanations. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Who made this

[Claude Opus 5.6](https://www.anthropic.com/claude) and [@sebthedev](https://sebthe.dev). The task was to build anything it liked that would show what it can do. This is what it came up with.

[MIT License](LICENSE). The typefaces are Handjet, Martian Mono and Schibsted Grotesk, loaded from Google Fonts.
