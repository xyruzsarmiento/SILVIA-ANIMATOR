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
export async function codecs({ width, height }) {
  if (!window.VideoEncoder || !window.AudioEncoder) return null;
  const video = await getFirstEncodableVideoCodec(["avc", "vp9"], {
    width,
    height,
    bitrate: 8000000,
  });
  const audio = await getFirstEncodableAudioCodec(["aac", "opus"], {
    sampleRate: 48000,
    numberOfChannels: 2,
    bitrate: 160000,
  });
  return video && audio ? { video, audio } : null;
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
  const output = new Output({
    format: new Mp4OutputFormat(),
    target: new BufferTarget(),
  });
  const frames = new CanvasSource(canvas, {
    codec: codec.video,
    bitrate: 8000000,
    keyFrameInterval: 2,
  });
  const sound = new AudioBufferSource({ codec: codec.audio, bitrate: 160000 });
  output.addVideoTrack(frames, { frameRate: 30 });
  output.addAudioTrack(sound);
  try {
    await output.start();
    signal.throwIfAborted();
    await sound.add(await mixdown(shots, duration, muted));
    sound.close();
    for (let i = 0; i < Math.ceil(duration * 30); i++) {
      signal.throwIfAborted();
      const timestamp = i / 30;
      draw(timestamp);
      await frames.add(timestamp, Math.min(1 / 30, duration - timestamp));
      if (i % 8 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    }
    frames.close();
    await output.finalize();
    return new Blob([output.target.buffer], { type: "video/mp4" });
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  }
}
