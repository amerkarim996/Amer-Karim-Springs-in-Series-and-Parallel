(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Springs = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function stiffnessList(list) {
    if (!Array.isArray(list) || list.length === 0) throw new Error('لازم تدخل زنبرك واحد على الأقل');
    var i;
    for (i = 0; i < list.length; i++) {
      num(list[i], 'ثابت الزنبرك رقم ' + (i + 1));
      if (list[i] <= 0) throw new Error('ثابت الزنبرك رقم ' + (i + 1) + ' لازم يكون أكبر من صفر');
    }
    return list;
  }

  // in series the same force acts on each spring and the extensions add
  function series(list, load) {
    stiffnessList(list);
    var reciprocal = 0, i;
    for (i = 0; i < list.length; i++) reciprocal += 1 / list[i];
    var equivalent = 1 / reciprocal;
    var out = { equivalent: equivalent, count: list.length };
    if (load !== undefined) {
      num(load, 'القوة');
      if (load <= 0) throw new Error('القوة لازم تكون أكبر من صفر');
      var extensions = list.map(function (k) { return load / k; });
      var total = extensions.reduce(function (a, b) { return a + b; }, 0);
      out.extensions = extensions;
      out.totalExtension = total;
      out.checkExtension = load / equivalent;
    }
    return out;
  }

  // in parallel the same extension acts on each spring and the forces add
  function parallel(list, extension) {
    stiffnessList(list);
    var sum = 0, i;
    for (i = 0; i < list.length; i++) sum += list[i];
    var out = { equivalent: sum, count: list.length };
    if (extension !== undefined) {
      num(extension, 'الاستطالة');
      if (extension <= 0) throw new Error('الاستطالة لازم تكون أكبر من صفر');
      var forces = list.map(function (k) { return k * extension; });
      var total = forces.reduce(function (a, b) { return a + b; }, 0);
      out.forces = forces;
      out.totalForce = total;
      out.checkForce = sum * extension;
    }
    return out;
  }

  // n identical springs: series gives k/n, parallel gives n k, so the ratio is n squared
  function identical(n, k) {
    if (!Number.isInteger(n) || n < 1) throw new Error('عدد الزنبركات لازم يكون عدد صحيح أكبر من صفر');
    num(k, 'ثابت الزنبرك');
    if (k <= 0) throw new Error('ثابت الزنبرك لازم يكون أكبر من صفر');
    var s = k / n, p = n * k;
    return {
      seriesEquivalent: s,
      parallelEquivalent: p,
      ratio: p / s,
      count: n,
      single: k
    };
  }

  return { series: series, parallel: parallel, identical: identical };
}));
