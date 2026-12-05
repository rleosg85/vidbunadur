"""Útgáfa 0.10, kjarni: gátlistar. Hak í gátlista er merkingin „til“ á sömu færslu, og á birgðum sem eyðast á dag
geymir færslan sd, dagana sem hakað er við. Greiningin „Hvað brestur fyrst?“ er óbreytt: hak gefur enga daga."""
import io, json, subprocess
pairs = [
 ["  var VERSION = '0.9';", "  var VERSION = '0.10';"],
 ["    else { r.o = 'n'; r.p = 'n'; r.pd = null; }\n    r.ov = v === 'n' ? 0 : 1;\n    r.u = now;\n    return r;\n  }",
  "    else { r.o = 'n'; r.p = 'n'; r.pd = null; }\n    if (v !== 'h' && v !== 'v' && v !== 'r' && r.sd != null) r.sd = null;      /* hak úr gátlista fylgir aðeins því sem er til */\n    r.ov = v === 'n' ? 0 : 1;\n    r.u = now;\n    return r;\n  }"],
 ["  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu.",
  io.open('scripts/patch/p10_quick.js', encoding='utf-8').read() + "\n  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu."],
 ["    setVerified: setVerified, verifiedAt: verifiedAt, ppRank: ppRank,\n",
  "    setVerified: setVerified, verifiedAt: verifiedAt, ppRank: ppRank,\n    spanDays: spanDays, quickDaily: quickDaily, quickLines: quickLines, quickStock: quickStock, quickList: quickList, quickQty: quickQty, quickState: quickState, quickTick: quickTick, quickCount: quickCount,\n"],
]
subprocess.run(['python3', 'scripts/patch/rep.py', 'src/core.js'], input=json.dumps(pairs).encode(), check=True)
