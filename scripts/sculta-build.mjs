#!/usr/bin/env node
/**
 * Sculta 3D Character & Prop Builder for roblox-remotion.
 *
 * Uses sculta-3d (pure-Rust WASM CAD/B-rep kernel) to generate watertight,
 * beveled .glb characters and props in milliseconds.
 *
 * Usage:
 *   node scripts/sculta-build.mjs --character cyber_knight [--preview]
 *   node scripts/sculta-build.mjs --all-characters [--preview]
 *   node scripts/sculta-build.mjs --file path/to/model.sculta --out public/assets/sculta/props/model.glb [--preview]
 */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadSculta} from 'sculta-3d';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHAR_OUT_DIR = join(ROOT, 'public', 'assets', 'sculta', 'characters');
const PREVIEW_OUT_DIR = join(ROOT, 'out', 'sculta');

export const SCULTA_CHARACTER_SCRIPTS = {
  cyber_knight: `
# Cyber Knight - Armored R6 character with glowing visor and shoulder pauldrons
LeftLeg = box(0.92, 0.92, 1.98, at=(-0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("armor_dark", color=(0.14, 0.17, 0.24), metallic=0.85, roughness=0.28)
RightLeg = box(0.92, 0.92, 1.98, at=(0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("armor_dark", color=(0.14, 0.17, 0.24), metallic=0.85, roughness=0.28)

_core = box(0.7, 0.25, 0.7, at=(0, 0.45, 3.1)) | bevel(all, 0.05)
Torso = box(1.96, 1.02, 1.98, at=(0, 0, 3.0)) | bevel(all, 0.09)
  | add(_core)
  | mat("armor_slate", color=(0.22, 0.27, 0.36), metallic=0.82, roughness=0.25)

_pauldron_l = box(1.12, 1.12, 0.55, at=(-1.52, 0, 3.82)) | bevel(all, 0.08)
LeftArm = box(0.9, 0.9, 1.94, at=(-1.5, 0, 2.98)) | bevel(all, 0.06)
  | add(_pauldron_l)
  | mat("armor_blue", color=(0.18, 0.42, 0.85), metallic=0.75, roughness=0.3)

_pauldron_r = box(1.12, 1.12, 0.55, at=(1.52, 0, 3.82)) | bevel(all, 0.08)
RightArm = box(0.9, 0.9, 1.94, at=(1.5, 0, 2.98)) | bevel(all, 0.06)
  | add(_pauldron_r)
  | mat("armor_blue", color=(0.18, 0.42, 0.85), metallic=0.75, roughness=0.3)

_crest = box(0.24, 1.28, 0.36, at=(0, 0, 5.32)) | bevel(all, 0.05)
Head = box(1.18, 1.18, 1.18, at=(0, 0, 4.62)) | bevel(all, 0.14)
  | add(_crest)
  | mat("helmet_silver", color=(0.72, 0.78, 0.86), metallic=0.9, roughness=0.2)

Visor = box(1.02, 0.22, 0.34, at=(0, 0.54, 4.68)) | bevel(all, 0.04)
  | mat("cyber_glow", color=(0.1, 0.88, 1.0), emissive=(0.1, 0.88, 1.0), emissive_strength=2.2, roughness=0.15)
`,

  blox_bot: `
# Blox Bot - Retro-futuristic R6 robot with antenna and glowing chest core
LeftLeg = box(0.9, 0.9, 1.96, at=(-0.5, 0, 0.98)) | bevel(all, 0.08)
  | mat("bot_steel", color=(0.45, 0.5, 0.56), metallic=0.85, roughness=0.28)
RightLeg = box(0.9, 0.9, 1.96, at=(0.5, 0, 0.98)) | bevel(all, 0.08)
  | mat("bot_steel", color=(0.45, 0.5, 0.56), metallic=0.85, roughness=0.28)

Torso = box(1.94, 1.04, 1.96, at=(0, 0, 3.0)) | bevel(all, 0.1)
  | mat("bot_teal", color=(0.12, 0.62, 0.68), metallic=0.65, roughness=0.32)

ChestCore = cyl(0.3, 0.18, axis=y, at=(0, 0.52, 3.15)) | bevel(all, 0.03)
  | mat("bot_core", color=(1.0, 0.72, 0.12), emissive=(1.0, 0.72, 0.12), emissive_strength=2.0)

LeftArm = box(0.86, 0.86, 1.92, at=(-1.48, 0, 2.98)) | bevel(all, 0.08)
  | mat("bot_steel", color=(0.55, 0.6, 0.66), metallic=0.85, roughness=0.25)
RightArm = box(0.86, 0.86, 1.92, at=(1.48, 0, 2.98)) | bevel(all, 0.08)
  | mat("bot_steel", color=(0.55, 0.6, 0.66), metallic=0.85, roughness=0.25)

_antenna = cyl(0.06, 0.55, at=(0, 0, 5.45))
_tip = sphere(0.12, at=(0, 0, 5.75))
Head = box(1.22, 1.14, 1.14, at=(0, 0, 4.62)) | bevel(all, 0.15)
  | add(_antenna)
  | add(_tip)
  | mat("bot_head", color=(0.76, 0.8, 0.85), metallic=0.75, roughness=0.25)
`,

  king_mayor: `
# King Mayor - Royal gold-trimmed R6 character with beveled crown
LeftLeg = box(0.92, 0.92, 1.98, at=(-0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("suit_black", color=(0.1, 0.11, 0.15), roughness=0.55)
RightLeg = box(0.92, 0.92, 1.98, at=(0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("suit_black", color=(0.1, 0.11, 0.15), roughness=0.55)

_lapel = box(0.32, 0.16, 1.3, at=(0, -0.48, 3.1)) | bevel(all, 0.04)
Torso = box(1.98, 1.02, 1.98, at=(0, 0, 3.0)) | bevel(all, 0.08)
  | add(_lapel)
  | mat("royal_crimson", color=(0.68, 0.1, 0.18), roughness=0.45)

LeftArm = box(0.9, 0.9, 1.94, at=(-1.5, 0, 2.98)) | bevel(all, 0.06)
  | mat("royal_crimson", color=(0.68, 0.1, 0.18), roughness=0.45)
RightArm = box(0.9, 0.9, 1.94, at=(1.5, 0, 2.98)) | bevel(all, 0.06)
  | mat("royal_crimson", color=(0.68, 0.1, 0.18), roughness=0.45)

Head = cyl(0.6, 1.18, segs=24, at=(0, 0, 4.62)) | bevel(top_rim, 0.2) | bevel(bottom_rim, 0.18)
  | mat("skin_warm", color=(0.95, 0.8, 0.66), roughness=0.55)

_crown_base = cyl(0.64, 0.28, segs=8, at=(0, 0, 5.32))
_crown_gem = box(0.22, 0.22, 0.22, at=(0, -0.56, 5.36)) | bevel(all, 0.04)
Crown = _crown_base | add(_crown_gem)
  | mat("royal_gold", color=(0.95, 0.76, 0.18), metallic=0.92, roughness=0.18)
`,

  giant_monster: `
# Giant Roblox Kaiju Monster - R6 blocky proportions, curved horns, dorsal spines, tail, rounded R6 head
LeftLeg = box(1.02, 1.04, 1.98, at=(-0.54, 0, 0.99)) | bevel(all, 0.07)
  | mat("kaiju_skin", color=(0.18, 0.22, 0.28), roughness=0.6)
RightLeg = box(1.02, 1.04, 1.98, at=(0.54, 0, 0.99)) | bevel(all, 0.07)
  | mat("kaiju_skin", color=(0.18, 0.22, 0.28), roughness=0.6)

_belly = box(1.38, 0.24, 1.55, at=(0, -0.48, 2.95)) | bevel(all, 0.06)
_spine1 = cone(0.24, 0.04, 0.65) | rot(75, 0, 0) | move(0, 0.62, 3.6)
_spine2 = cone(0.26, 0.04, 0.7) | rot(85, 0, 0) | move(0, 0.64, 2.9)
_tail = box(0.55, 1.35, 0.55, at=(0, 1.05, 2.15)) | bevel(all, 0.08)
Torso = box(2.16, 1.12, 2.02, at=(0, 0, 3.0)) | bevel(all, 0.09)
  | add(_belly)
  | add(_spine1)
  | add(_spine2)
  | add(_tail)
  | mat("kaiju_torso", color=(0.14, 0.32, 0.24), roughness=0.52)

_sp_l = cone(0.42, 0.06, 0.7) | rot(0, -25, 0) | move(-1.62, 0, 4.1)
LeftArm = box(0.98, 0.98, 2.0, at=(-1.6, 0, 2.98)) | bevel(all, 0.07)
  | add(_sp_l)
  | mat("kaiju_arms", color=(0.18, 0.38, 0.28), roughness=0.55)

_sp_r = cone(0.42, 0.06, 0.7) | rot(0, 25, 0) | move(1.62, 0, 4.1)
RightArm = box(0.98, 0.98, 2.0, at=(1.6, 0, 2.98)) | bevel(all, 0.07)
  | add(_sp_r)
  | mat("kaiju_arms", color=(0.18, 0.38, 0.28), roughness=0.55)

# Rounded Roblox R6 Head so FACE_EMOTIONS mount cleanly on +Z front
Head = cyl(0.62, 1.2, segs=24, at=(0, 0, 4.62)) | bevel(top_rim, 0.2) | bevel(bottom_rim, 0.18)
  | mat("kaiju_head", color=(0.22, 0.46, 0.34), roughness=0.5)

_horn_l = cone(0.2, 0.03, 0.85) | rot(-15, -22, 0) | move(-0.48, -0.08, 5.42)
_horn_r = cone(0.2, 0.03, 0.85) | rot(-15, 22, 0) | move(0.48, -0.08, 5.42)
Helmet = _horn_l | add(_horn_r)
  | mat("kaiju_horns", color=(0.88, 0.22, 0.16), emissive=(0.6, 0.08, 0.04), emissive_strength=0.6, roughness=0.3)
`,
};

