function norm(s) { return String(s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s']/gu, ' ').replace(/\s+/g, ' ').trim(); }
function toks(s) { var n = norm(s); return n ? n.split(' ') : []; }
function align(ref, hyp) {
  var n = ref.length, m = hyp.length, d = [], i, j;
  for (i = 0; i <= n; i++) { d[i] = []; for (j = 0; j <= m; j++) d[i][j] = i === 0 ? j : j === 0 ? i : 0; }
  for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1));
  var S = 0, D = 0, I = 0, subs = [];
  i = n; j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1)) { if (ref[i - 1] !== hyp[j - 1]) { S++; subs.push(ref[i - 1] + ' -> ' + hyp[j - 1]); } i--; j--; }
    else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { D++; i--; }
    else { I++; j--; }
  }
  return { S: S, D: D, I: I, subs: subs, n: n };
}
function lev(a, b) { return align(a.split(''), b.split('')); }
function parse(text) {
  var pairs = [], bad = 0;
  String(text || '').split(/\r?\n/).forEach(function (l) { if (!l.trim()) return; var p = l.split('|||'); if (p.length !== 2) { bad++; return; } pairs.push({ ref: p[0].trim(), hyp: p[1].trim() }); });
  return { pairs: pairs, bad: bad };
}
function evaluate(pairs) {
  var tot = { S: 0, D: 0, I: 0, n: 0 }, cer = { e: 0, n: 0 }, conf = {}, lines = [];
  pairs.forEach(function (p) {
    var a = align(toks(p.ref), toks(p.hyp)), errs = a.S + a.D + a.I;
    tot.S += a.S; tot.D += a.D; tot.I += a.I; tot.n += a.n;
    var c = lev(norm(p.ref), norm(p.hyp)); cer.e += c.S + c.D + c.I; cer.n += c.n;
    a.subs.forEach(function (s) { conf[s] = (conf[s] || 0) + 1; });
    lines.push({ ref: p.ref, hyp: p.hyp, wer: a.n ? errs / a.n : (errs ? 1 : 0), errs: errs });
  });
  var top = Object.keys(conf).sort(function (x, y) { return conf[y] - conf[x] || (x < y ? -1 : 1); }).slice(0, 8).map(function (k) { return { pair: k, count: conf[k] }; });
  return { wer: tot.n ? (tot.S + tot.D + tot.I) / tot.n : 0, cer: cer.n ? cer.e / cer.n : 0, S: tot.S, D: tot.D, I: tot.I, words: tot.n, lines: lines, top: top };
}
function run(inputs) {
  var p = parse(inputs[0]); if (!p.pairs.length) return { error: 'Use one pair per line: reference ||| hypothesis' };
  var r = evaluate(p.pairs), pc = function (x) { return (x * 100).toFixed(1) + '%'; };
  return {
    stats: [['word error rate', pc(r.wer)], ['character error rate', pc(r.cer)], ['substitutions', r.S], ['deletions', r.D], ['insertions', r.I], ['reference words', r.words]],
    table: { head: ['Line', 'WER', 'Reference', 'Hypothesis'], rows: r.lines.map(function (l, i) { return [i + 1, pc(l.wer), l.ref, l.hyp]; }) },
    items: r.top.map(function (t) { return { sev: t.count > 1 ? 'medium' : 'low', title: 'Confusion: ' + t.pair, text: t.count + ' time' + (t.count > 1 ? 's' : '') }; }).concat(p.bad ? [{ sev: 'low', title: p.bad + ' line(s) skipped', text: 'Missing the ||| separator.' }] : [])
  };
}
var SAMPLE_INPUTS = ['please book an appointment for tuesday at three pm ||| please book an appointment for two days at three pm\nmy number is nine eight seven six ||| my number is nine eight seven six five\ncan you call me back tomorrow ||| can you call me tomorrow\nthe invoice is for four thousand rupees ||| the invoice is for for thousand rupees\nthanks goodbye ||| thanks goodbye'];
