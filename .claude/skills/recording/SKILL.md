---
name: recording
description: Find out what something on a screen recording of First Life is - pull frames from the .mp4, tell what moves with the world from what stands still on the screen, and match a suspect (a noise texture, a HUD piece) against it. Use when the owner attaches a recording, video or .mp4 (Snipping Tool) and asks "what is this on screen", "what is that smudge / flicker / line", "kijk naar de opname".
argument-hint: "[path to the .mp4 | nothing for the newest Snipping Tool recording]"
---

# Recording

The owner records with the Windows Snipping Tool. Its files are in
`C:\Users\barth\AppData\Local\Packages\Microsoft.ScreenSketch_8wekyb3d8bbwe\TempState\Recordings\` (newest last by name, `YYYYMMDD-HHMM-SS.*.mp4`), 30 fps, a few to 20 seconds, any size the owner dragged.

**Everything goes in the scratchpad**: frames, averages, scripts. Nothing of it in the repo. Below, `$S` is the scratchpad, `$V` the recording.

## 1. ffmpeg

There is no ffmpeg on the PATH. The one shipped with Python's imageio works:

```bash
F=$(python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())")
"$F" -hide_banner -i "$V" 2>&1 | grep -E "Duration|Video:"     # length, size, fps
```

(Optional, if the owner wants one on the PATH: `winget install Gyan.FFmpeg`.)

## 2. Frames

```bash
mkdir -p "$S/rec/look" "$S/rec/f"
"$F" -hide_banner -loglevel error -i "$V" -vf fps=1,scale=1280:-1 "$S/rec/look/%03d.png"   # to look at with Read
"$F" -hide_banner -loglevel error -i "$V" -vf fps=4 "$S/rec/f/%03d.png"                    # full size, to measure
```

Look at a few of `look/` first and say what the scene is (title, chapter, under water or not, which way the camera goes). For a fast event (a jump, a pop) take `fps=30` over the second around it (`-ss 4.0 -t 1`).

## 3. Still on the glass, or moving with the world?

ImageMagick (`magick`) is installed. Over the measuring frames:

```bash
cd "$S/rec"
magick f/*.png -evaluate-sequence mean mean.png      # what stays put survives; the moving world blurs out
magick f/*.png -evaluate-sequence median median.png
magick f/*.png -evaluate-sequence min min.png        # darkest a pixel ever was: a dark smudge that never leaves
```

The plain mean is dominated by the sky and land. A band-pass per frame (fine blur minus wide blur, around grey) and then the mean of those keeps only detail, and only the detail that does not move:

```bash
mkdir -p bp
ls f/*.png | xargs -P 8 -I{} sh -c 'magick "{}" -colorspace gray \( -clone 0 -blur 0x1.5 \) \( -clone 0 -blur 0x25 \) -delete 0 -compose Mathematics -define compose:args=0,-1,1,0.5 -composite "bp/$(basename {})"'
magick bp/*.png -evaluate-sequence mean bpmean.png
magick bpmean.png -auto-level -resize 1280x bpmean_look.png    # look at this one
```

(`Mathematics` with `0,-1,1,0.5` is first minus second plus 50%, without guessing which way `-compose minus` subtracts. 36 frames of 1900x860 take about 20 s with `-P 8`.)

In `bpmean_look.png` the HUD stands out sharp; anything else that is sharp there is fixed on the screen too. To see one place by eye, crop it from frames far apart and set them side by side:

```bash
magick f/010.png f/020.png f/030.png -crop 400x300+700+200 +repage +append stack.png
```

If the thing is the same in all three while the strokes under it differ, it belongs to the screen, not the world.

## 4. Matching a suspect

When a screen-space texture is the suspect, rebuild it outside the game and cross-correlate. For `noiseTex` in `brush.js` (the `tNoise` tile, four channels), this writes its 256x256x4 bytes:

```js
// $S/scripts/noise.mjs   usage: node noise.mjs <repo>/brush.js noise.bin
import fs from 'fs';
const [,, src, out] = process.argv, js = fs.readFileSync(src, 'utf8');
const body = js.slice(js.indexOf('function noiseTex(){'), js.indexOf(' const t=new THREE.DataTexture(d,N,N)'));
fs.writeFileSync(out, Buffer.from(new Function(body + 'return d}; return noiseTex();')().buffer));
```

(If `noiseTex` has been rewritten, cut it out the same way: the loop that fills `d`, without three.js.)

Then match it against `bpmean.png` over a range of scales. The recording's pixels are not the canvas's pixels (Windows scaling, the snip's own scaling, and `renderer.setPixelRatio` in `resize()`), so the scale is searched; once it came out at 1.14 recording pixels per canvas pixel. `gl_FragCoord` counts y upward, hence the flip.

```python
# $S/scripts/xcorr.py   usage: python -I xcorr.py bpmean.png noise.bin a [smin smax step] [x0 y0 x1 y1]
import sys, numpy as np, imageio.v3 as iio
from scipy.ndimage import gaussian_filter, map_coordinates
img, tile, ch = sys.argv[1], sys.argv[2], 'rgba'.index(sys.argv[3])
smin, smax, step = (float(a) for a in (sys.argv[4:7] or (0.7, 2.0, 0.01)))
a = iio.imread(img).astype(np.float64)
if a.ndim == 3: a = a[..., :3].mean(-1)
H, W = a.shape
x0, y0, x1, y1 = (int(v) for v in (sys.argv[7:11] or (W//8, H//6, W*7//8, H*5//6)))   # keep the HUD out
a = a[y0:y1, x0:x1]; a = a - a.mean(); h, w = a.shape
t = np.pad(np.fromfile(tile, np.uint8).reshape(256, 256, 4)[..., ch].astype(np.float64), 1, mode='wrap')
FA = np.fft.rfft2(a); yy, xx = np.mgrid[0:h, 0:w].astype(np.float64); res = []
for s in np.arange(smin, smax + 1e-9, step):
    m = map_coordinates(t, [((h - 1 - yy) / s) % 256 + 1, (xx / s) % 256 + 1], order=1)
    m = gaussian_filter(m, 1.5) - gaussian_filter(m, 25); m -= m.mean()      # the same band-pass
    c = np.abs(np.fft.irfft2(FA * np.conj(np.fft.rfft2(m)), s=a.shape)) / (np.linalg.norm(a) * np.linalg.norm(m))
    res.append((c.max() / np.median(c), s, c.max(), np.unravel_index(c.argmax(), c.shape)))
res.sort(key=lambda r: -r[0])
for r in res[:5]: print('ratio %6.1f  scale %.3f  ncc %.3f  shift %s' % r)
print('median ratio over all scales %.1f' % np.median([r[0] for r in res]))
```

Reading it: `ratio` is the peak over the median of the correlation surface. Noise that does not match still gives 5 to 7 (the surface is smooth), so a match is a peak about 10x or more that **also** beats a control: the wrong channel, or scales far off. In the first trial (the 2026-12-11 22:54 recording, the tooth in the last pass, since removed) channel `a` gave 18 at scale 1.14, channel `r` 6.6, and a single frame 14 at the same scale and shift. A real match keeps the same shift over neighbouring scales. The full sweep takes about 40 s.

A HUD piece or anything else with a known look can be matched the same way: draw it at canvas size, band-pass it, correlate.

## 5. What is drawn in screen space in this game

Places to look when something stays on the glass:

- **The last pass in `paint.js`** (`postScene`, the shader over `tPic`): the glow, the crossing through the water surface (`uMix`, noise in screen space while it lasts), the tone curve, the vignette. `q` is `gl_FragCoord`: whatever it uses is fixed to the screen. The canvas weave and tooth (`tNoise` at `q/256.`, channel `a`) that used to be here were the smudges of the first recording and were taken out on 2026-12-11 (pull request 24); the rule since is that nothing is laid on the window, so a new fixed pattern there is a fault. To try section 4 against the old tooth, check out `36e87f9` in the scratchpad (`git show 36e87f9:brush.js`).
- **The HUD** in `index.html` and `hand/brushed.css`: `.frame`, `.legend::before` (the pale haze behind the caption), `#title::before`, `.ends span::before`, `#controls button::after`. These fade with `body.awake`, so they appear and go with the mouse.
- The mouse pointer itself, if the owner left it on the picture.

Anything else that looks fixed but moves a little with the camera (a stroke on the sky dome, the sun's glow) is in the world: it smears in `bpmean` rather than staying sharp.

## 6. Tell the owner

Say what it is, which line of code draws it, and how sure: what was measured (the scale, the ratio, the control) and what was only looked at. Then the fix is a normal change, with `/check`.
