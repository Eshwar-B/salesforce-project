/* Small bar chart library, written for these notes. It has no dependencies.
   It is an IIFE: a function that runs at once and sets one global object. */
(function (global) {
    'use strict';

    function bar(container, rows) {
        var doc = container.ownerDocument;
        var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat(1));
        container.textContent = '';
        rows.forEach(function (row) {
            var line = doc.createElement('div');
            line.style.cssText = 'display:flex;align-items:center;margin:4px 0';
            var name = doc.createElement('span');
            name.style.cssText = 'width:96px';
            name.textContent = row.label;
            var rect = doc.createElement('div');
            rect.style.cssText = 'height:16px;background:#0b5cab;width:' + (row.value / max) * 60 + '%';
            var value = doc.createElement('span');
            value.style.cssText = 'margin-left:8px';
            value.textContent = row.value;
            line.append(name, rect, value);
            container.appendChild(line);
        });
        return { destroy: function () { container.textContent = ''; } };
    }

    global.MiniChart = { bar: bar };
})(window);
