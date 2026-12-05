"""Smíðar frumgerð samvinnunnar í eina skrá: dist/samvinna.html. Letrið og einingin eru felld inn; ekkert er sótt af neti."""
import io, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = io.open(ROOT / 'proto/samvinna.src.html', encoding='utf-8').read()
font = io.open(ROOT / 'src/font.css', encoding='utf-8').read()
mod = io.open(ROOT / 'src/samvinna.js', encoding='utf-8').read()
assert src.count('/*FONT*/') == 1 and src.count('/*SAMVINNA*/') == 1 and '</script' not in mod
out = src.replace('/*FONT*/', font).replace('/*SAMVINNA*/', mod)
for bad in ('http://', 'https://'):
    assert bad not in out.replace('http://www.w3.org/2000/svg', ''), bad
(ROOT / 'dist').mkdir(exist_ok=True)
io.open(ROOT / 'dist/samvinna.html', 'w', encoding='utf-8').write(out)
print('dist/samvinna.html', len(out.encode('utf-8')))
