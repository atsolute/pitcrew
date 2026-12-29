# The README's video

"Out of fuel" is 54.4 seconds long, 1920x1080 at 60 frames a second, with sound. Everything in it is drawn and
synthesised by the code here. The terminal lines come from a real run of Pitcrew on a small made-up project, shortened.

GitHub plays a video in a README only from an upload link, so the film is not in the repository. The upload is in
[issue 16](https://github.com/atsolute/pitcrew/issues/16). Keep that issue: an upload opens for signed-out readers
only once it is posted somewhere public.

## Build it

You need Node.js 26, Python with `numpy` and `scipy`, FFmpeg and Microsoft Edge. For Chrome, set `CHANNEL=chrome`.
In this folder, with Bash:

```sh
npm install --no-save --no-package-lock --prefix . playwright-core@1.66.1
bash build.sh .5   # a quick draft at half size
bash build.sh      # full size, half an hour or more
```

The result is `work/film.mp4`. `PYTHON` names another Python. Delete `work/` after changing the film.

## Change it

| File | What it holds |
|---|---|
| `src/plan.mjs` | When everything happens, in beats, and how long each text stays |
| `src/film.js`, `src/props.js`, `src/kit.js` | The scenes, the drawings and the helpers |
| `src/sound.py` | The music and every effect |
| `index.html`, `src/shoot.mjs` | The page that draws a frame with motion blur, and the tool that records it |
| `src/check.py` | Reports jumps in the traced texts and the camera, and how long each planned text it finds can be read |

Run the checks after a change to the timing or the movement:

```sh
mkdir -p work
node src/plan.mjs
node src/shoot.mjs --probe work/all.json --from 0 --to 54.4
python src/check.py work/all.json
```

If the film gets longer or shorter, change 54.4 above and the 6.8-second parts in `build.sh`.

A new film needs a new upload. GitHub shows the file name above the player, so rename the film first, as in
`pitcrew-out-of-fuel.mp4`. Post it in an issue or a comment, check that the link opens when you are signed out,
then change the link in the main README.

## Fonts

The big letters are outlines of Anybody 6.0.1, made with `src/glyphs.py` (`fonttools`, `brotli` and `uharfbuzz`)
from `anybody-latin-standard-normal.woff2` in `@fontsource-variable/anybody`, weight 900 and widths 50, 100 and 150.
JetBrains Mono and Manrope are used as they are. All three are under the SIL Open Font License, beside the fonts in `assets/`.
