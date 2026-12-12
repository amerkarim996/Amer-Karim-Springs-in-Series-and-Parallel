# Amer Karim · Springs in Series and Parallel

The equivalent stiffness in series and in parallel, how the load and the extension divide, and why identical springs in parallel are n² times stiffer than in series. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Springs-in-Series-and-Parallel/

## What it does

1. **In series.** `1/k = 1/k₁ + 1/k₂`: 100 and 200 N/m give 66.667 N/m, softer than either, and a 10 N load stretches them 0.1 m and 0.05 m for 0.15 m in total, the same force on each spring.
2. **In parallel.** `k = k₁ + k₂`: the same pair gives 300 N/m, stiffer than either, and a 0.1 m extension takes 10 N and 20 N, 30 N in total.
3. **Identical springs.** `k/n` in series against `nk` in parallel, so three identical springs differ by a factor of nine, which is the square of the count.

Refused in Arabic: an empty list, a stiffness of zero or below, a zero load or extension, a count that is not a positive whole number, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Springs.series([100, 200], 10).equivalent       // 66.667 N/m
Springs.parallel([100, 200], 0.1).equivalent    // 300 N/m
Springs.identical(3, 100).ratio                 // 9
```

## Tests

```bash
npm test
```

The 11 tests cover two springs in series being softer with their extensions adding, the same force on each in series, two in parallel being stiffer with their forces adding, the same extension on each in parallel, the n² ratio, two identical springs giving four, equal springs halving the stiffness, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without adding reciprocals itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