function hexToRgbTuple(hex, fallback) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
  return `(${r}, ${g}, ${b})`;
}

function generateCustomCharacterScript({color, accent, skin, hat}) {
  const mainRgb = hexToRgbTuple(color, '(0.20, 0.45, 0.85)');
  const accentRgb = hexToRgbTuple(accent, '(0.95, 0.72, 0.18)');
  const skinRgb = hexToRgbTuple(skin, '(0.95, 0.80, 0.66)');

  let hatBlock = '';
  if (hat === 'crown') {
    hatBlock = `
Crown = cyl(0.64, 0.28, segs=8, at=(0, 0, 5.32))
  | mat("hat_gold", color=${accentRgb}, metallic=0.9, roughness=0.2)`;
  } else if (hat === 'visor') {
    hatBlock = `
Visor = box(1.02, 0.22, 0.34, at=(0, -0.54, 4.68)) | bevel(all, 0.04)
  | mat("hat_visor", color=${accentRgb}, emissive=${accentRgb}, emissive_strength=2.0)`;
  } else if (hat === 'tophat') {
    hatBlock = `
_brim = cyl(0.82, 0.08, segs=16, at=(0, 0, 5.22))
_top = cyl(0.55, 0.65, segs=16, at=(0, 0, 5.58))
Helmet = _brim | add(_top) | mat("hat_tophat", color=(0.12, 0.12, 0.16), roughness=0.45)`;
  } else if (hat === 'helmet') {
    hatBlock = `
Helmet = box(1.3, 1.3, 0.55, at=(0, 0, 5.1)) | bevel(all, 0.1)
  | mat("hat_helmet", color=${accentRgb}, metallic=0.75, roughness=0.25)`;
  }

  return `
LeftLeg = box(0.92, 0.92, 1.98, at=(-0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("legs", color=(0.14, 0.16, 0.22), roughness=0.55)
RightLeg = box(0.92, 0.92, 1.98, at=(0.5, 0, 0.99)) | bevel(all, 0.06)
  | mat("legs", color=(0.14, 0.16, 0.22), roughness=0.55)
Torso = box(1.98, 1.02, 1.98, at=(0, 0, 3.0)) | bevel(all, 0.08)
  | mat("torso", color=${mainRgb}, roughness=0.45)
LeftArm = box(0.9, 0.9, 1.94, at=(-1.5, 0, 2.98)) | bevel(all, 0.06)
  | mat("arms", color=${mainRgb}, roughness=0.45)
RightArm = box(0.9, 0.9, 1.94, at=(1.5, 0, 2.98)) | bevel(all, 0.06)
  | mat("arms", color=${mainRgb}, roughness=0.45)
Head = cyl(0.6, 1.18, segs=24, at=(0, 0, 4.62)) | bevel(top_rim, 0.2) | bevel(bottom_rim, 0.18)
  | mat("head", color=${skinRgb}, roughness=0.55)${hatBlock}
`;
}

