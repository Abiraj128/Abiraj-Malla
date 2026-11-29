#!/usr/bin/env python3
"""STEP 3 of the edit workflow: the planning document.

Builds planning.html from a transcript: script lines on the RIGHT, empty plan boxes on
the LEFT (scene type, theme, cinematic text, what to build, reference). Fill it in the
browser, press "Copy plan", paste the plan back to Claude.

Usage: python3 make-planning-doc.py transcript.srt|transcript.json [out.html] [--merge 2.5]
  --merge N  joins consecutive lines until a block is ~N seconds (default 2.5s,
             matches the 0.5-3s scene rhythm of the style).
"""
import html, json, re, sys

SCENES = ["aroll", "object", "phone", "orbit", "listicle", "funnel", "script", "graph", "profile",
          "prompt", "pipeline", "selector", "users", "brain", "rings", "roadmap", "calendar",
          "illustration", "cta"]

def ts(s):
    h, m, rest = s.replace(',', '.').split(':')
    return int(h) * 3600 + int(m) * 60 + float(rest)

def read_srt(path):
    blocks = re.split(r'\n\s*\n', open(path, encoding='utf-8').read().strip())
    out = []
    for b in blocks:
        lines = [l for l in b.splitlines() if l.strip()]
        tl = next((l for l in lines if '-->' in l), None)
        if not tl:
            continue
        a, z = [x.strip() for x in tl.split('-->')]
        text = ' '.join(lines[lines.index(tl) + 1:])
        out.append((ts(a), ts(z.split()[0]), text))
    return out

def read_json(path):
    data = json.load(open(path, encoding='utf-8'))
    return [(s['start'], s['end'], s['text'].strip()) for s in data.get('segments', [])]

def merge(segs, target):
    out, cur = [], None
    for a, z, t in segs:
        if cur is None:
            cur = [a, z, t]
        elif z - cur[0] <= target:
            cur[1], cur[2] = z, cur[2] + ' ' + t
        else:
            out.append(tuple(cur)); cur = [a, z, t]
    if cur:
        out.append(tuple(cur))
    return out

def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__); sys.exit(1)
    target = 2.5
    if '--merge' in args:
        i = args.index('--merge'); target = float(args[i + 1]); del args[i:i + 2]
    src = args[0]
    out = args[1] if len(args) > 1 else 'planning.html'
    segs = read_json(src) if src.endswith('.json') else read_srt(src)
    segs = merge(segs, target)
    opts = ''.join(f'<option>{s}</option>' for s in SCENES)
    rows = []
    for i, (a, z, t) in enumerate(segs):
        rows.append(f'''
<div class="row" data-from="{a:.2f}" data-to="{z:.2f}">
  <div class="plan">
    <div class="meta"><b>#{i+1}</b>
      <select class="type"><option value="">scene type…</option>{opts}</select>
      <select class="theme"><option>dark</option><option>light</option></select>
    </div>
    <input class="text" placeholder="Cinematic text (6-7 words). Put the emphasis after a |  e.g.  This business is | very simple">
    <textarea class="build" placeholder="What to build: shapes, icons, what moves, when. Be specific."></textarea>
    <input class="ref" placeholder="Reference (image file / board frame / link)">
  </div>
  <div class="script"><span class="t">{a:.1f}s – {z:.1f}s</span><p>{html.escape(t)}</p></div>
</div>''')
    page = f'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Edit Planning Doc</title><style>
:root{{--bg:#f4f2ed;--card:#fff;--ink:#1a1a1a;--mut:#777;--red:#e5322d;--line:#ddd}}
@media (prefers-color-scheme:dark){{:root{{--bg:#161616;--card:#232323;--ink:#f2f0eb;--mut:#999;--line:#333}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 Inter,system-ui,sans-serif}}
header{{position:sticky;top:0;background:var(--bg);padding:16px;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:center;z-index:2}}
h1{{font-size:18px;margin:0;flex:1}} button{{background:var(--red);color:#fff;border:0;border-radius:999px;padding:10px 20px;font-weight:700;cursor:pointer}}
main{{max-width:1100px;margin:0 auto;padding:16px}}
.row{{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;margin-bottom:12px}}
.plan,.script{{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px}}
.plan{{display:flex;flex-direction:column;gap:8px}} .meta{{display:flex;gap:8px;align-items:center}}
input,textarea,select{{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:10px;padding:8px;width:100%;box-sizing:border-box}}
select{{width:auto}} textarea{{min-height:64px;resize:vertical}}
.t{{color:var(--red);font-weight:700;font-size:13px}} .script p{{margin:6px 0 0;font-size:17px}}
@media (max-width:700px){{.row{{grid-template-columns:1fr}} .script{{order:-1}}}}
</style></head><body>
<header><h1>Planning doc — left: what to build · right: what is said</h1><button id="copy">Copy plan</button></header>
<main>{''.join(rows)}</main>
<script>
const KEY='planning:'+location.pathname;
const fields=[...document.querySelectorAll('input,textarea,select')];
try{{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');fields.forEach((f,i)=>{{if(saved[i]!=null)f.value=saved[i]}})}}catch(e){{}}
document.addEventListener('input',()=>{{try{{localStorage.setItem(KEY,JSON.stringify(fields.map(f=>f.value)))}}catch(e){{}}}});
document.getElementById('copy').onclick=async()=>{{
  const rows=[...document.querySelectorAll('.row')].map((r,i)=>{{
    const q=s=>r.querySelector(s).value.trim();
    return `### Scene ${{i+1}} (${{r.dataset.from}}s – ${{r.dataset.to}}s)\\n- Script: "${{r.querySelector('.script p').textContent}}"\\n- Type: ${{q('.type')||'(decide)'}} · Theme: ${{q('.theme')}}\\n- Cinematic text: ${{q('.text')||'(write from script)'}}\\n- Build: ${{q('.build')||'(use best judgment from the skill rules)'}}\\n- Reference: ${{q('.ref')||'none'}}`;
  }});
  const txt='# EDIT PLAN\\nEdit this clip in the Kallaway style following this plan exactly.\\n\\n'+rows.join('\\n\\n');
  try{{await navigator.clipboard.writeText(txt);}}catch(e){{const w=window.open('');w.document.body.innerText=txt;}}
  document.getElementById('copy').textContent='Copied ✓';setTimeout(()=>document.getElementById('copy').textContent='Copy plan',1500);
}};
</script></body></html>'''
    open(out, 'w', encoding='utf-8').write(page)
    print(f'{len(segs)} blocks -> {out}')

if __name__ == '__main__':
    main()
