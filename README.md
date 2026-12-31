# Silvia Animator

A browser-based 2D and 3D story editor for Claude-generated Filipino story shorts. Includes the 40-shot Mang Jose example.

## Run

Install Node.js 22.12+ and run `npm ci`, then `npm run dev`. Use `npm test` for parser and timing tests. Build with `npm run build` and serve the resulting `dist` directory on any static host. Vercel can use the Vite preset.

## Create a short

1. Open **Claude prompt**. Replace [YOUR IDEA] and send the copied text to Claude. This app requires no Claude key.
2. Open **Paste story**, replace the editor contents with Claude’s reply and choose **Use story**. The last applied story is stored locally in this browser. **Load example** puts the sample back in the editor.
3. Pick 2D or 3D, choose a frame size, and click a shot to jump. The captions button toggles highlighted subtitles. The space bar toggles playback when the stage or page has focus.
4. Under **Audio**, upload a voice recording and choose **Sync voice** to stretch the sequence proportionally. Each shot uses its duration in seconds or an estimate from its word count. For precise timing, enter explicit durations in the story. Sync does not transcribe audio. Reapply sync after changing the script.
5. Upload optional looping music and custom sound files named after cues, such as `ding.wav`. Built-in synthesized effects play when available. Audio stays in memory for this session. Remove or replace it when switching stories.
6. Choose **Export video** and keep the tab visible. Recording runs at normal speed and includes enabled captions and unmuted audio. Browser MediaRecorder support determines the codecs and container. MP4 is preferred with WebM as a fallback. Performance depends on the device. Try 2D on slower hardware.

## Data format

The built-in Claude prompt lists the supported characters, actions, sets, props and cameras. The renderer uses preset models and procedural animation. New names can reuse a base. Unknown assets have generic fallbacks. Use JSON5 literals only. No JavaScript is executed.

```js
const STORY = {
  kuwento: 'Isang Umaga',
  cast: { jose: { base: 'lolo', shirt: '#4f7a5a' } },
  shots: [{
    say: 'Magandang umaga!', duration: 3, set: 'bahay',
    talk: 'jose', cam: 'close', move: 'push',
    chars: [{ id: 'jose', at: 'center', face: 'ngiti', pose: 'wave' }],
  }],
};
```

Silvia accepts a continuation after a STORY or by itself. A standalone PALIT updates a one-based shot number. These are Silvia’s own conventions.

```js
const TULOY = {shots: [{say:'Sa labas, sumikat ang araw.',set:'eskinita',chars:[]}]};
```

```js
const PALIT = {shot:1, changes:{move:'pull',duration:4}};
```
