// Places text and ticks on the image of an official form. Positions are in points on the city's page.
globalThis.Sheet = (() => {
  const TICK = 11.5
  const percent = (part, whole) => `${((part / whole) * 100).toFixed(3)}%`

  function create(width, height) {
    // A rectangle is [left, top, right, bottom], measured from the top of the page.
    function mark(kind, field, [left, top, right, bottom], text) {
      const style = [
        `left:${percent(left, width)}`,
        `top:${percent(top, height)}`,
        `width:${percent(right - left, width)}`,
        `height:${percent(bottom - top, height)}`,
      ].join(';')
      return `<span class="${kind}" data-field="${field}" style="${style}">${text}</span>`
    }

    const tick = (field, [x, y]) => mark('tick', field, [x, y, x + TICK, y + TICK], 'X')
    const sheet = (image, alt, marks, line = 11) =>
      `<div class="sheet" style="aspect-ratio:${width} / ${height};--page-width:${width};--line:${line}"><img src="${image}" alt="${alt}">${marks.join('')}</div>`

    // Fills in a form from its boxes. A PDF measures a box from the bottom of the page: [left, bottom, right, top].
    function fill({ image, alt, text, ticks, lines = {}, line }, entry) {
      const fromTop = ([left, bottom, right, top]) => [left, height - top, right, height - bottom]
      const marks = []
      for (const [kind, boxes] of [['text', text], ['text lines', lines]]) {
        for (const [field, places] of Object.entries(boxes)) {
          if (!entry[field]) continue
          for (const { box, show = (value) => value } of places) marks.push(mark(kind, field, fromTop(box), show(entry[field], entry)))
        }
      }
      for (const [field, choices] of Object.entries(ticks)) {
        const box = choices[entry[field]]
        if (!box) continue
        const [left, top, right, bottom] = fromTop(box)
        marks.push(tick(field, [(left + right - TICK) / 2, (top + bottom - TICK) / 2]))
      }
      return sheet(image, alt, marks, line)
    }

    return { mark, tick, sheet, fill }
  }

  const at = (...box) => [{ box }]
  // Splits a date into three boxes, in the order that the form prints them.
  const dateIn = (order, ...boxes) => boxes.map((box, index) => ({ box, show: (date) => date.split('-')['ymd'.indexOf(order[index])] }))

  return { TICK, create, at, dateIn }
})()
