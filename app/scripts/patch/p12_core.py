"""Útgáfa 0.12, kjarni: forsendur heimilisins í einni setningu, verk um athugun á stöðum og eitt næsta verk í senn.
Ekkert hér breytir reikningi á magni eða dögum: svör í uppsetningu eru forsendur, ekki staðfesting."""
import io, json, subprocess
pairs = [
 ["  var VERSION = '0.11';", "  var VERSION = '0.12';"],
 ["  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu.",
  io.open('scripts/patch/p12_core.js', encoding='utf-8').read() + "  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu."],
 ["    spanDays: spanDays, quickDaily: quickDaily, quickLines: quickLines,",
  "    OUTAGE_Q: OUTAGE_Q, OUTAGE_V: OUTAGE_V, placeAt: placeAt, outageVal: outageVal, placeTasks: placeTasks, nextTasks: nextTasks, setupSentence: setupSentence, bandTotal: bandTotal,\n    spanDays: spanDays, quickDaily: quickDaily, quickLines: quickLines,"],
]
subprocess.run(['python3', 'scripts/patch/rep.py', 'src/core.js'], input=json.dumps(pairs).encode(), check=True)
