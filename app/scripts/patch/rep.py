"""Nákvæm útskipting í skrá: rep.py SKRÁ, með pörum úr JSON á staðalinntaki [[gamalt, nýtt], ...]. Hvert gamalt verður að finnast nákvæmlega einu sinni."""
import io, json, sys
p = sys.argv[1]; s = io.open(p, encoding='utf-8').read()
for old, new in json.load(sys.stdin):
    assert s.count(old) == 1, (s.count(old), old[:100])
    s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print(p, len(s.encode('utf-8')))
