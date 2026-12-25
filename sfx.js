// SFX mengikuti waktu narasi:  node render.js sfx sfx.wav
const path = require('path'), cp = require('child_process');
module.exports = (total, out) => {
  const ev = [], at = (t, name, db, extra = {}) => ev.push({t, name, db, ...extra});
  at(0, 'amb_siang', -18, {dur: total, loop: true});
  at(0.05, 'shimmer', -18); at(3.65, 'cloth', -18);
  for (let t = 4.0; t < 8.6; t += .55) at(t, 'pop', -22);
  at(5.2, 'ding', -18); at(7.3, 'cloth', -16); at(8.7, 'pop', -13); at(10.5, 'shimmer', -10); at(10.7, 'coins', -16);
  for (let t = 12.2; t < 15.3; t += .7) at(t, 'pop', -22);
  at(15.6, 'ding', -13); at(18.1, 'wood', -17); at(20.85, 'shimmer', -10); at(20.95, 'pop', -9);
  at(22.68, 'popper', -12); at(22.75, 'woodslide', -13); at(23.4, 'thud', -12); at(24.6, 'shimmer', -12); at(25.0, 'ding', -14);
  for (let t = 27.15; t < 36.2; t += .42) { at(t, 'woodslide', -20); at(t + .1, 'dirt', -19); }
  for (let i = 0; i < 9; i++) at(27.95 + i * .92, 'thud', -15);
  at(34.1, 'pop', -12); at(34.5, 'hit', -18); at(36.55, 'cloth', -10); at(37.45, 'boom', -13); at(37.5, 'dirt', -12);
  at(38.9, 'pop', -12); at(40.5, 'woodslide', -16); at(41.0, 'woodslide', -16); at(44.0, 'wood', -10); at(46.5, 'hit', -15);
  at(48.3, 'pop', -12); at(49.75, 'hit', -10); at(50.3, 'pop', -13); at(49.7, 'amb_malam', -12, {dur: 1.5, loop: true});
  at(51.2, 'clap', -19, {dur: 2.0}); at(53.65, 'thud', -16); at(56.95, 'ding', -14);
  const args = ['-v', 'error', '-y', '-f', 'lavfi', '-t', String(total), '-i', 'anullsrc=r=48000:cl=stereo'], chains = [], labels = ['[0:a]'];
  ev.forEach((e, i) => {
    if (e.loop) args.push('-stream_loop', '-1');
    args.push('-i', path.join(__dirname, 'sfx', e.name + '.ogg'));
    const f = ['aformat=sample_rates=48000:channel_layouts=stereo'];
    if (e.dur) f.push(`atrim=0:${e.dur}`, 'afade=t=in:d=0.12', `afade=t=out:st=${Math.max(0, e.dur - .35).toFixed(2)}:d=0.35`);
    f.push(`volume=${e.db}dB`, `adelay=${Math.round(e.t * 1000)}:all=1`);
    chains.push(`[${i + 1}:a]${f.join(',')}[s${i}]`); labels.push(`[s${i}]`);
  });
  chains.push(`${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0,alimiter=limit=0.89:level=false[o]`);
  cp.execFileSync('ffmpeg', [...args, '-filter_complex', chains.join(';'), '-map', '[o]', '-c:a', 'pcm_s16le', out], {stdio: 'inherit'});
  console.log('sfx:', ev.length, 'suara');
};
