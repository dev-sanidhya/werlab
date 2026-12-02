# werlab

Paste reference and hypothesis transcripts. WerLab computes word error rate and character error rate with substitutions, deletions and insertions, and lists the most common confusions.

Speech recognition quality is a number you can compute. Paste reference and model transcripts, one pair per line, and WerLab aligns them with edit distance, reports word and character error rates overall and per line, splits the errors into substitutions, deletions and insertions, and shows which words the model keeps confusing. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Text is lowercased and punctuation is removed before comparing. WER = (S + D + I) / reference words.
