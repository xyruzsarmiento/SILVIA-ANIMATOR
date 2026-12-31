import {
  Output,
  Mp4OutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
} from "mediabunny";
import { mixdown } from "./sound.js";
export async function codecs({ width, height }, frameRate = 30) {
  if (!window.VideoEncoder || !window.AudioEncoder) return null;
  const bitrate = frameRate === 60 ? 14000000 : 8000000;
  const video = await getFirstEncodableVideoCodec(["avc", "vp9"], {
    width,
    height,
    bitrate,
    frameRate,
  });
  const audio = await getFirstEncodableAudioCodec(["aac", "opus"], {
    sampleRate: 48000,
    numberOfChannels: 2,
    bitrate: 160000,
  });
  return video && audio ? { video, audio, frameRate, bitrate } : null;
}
export function* frameTimes(duration, frameRate) {
  if (
    ![30, 60].includes(frameRate) ||
    !Number.isFinite(duration) ||
    duration <= 0
  )
    throw new RangeError("Invalid export timing");
  const count = Math.ceil(duration * frameRate - 1e-8);
  for (let i = 0; i < count; i++) yield i / frameRate;
}
export async function encode(
  canvas,
  codec,
  draw,
  shots,
  duration,
  muted,
  signal,
) {
  const { frameRate, bitrate } = codec;
  const output = new Output({
    format: new Mp4OutputFormat(),
    target: new BufferTarget(),
  });
  const frames = new CanvasSource(canvas, {
    codec: codec.video,
    bitrate,
    keyFrameInterval: 2,
  });
  const sound = new AudioBufferSource({ codec: codec.audio, bitrate: 160000 });
  output.addVideoTrack(frames, { frameRate });
  output.addAudioTrack(sound);
  try {
    await output.start();
    signal.throwIfAborted();
    await sound.add(await mixdown(shots, duration, muted));
    sound.close();
    let i = 0;
    for (const timestamp of frameTimes(duration, frameRate)) {
      signal.throwIfAborted();

      draw(timestamp);
      await frames.add(timestamp, 1 / frameRate);
      if (++i % 8 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    }
    frames.close();
    await output.finalize();
    return new Blob([output.target.buffer], { type: "video/mp4" });
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  }
}
