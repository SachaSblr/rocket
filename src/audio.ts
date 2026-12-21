let ctx: AudioContext, master: GainNode, buffer: AudioBuffer;
export function audio(mute: boolean, reset = false) {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  if (reset || !master) {
    master?.disconnect();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  master.gain.value = mute ? 0 : 0.42;
}
export function play(
  hz: number,
  end: number,
  length: number,
  volume = 0.24,
  type: OscillatorType | "noise" = "sine",
  delay = 0,
  attack = 0.009,
) {
  if (!master) return;
  const t = ctx.currentTime + delay,
    g = ctx.createGain();
  g.connect(master);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  let freq: AudioParam, src: AudioScheduledSourceNode;
  if (type === "noise") {
    const s = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    s.buffer = buffer;
    s.loop = true;
    s.connect(filter);
    filter.connect(g);
    src = s;
    freq = filter.frequency;
  } else {
    const s = ctx.createOscillator();
    s.type = type;
    src = s;
    s.connect(g);
    freq = s.frequency;
  }
  freq.setValueAtTime(hz, t);
  freq.exponentialRampToValueAtTime(end, t + length);
  src.start(t);
  src.stop(t + length);
  src.onended = () => g.disconnect();
}
export function countdownWord(value: number) {
  if (!master || value < 1 || value > 5 || typeof speechSynthesis === "undefined") return;
  const words = ["", "Один", "Два", "Три", "Четыре", "Пять"];
  const utterance = new SpeechSynthesisUtterance(words[value]);
  utterance.lang = "ru-RU";
  utterance.rate = 0.78;
  utterance.pitch = 0.72;
  utterance.volume = 1;
  speechSynthesis.speak(utterance);
}
export function hit(heavy = false) {
  play(heavy ? 95 : 190, 36, 0.66, 0.69, "triangle");
  play(heavy ? 550 : 2850, 150, 0.37, 0.62, "noise");
  play(heavy ? 136 : 1350, heavy ? 83 : 1220, 0.28, 0.12);
}
export function chime() {
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
    play(f, f, 2.6, 0.2, "sine", i * 0.13),
  );
}
