#!/usr/bin/env python3
"""Útgáfa 0.11: aðeins útgáfunúmerið. Reiknikjarninn er óbreyttur frá 0.10."""
import io, pathlib, sys
p = pathlib.Path(__file__).resolve().parents[2] / 'src/core.js'
s = io.open(p, encoding='utf-8').read()
old = "var VERSION = '0.10';"
if s.count(old) != 1: sys.exit('p11_core: útgáfulínan fannst %d sinnum' % s.count(old))
io.open(p, 'w', encoding='utf-8').write(s.replace(old, "var VERSION = '0.11';"))
print('p11_core: útgáfa 0.11')