async function buildScript({engine, code, outGlb, previewPng}) {
  const session = engine.createSession();
  try {
    const obs = session.eval(code, {strict: true});
    console.log(obs.text);
    const glbBytes = session.exportSceneBytes();
    mkdirSync(dirname(outGlb), {recursive: true});
    writeFileSync(outGlb, glbBytes);
    console.log(`  wrote ${outGlb} (${(glbBytes.length / 1024).toFixed(1)} KB)`);

    if (previewPng) {
      const pngBytes = session.exportScenePngBytes(512, 'iso');
      mkdirSync(dirname(previewPng), {recursive: true});
      writeFileSync(previewPng, pngBytes);
      console.log(`  wrote ${previewPng}`);
    }
  } finally {
    session.free();
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const flags = new Map();
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (!t.startsWith('--')) continue;
    const key = t.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      flags.set(key, next);
      i++;
    } else {
      flags.set(key, true);
    }
  }

  const preview = flags.get('preview') === true || typeof flags.get('preview') === 'string';
  const engine = await loadSculta();

  if (flags.get('all-characters') === true) {
    for (const [name, code] of Object.entries(SCULTA_CHARACTER_SCRIPTS)) {
      console.log(`Building Sculta character: ${name}`);
      await buildScript({
        engine,
        code,
        outGlb: join(CHAR_OUT_DIR, `${name}.glb`),
        previewPng: preview ? join(PREVIEW_OUT_DIR, `${name}.png`) : null,
      });
    }
    return;
  }

  const ensureName = flags.get('ensure');
  if (typeof ensureName === 'string') {
    const outGlb = join(CHAR_OUT_DIR, `${ensureName}.glb`);
    if (existsSync(outGlb) && flags.get('force') !== true) {
      console.log(`Sculta character "${ensureName}" already exists at ${outGlb}`);
      return;
    }
    const code =
      SCULTA_CHARACTER_SCRIPTS[ensureName] ??
      generateCustomCharacterScript({
        color: flags.get('color'),
        accent: flags.get('accent'),
        skin: flags.get('skin'),
        hat: flags.get('hat') ?? 'none',
      });
    console.log(`Ensuring Sculta character: ${ensureName}`);
    await buildScript({
      engine,
      code,
      outGlb,
      previewPng: preview ? join(PREVIEW_OUT_DIR, `${ensureName}.png`) : null,
    });
    return;
  }

  const charName = flags.get('character');
  if (typeof charName === 'string') {
    const code = SCULTA_CHARACTER_SCRIPTS[charName];
    if (!code) {
      console.error(`Unknown character "${charName}". Available: ${Object.keys(SCULTA_CHARACTER_SCRIPTS).join(', ')}`);
      process.exit(1);
    }
    console.log(`Building Sculta character: ${charName}`);
    await buildScript({
      engine,
      code,
      outGlb: join(CHAR_OUT_DIR, `${charName}.glb`),
      previewPng: preview ? join(PREVIEW_OUT_DIR, `${charName}.png`) : null,
    });
    return;
  }

  const file = flags.get('file');
  const out = flags.get('out');
  if (typeof file === 'string' && typeof out === 'string') {
    const code = readFileSync(resolve(file), 'utf8');
    await buildScript({
      engine,
      code,
      outGlb: resolve(out),
      previewPng: typeof flags.get('preview') === 'string' ? resolve(String(flags.get('preview'))) : null,
    });
    return;
  }

  console.log('Usage:');
  console.log('  node scripts/sculta-build.mjs --all-characters [--preview]');
  console.log('  node scripts/sculta-build.mjs --character <name> [--preview]');
  console.log('  node scripts/sculta-build.mjs --file <model.sculta> --out <out.glb> [--preview <out.png>]');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
