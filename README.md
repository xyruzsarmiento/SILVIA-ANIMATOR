# Silvia Animator

A browser-based 2D and 3D story editor for Claude-generated Filipino story shorts. Includes the 40-shot Mang Jose example.

## Run

Install Node.js 22.12+ and run `npm ci`, then `npm run dev`. Use `npm test` for parser and timing tests. Build with `npm run build` and serve the resulting `dist` directory on any static host. Vercel can use the Vite preset.

## Create a short

1. Open **Claude prompt**. Replace [YOUR IDEA] and send the copied text to Claude. This app requires no Claude key.
2. Open **Paste story**, replace the editor contents with Claude’s reply and choose **Use story**. The last applied story is stored locally in this browser. **Mang Jose** restores the original sample in the editor. To try the 3D night scene, choose **3D shop demo** and **Use story**.
3. Preview in the default illustrated 2D style or switch to 3D. The editor renders 1080 × 1920 portrait, 1920 × 1080 landscape or 1080 × 1080 square video. The part badge uses the optional positive integer `part`. Captions are enabled by default. They use `cap` or `say` and follow the voice cues. 2D shows up to three white words per phrase. 3D uses up to two lines with one yellow keyword per phrase. Roblox shows one yellow word at a time. The fonts are bundled for both preview and export. Use the captions icon for a clean export.
4. Under **Audio**, upload a voice recording such as an MP3 or WAV. The editor automatically analyzes it in the browser. A separate music track can loop under the narration. Upload custom effects named after their cues, such as `ding.wav`. Audio stays in memory for the current session.
5. Preview the cuts. For a correction, select the shot under **Voice synced**, seek to the beginning of its line and click **Set start here**. The editor locks that cut and refits surrounding shots. **Reset timing**, replacing the voice or applying a story clears manual corrections.
6. Choose **Export video**. Select **30 FPS** (default) or **60 FPS** for both 2D and 3D. Supported browsers render every frame into an MP4 and mix the audio offline. At 60 FPS the animation runs at the same speed with twice as many samples. Allow more time and memory for longer exports. This can take longer than playback. The fallback records in real time using MP4 or WebM and can drop frames on slow devices. Keep the tab active during recording. Export respects mute, track volumes and the captions button.

## Roblox mode

Select **Roblox** next to 2D and 3D to render your current story with original block-style avatars, a town camera and one-word captions. Switching modes preserves the current story, position and voice timing. The last selected mode is remembered locally. Use **Claude prompt** while Roblox is selected to generate a compatible story.

Choose **Try “In This Town” story** and **Use story** to load the 11-shot example. This replaces the current script. Previous voice and music tracks are cleared automatically. The mode uses WebGL 2 and renders locally, without a Roblox account or a game connection.

- Set `style:'roblox'` on a STORY to select the mode when applying a script.
- Use `set:'town'`, `set:'sky'` or `set:'snow'` for the clock-tower street, floating bridges or snowy village. Existing locations also work. Choose `light:'gabi'` and `ulan:true` for a rainy night.
- Try `cam:'aerial', move:'fly', chars:[]` to open a story, then `cam:'follow'` with a walking character, `cam:'overhead'` for a top view or `move:'orbit'` for an arc.
- Customize the cast with hex colors for `skin`, `hair`, `shirt` and `pants`, plus `backpack:true`, `glasses:true` or `hat:'beanie'`. A character can use `pose:'gasp'`, `pose:'jump'`, `pose:'lookUp'` or `back:true` within a shot.
- Voice sync, caption toggle, aspect ratio and 30/60 FPS export work as in the other modes.

## 3D scenes

Use `set: 'tindahan'` for the sari-sari store, `base: 'tindera'` for the vendor or `base: 'rider'` for the helmeted rider. Use `ulan: true` with outdoor locations such as `set: 'eskinita'` to add rain and ripples. Set `light: 'gabi'` for the night palette. Use the **3D** switch to see these details. Interactive playback renders at half resolution for responsiveness. Paused frames and exports use the selected output dimensions.

## How voice timing works

Use a clean voice track that follows the script in order. Silvia measures speech energy every 20 milliseconds and looks for pauses. It chooses a sequence of cuts using pause length and estimated spoken syllables, then times subtitle words against speech within each shot. For example, in `{say: '"Dito na lang po, Tay." Araw-araw niya itong naririnig.', talk: 'lyka'}`, Lyka speaks only the quoted sentence. Silvia estimates the boundary using syllable counts and nearby pauses. It uses `say` even if you override `cap`. Use straight or curly double quotes for dialogue. An unquoted line with `talk` is treated as entirely spoken by that character. Omit `talk` for narration and use separate shots for different speakers. This estimates timing without transcribing the audio or identifying speakers. Background music mixed into the voice file, extra dialogue or long pauses can introduce errors. Use separate audio tracks for best results.

Without a voice track, each shot uses its optional `duration` in seconds or an estimate based on narration length. Adding a voice takes priority over these durations. Applying a full STORY with a different title, part or narration resets playback to shot 1 at 00:00, clears manual timing, voice and background music, and recalculates the duration. Custom effect files stay available by name. Visual edits with unchanged narration and standalone TULOY or PALIT blocks retain the recordings. Invalid input leaves the project intact.

A shot can play multiple effects, for example `sfx: ['ibon', 'my_kariton', {id:'hakbang', sa:0.5, lakas:0.4}]`. Upload a matching custom audio file for names without a built-in sound, such as `my_kariton.mp3`.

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
