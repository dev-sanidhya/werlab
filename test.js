const T=require('../mktest.js')(__dirname);const {ctx}=T;
T.eq('normalise',ctx.norm("Hello, World! It's 5pm."),"hello world it's 5pm");
T.eq('normalise keeps unicode letters',ctx.norm('नमस्ते दुनिया'),'नमस्ते दुनिया'.toLowerCase());
T.eq('tokens',ctx.toks('A  b, c'),['a','b','c']);T.eq('empty tokens',ctx.toks(''),[]);
// known alignments
let a=ctx.align(['the','cat','sat'],['the','cat','sit']);
T.eq('one substitution',[a.S,a.D,a.I],[1,0,0]);T.eq('substitution recorded',a.subs,['sat -> sit']);
a=ctx.align(['the','cat','sat'],['the','sat']);T.eq('one deletion',[a.S,a.D,a.I],[0,1,0]);
a=ctx.align(['the','cat'],['the','big','cat']);T.eq('one insertion',[a.S,a.D,a.I],[0,0,1]);
a=ctx.align(['a','b','c'],['a','b','c']);T.eq('perfect match',[a.S,a.D,a.I],[0,0,0]);
a=ctx.align(['a','b'],[]);T.eq('everything deleted',[a.S,a.D,a.I],[0,2,0]);
a=ctx.align([],['a','b']);T.eq('everything inserted',[a.S,a.D,a.I],[0,0,2]);
a=ctx.align(['a','b','c','d'],['x','b','y']);T.eq('mixed errors total 3',a.S+a.D+a.I,3);
// WER on a pair
let r=ctx.evaluate([{ref:'the cat sat',hyp:'the cat sit'}]);
T.near('wer 1 of 3',r.wer,1/3);
r=ctx.evaluate([{ref:'a b c d',hyp:'a b'}]);T.near('wer with deletions',r.wer,0.5);
r=ctx.evaluate([{ref:'a b',hyp:'a b c d'}]);T.near('wer can exceed 100%',r.wer,1);
r=ctx.evaluate([{ref:'one two',hyp:'one two'},{ref:'a b c d',hyp:'a x c d'}]);T.near('corpus wer pools errors, not averages',r.wer,1/6);
T.near('character error rate',ctx.evaluate([{ref:'cat',hyp:'cut'}]).cer,1/3);
T.eq('punctuation and case ignored',ctx.evaluate([{ref:'Hello, world!',hyp:'hello world'}]).wer,0);
// the sample
const p=ctx.parse(ctx.SAMPLE_INPUTS[0]);T.eq('five sample pairs',p.pairs.length,5);
const s=ctx.evaluate(p.pairs);
T.eq('sample substitutions, deletions, insertions',[s.S,s.D,s.I],[2,1,2]);
T.eq('sample reference words',s.words,11+6+5+7+2);
T.near('sample wer',s.wer,5/31,1e-9);
T.eq('most common confusion',s.top[0].count,1);
T.truthy('tuesday heard as two days is a substitution plus an insertion',s.top.some(t=>t.pair.indexOf('tuesday ->')===0));
T.near('hindi words keep their vowel marks and score correctly',ctx.evaluate([{ref:'मेरा नाम राहुल है',hyp:'मेरा नाम राहुल'}]).wer,0.25);
T.eq('perfect line has zero wer',s.lines[4].wer,0);
// parse
T.eq('lines without separator are counted',ctx.parse('a ||| b\nno separator').bad,1);
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('six stats',out.stats.length,6);T.eq('table row per pair',out.table.rows.length,5);
T.eq('wer shown as a percentage',out.stats[0][1],(5/31*100).toFixed(1)+'%');
T.truthy('error without pairs',ctx.run(['nothing']).error.indexOf('|||')>-1);
T.done();
