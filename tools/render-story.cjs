const { spawn } = require('node:child_process');
const { mkdir, mkdtemp, rename, rm, symlink, writeFile } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const fps = 24;
const artDir = path.resolve(__dirname, '../art/story');
const outputDir = path.resolve(__dirname, '../dist/assets');
const movies = {
  opening: [
    { name: 'lobby', frames: 72, zoom: .082, focus: [.49, .48] },
    { name: 'desk', frames: 99, zoom: .045, focus: [.50, .47], keyframes: true },
    { name: 'challenge', frames: 81, zoom: .059, focus: [.47, .47], keyframes: true },
  ],
  ending: [
    { name: 'deployed', frames: 75, zoom: .068, focus: [.50, .47] },
    { name: 'elevator', frames: 81, zoom: .080, focus: [.50, .50], doors: true },
  ],
};

function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(`FFmpeg exited with status ${code}`)));
  });
}

async function renderShot(shot, index, lastIndex, directory) {
  const original = path.join(artDir, shot.name + '.webp');
  const edited = path.join(artDir, shot.name + '-end.webp');
  const normalize = 'scale=1408:792:force_original_aspect_ratio=increase,crop=1408:792';
  let input, timeline = '';
  if (shot.keyframes) {
    const midpoint = path.join(artDir, shot.name + '-mid.webp');
    const pattern = path.join(directory, shot.name + '-%02d.webp');
    const keyframeRate = 6;
    const frames = Math.ceil(shot.frames / fps * keyframeRate) + 3;
    for (let i = 0; i < frames; i++) {
      const name = pattern.replace('%02d', String(i).padStart(2, '0'));
      const source = i <= keyframeRate ? original : i === keyframeRate + 1 ? midpoint : edited;
      await symlink(source, name);
    }
    input = ['-framerate', String(keyframeRate), '-i', pattern];
    timeline = `minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,`;
  } else {
    input = ['-loop', '1', '-framerate', String(fps), '-i', original];
  }

  const [x, y] = shot.focus;
  const camera = `zoompan=z='1.025+${shot.zoom}*on/${shot.frames - 1}'`
    + `:x='(iw-iw/zoom)*${x}':y='(ih-ih/zoom)*${y}':d=1:s=1280x720:fps=${fps}`;
  const trim = 'crop=1280:600:0:60,setsar=1,format=yuv420p';
  const fades = [
    index === 0 ? 'fade=t=in:s=0:n=10' : '',
    index === lastIndex ? `fade=t=out:s=${shot.frames - 13}:n=13` : '',
  ].filter(Boolean);
  const finish = [camera, trim, ...fades].join(',');
  let filter = ['-filter_threads', '2', '-vf', `${normalize},${timeline}${finish}`];
  if (shot.doors) {
    input.push('-loop', '1', '-framerate', String(fps), '-i', edited);
    // Reveal the new interior outward from the center seam as the doors slide apart.
    const opening = 'W*.121*clip((T-.62)/1.40,0,1)';
    const reveal = `if(between(Y,H*.232,H*.744)*lt(abs(X-W*.50),${opening}),B,A)`;
    filter = ['-filter_complex_threads', '2', '-filter_complex',
      `[0:v]${normalize}[closed];[1:v]${normalize}[open];`
      + `[closed][open]blend=all_expr='${reveal}',${finish}[shot]`, '-map', '[shot]'];
  }
  const output = path.join(directory, shot.name + '.mp4');
  await ffmpeg([...input, ...filter, '-frames:v', String(shot.frames),
    '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-threads', '3', output]);
  return output;
}

async function renderMovie(name, shots, root) {
  const directory = path.join(root, name);
  await mkdir(directory);
  const clips = [];
  for (const [i, shot] of shots.entries()) clips.push(await renderShot(shot, i, shots.length - 1, directory));
  const listing = path.join(directory, 'shots.txt');
  await writeFile(listing, clips.map(file => `file '${path.basename(file)}'`).join('\n') + '\n');
  const destination = path.join(outputDir, `story-${name}.mp4`);
  const temporary = destination + '.tmp';
  const duration = shots.reduce((sum, shot) => sum + shot.frames, 0) / fps;
  const rootTone = name === 'ending' ? 65.4064 : 48.9994;
  const pad = `0.044*sin(2*PI*${rootTone}*t)*(0.72+0.28*cos(2*PI*0.47*t))`
    + `+0.019*sin(2*PI*${rootTone * 1.5}*t)+0.009*sin(2*PI*${rootTone * 2.002}*t)`;
  try {
    await ffmpeg([
      '-f', 'concat', '-safe', '0', '-i', listing,
      '-f', 'lavfi', '-i', `aevalsrc=${pad}|${pad}*0.90:s=48000:d=${duration}`,
      '-f', 'lavfi', '-i', `anoisesrc=c=pink:r=48000:a=0.035:d=${duration}:s=9134`,
      '-filter_complex',
      `[2:a]lowpass=f=2100,highpass=f=140[amb];[1:a][amb]amix=inputs=2:normalize=0,afade=t=in:d=0.65,afade=t=out:st=${duration - .75}:d=0.75[a]`,
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k',
      '-movflags', '+faststart', '-shortest', '-f', 'mp4', temporary,
    ]);
    await rename(temporary, destination);
    console.log(`Rendered ${destination}`);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function main() {
  const clip = process.argv[2];
  if (clip && !Object.hasOwn(movies, clip)) throw new Error('Choose opening or ending');
  const scratch = await mkdtemp(path.join(os.tmpdir(), 'udm-story-'));
  try {
    for (const [name, shots] of Object.entries(movies)) {
      if (!clip || clip === name) await renderMovie(name, shots, scratch);
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
