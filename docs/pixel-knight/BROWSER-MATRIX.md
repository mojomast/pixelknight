# Browser readiness: results sheet (card #68)

Kyle decided on 2026-12-02 18:50 ET that this pass covers four platforms: Chrome on Windows, Safari on Mac, Chrome on Android and Safari on iPhone. Kyle holds the physical gamepad. Everything tested so far ran in headless Chromium on a software rasteriser, so this sheet is for real devices. It records findings only, and it ships blank: not filled in, with every cell left empty until a person tests on the hardware.

## How to fill this in

- Every cell gets a result, one of `pass / fail / blocked`.
- Add one line of evidence per cell, so the result can be checked without re-running it.
- Give every fail a severity: blocker (cannot finish the chapter), major (finishes but badly), minor (cosmetic).
- Every failure gets its own card with the evidence attached.
- Record whether the game held 60 fps in a fight, and say which room it was in.
- Findings only: this sheet drives no code fixes; controller bugs are recorded here and fixed on card #62.
- Leave every cell blank until it has been tested.

## Platforms

| Platform | Device | OS version | Browser | GPU | Build SHA |
|---|---|---|---|---|---|
| Chrome on Windows | | | | | |
| Safari on Mac | | | | | |
| Chrome on Android | | | | | |
| Safari on iPhone | | | | | |

## Render paths and quality tiers

WebGPU is the default; WebGL2 is forced with `?gl=1`; if a path is unavailable on a platform, write blocked and the reason in the evidence.

| Platform | Render path | low | medium | high | ultra | Held 60 fps in a fight? | One-line evidence | Severity |
|---|---|---|---|---|---|---|---|---|
| Chrome on Windows | WebGPU | | | | | | | |
| Chrome on Windows | WebGL2 | | | | | | | |
| Safari on Mac | WebGPU | | | | | | | |
| Safari on Mac | WebGL2 | | | | | | | |
| Chrome on Android | WebGPU | | | | | | | |
| Chrome on Android | WebGL2 | | | | | | | |
| Safari on iPhone | WebGPU | | | | | | | |
| Safari on iPhone | WebGL2 | | | | | | | |

## Input

Record keyboard, touch and gamepad behaviour on each platform, including menus and the results screen. The controller test uses a physical gamepad, not `injectPad`; Kyle holds the one pad, so record which device it was paired with, and mark a pad row blocked with the reason when no pad was available. Controller bugs found here go to card #62; this sheet only records them.

| Platform | Input | bind | deadzone | rumble | menu navigation | results screen | One-line evidence | Severity |
|---|---|---|---|---|---|---|---|---|
| Chrome on Windows | keyboard | | | | | | | |
| Chrome on Windows | physical gamepad | | | | | | | |
| Safari on Mac | keyboard | | | | | | | |
| Safari on Mac | physical gamepad | | | | | | | |
| Chrome on Android | touch | | | | | | | |
| Chrome on Android | physical gamepad | | | | | | | |
| Safari on iPhone | touch | | | | | | | |
| Safari on iPhone | physical gamepad | | | | | | | |

## Save and continue

Quit the browser entirely (not just the tab), reopen it, press Continue, and confirm the adventure resumes in the same room. Do it once from a cleared hall and once from an uncleared hall. Then choose Begin adventure while a save exists and confirm the overwrite prompt appears before anything is lost.

| Platform | Step | Result | One-line evidence | Severity |
|---|---|---|---|---|
| Chrome on Windows | Continue from an uncleared hall | | | |
| Chrome on Windows | Continue from a cleared hall | | | |
| Chrome on Windows | Overwrite prompt | | | |
| Safari on Mac | Continue from an uncleared hall | | | |
| Safari on Mac | Continue from a cleared hall | | | |
| Safari on Mac | Overwrite prompt | | | |
| Chrome on Android | Continue from an uncleared hall | | | |
| Chrome on Android | Continue from a cleared hall | | | |
| Chrome on Android | Overwrite prompt | | | |
| Safari on iPhone | Continue from an uncleared hall | | | |
| Safari on iPhone | Continue from a cleared hall | | | |
| Safari on iPhone | Overwrite prompt | | | |

## Failures

- Every failure gets its own card with the platform, the step, the evidence and the severity.
