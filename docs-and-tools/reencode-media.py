#!/usr/bin/env python3
"""Re-encode the unit's raster images, keeping every file's REAL type (PNG stays PNG, JPEG stays
JPEG — unit-owner constraint 2026-11-03, BOOT-AND-RESUME-HARDENING §2.4), downsized to 2 x the
box each one is drawn in.

Ported from methodica-science-materials-uses-01/docs-and-tools/reencode-media.py (2026-12-03; itself
temp-volume-01's, from methodica-science-mass-measure-01). The files keep their NAMES: the CDN folder
of this unit holds only a foreign build ("מדידת מסה"), never this unit's media, so every media URL is
new. After the first deployment a changed image needs a new name (guide §15.2 rule 6).

Never shipped (docs-and-tools/ is outside the package allowlist). Run from the unit root:

    python -I docs-and-tools/reencode-media.py --dry-run [--only NAME ...]
    python -I docs-and-tools/reencode-media.py --apply   [--only NAME ...]

Rules:
  * only files >= MIN_BYTES; SVG never touched
  * target size = 2 x the largest box in docs-and-tools/media-display-boxes.json (cover rule: the
    larger of the two ratios), never upscaled; a shrink below 10 % is skipped
  * PNG: LANCZOS resize -> libimagequant 256-colour palette (dithered, alpha kept, quality floor 70 —
    an image that cannot reach it stays 24-bit, the banding guard) -> oxipng -o4 --strip safe
  * JPEG: LANCZOS resize -> Pillow quality 82, progressive, optimize, EXIF dropped
  * an output larger than its input is discarded, and so is a JPEG that was only re-encoded (not
    resized) for less than 10 % — a second lossy generation is not worth that: "kept (no gain)"
  * --apply: overwrites the file; rows -> docs-and-tools/reencode-rows.md
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path

from PIL import Image, ImageOps
import imagequant

ROOT = Path(__file__).resolve().parent.parent
BOXES = json.loads((ROOT / 'docs-and-tools' / 'media-display-boxes.json').read_text('utf-8'))
ROWS_OUT = ROOT / 'docs-and-tools' / 'reencode-rows.md'

PNG_MIN_Q, PNG_MAX_Q, JPG_Q = 70, 95, 82
MIN_SHRINK = 0.90          # scale >= this: no resample
MIN_BYTES = 100 * 1024     # smaller files are not worth touching
IMG_EXT = {'.png', '.jpg', '.jpeg'}
EXT_FOR = {'PNG': '.png', 'JPEG': '.jpg'}
LOSSLESS = set()   # oxipng only (none)


def asset_files():
    dirs = sorted(ROOT.glob('*-0[1-9]/assets/img')) + [ROOT / 'unit-assets' / 'img']
    out = []
    for d in dirs:
        if d.is_dir():
            out += sorted(x for x in d.iterdir() if x.is_file() and x.suffix.lower() in IMG_EXT)
    return out


def target_scale(name, nat_w, nat_h):
    boxes = BOXES.get(name)
    if not boxes:
        return 1.0, None
    s = max(max(bw / nat_w, bh / nat_h) for bw, bh in boxes)   # cover: the larger ratio
    biggest = max(boxes, key=lambda b: b[0] * b[1])
    return min(1.0, 2.0 * s), biggest


def rel(p):
    return p.relative_to(ROOT).as_posix()


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f'{cmd[0]} failed: {r.stderr[-800:]}')
    return r.stdout


def main(apply, only):
    rows, saved, total_before = [], 0, 0
    for f in asset_files():
        if only and f.name not in only:
            continue
        before = f.stat().st_size
        if before < MIN_BYTES:
            continue
        total_before += before
        im = Image.open(f); im.load()
        fmt = im.format
        if fmt not in EXT_FOR or f.suffix.lower() not in ('.png',) + (('.jpg', '.jpeg') if fmt == 'JPEG' else ()):
            print(f'{rel(f):78} skipped: format {fmt} under extension {f.suffix}')
            continue
        nat = im.size
        scale, box = target_scale(f.name, *nat)
        ops, params = [], []
        tmpdir = Path(tempfile.mkdtemp())
        out = tmpdir / f.name
        work = im
        if scale < MIN_SHRINK:
            new = (max(1, round(nat[0] * scale)), max(1, round(nat[1] * scale)))
            work = ImageOps.exif_transpose(im).resize(new, Image.LANCZOS)
            ops.append('resize'); params.append(f'LANCZOS {nat[0]}x{nat[1]} -> {new[0]}x{new[1]} (2 x box {box[0]}x{box[1]})')
        else:
            new = nat
        if fmt == 'PNG' and f.name in LOSSLESS:
            shutil.copyfile(f, out)
            run(['oxipng', '-o', '4', '--strip', 'safe', '-q', str(out)])
            ops.append('lossless'); params.append('oxipng -o4 --strip safe only (pixels unchanged)')
        elif fmt == 'PNG':
            rgba = work.convert('RGBA')
            try:
                q = imagequant.quantize_pil_image(rgba, dithering_level=1.0, max_colors=256, min_quality=PNG_MIN_Q, max_quality=PNG_MAX_Q)
                q.save(out, 'PNG', optimize=True)
                ops.append('quantize'); params.append(f'libimagequant 256 colours, dither 1.0, quality {PNG_MIN_Q}-{PNG_MAX_Q}')
            except RuntimeError:
                (rgba if im.mode in ('RGBA', 'LA', 'P') else work.convert('RGB')).save(out, 'PNG', optimize=True)
                params.append(f'palette refused below quality {PNG_MIN_Q}: kept 24-bit')
            run(['oxipng', '-o', '4', '--strip', 'safe', '-q', str(out)])
            params.append('oxipng -o4 --strip safe')
        else:
            work.convert('RGB').save(out, 'JPEG', quality=JPG_Q, optimize=True, progressive=True)
            ops.append('reencode'); params.append(f'Pillow JPEG q{JPG_Q} progressive optimize, EXIF dropped')
        after = out.stat().st_size
        op = '+'.join(ops) if ops else 'reencode'
        if after >= before or (not ops[:1] == ['resize'] and fmt == 'JPEG' and after > MIN_SHRINK * before):
            verdict, after_eff, new = 'kept (no gain)', before, nat
        else:
            verdict, after_eff = 'written', after
            if apply:
                shutil.copyfile(out, f)
        shutil.rmtree(tmpdir, ignore_errors=True)
        saved += before - after_eff
        boxtxt = f'{box[0]}x{box[1]}' if box else 'none: native kept'
        rows.append(f'| {op} | `{rel(f)}` | {before:,} | {after_eff:,} | {nat[0]}x{nat[1]} | {new[0]}x{new[1]} | {boxtxt} | {"; ".join(params)} | {verdict} |')
        print(f'{rel(f):78} {before:>9,} -> {after_eff:>9,}  {nat[0]}x{nat[1]}->{new[0]}x{new[1]:<5} {op:16} {verdict}')
    hdr = '| op | file | bytes before | bytes after | px before | px after | box | parameters | verdict |\n|---|---|---|---|---|---|---|---|---|\n'
    if apply:
        ROWS_OUT.write_text(hdr + '\n'.join(rows) + '\n', 'utf-8', newline='\n')
    print(f'\n{len(rows)} files, {total_before:,} -> {total_before - saved:,} bytes ({saved:,} saved)'
          f'{" (dry run — nothing written)" if not apply else "; rows -> " + rel(ROWS_OUT)}')


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--apply' not in args and '--dry-run' not in args:
        sys.exit(__doc__)
    only = set(args[args.index('--only') + 1:]) if '--only' in args else set()
    only -= {'--apply', '--dry-run'}
    main('--apply' in args, only)
