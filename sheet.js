// Places text and ticks on the image of an official form. Positions are in points on a 792 x 612 page.
globalThis.Sheet = (() => {
  const PAGE = { width: 792, height: 612 }
  const TICK = 11.5
  const percent = (part, whole) => `${((part / whole) * 100).toFixed(3)}%`

  function mark(kind, field, [left, top, right, bottom], text) {
    const style = [
      `left:${percent(left, PAGE.width)}`,
      `top:${percent(top, PAGE.height)}`,
      `width:${percent(right - left, PAGE.width)}`,
      `height:${percent(bottom - top, PAGE.height)}`,
    ].join(';')
    return `<span class="${kind}" data-field="${field}" style="${style}">${text}</span>`
  }

  const tick = (field, [x, y]) => mark('tick', field, [x, y, x + TICK, y + TICK], 'X')
  const sheet = (image, alt, marks) => `<div class="sheet"><img src="${image}" alt="${alt}">${marks.join('')}</div>`

  return { PAGE, TICK, mark, tick, sheet }
})()
