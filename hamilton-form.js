// Box positions come from the fillable fields of Hamilton's PDFs, Rev 2.2, in points on a 792 x 612 page:
// PW-WW-CS-F-008-014 (RP) and PW-WW-CS-F-008-015 (DCVA). Measure them again when the city changes a form.
globalThis.HamiltonForm = (() => {
  const PAGE = { width: 792, height: 612 }
  const TICK = 11.5

  const TEXT = {
    testDate: [[213, 66, 360, 81]],
    facility: [[14, 121, 214, 141]],
    address: [[215, 121, 364, 141]],
    municipality: [[365, 121, 483, 141]],
    postalCode: [[483, 121, 573, 141]],
    phone: [[574, 121, 774, 141]],
    testerName: [[14, 155, 274, 175], [424, 549, 774, 561]],
    permitNo: [[275, 155, 574, 175]],
    ownerEmail: [[574, 155, 774, 175]],
    certNo: [[14, 187, 178, 207]],
    kitModel: [[179, 187, 398, 207]],
    kitSerial: [[398, 187, 574, 207]],
    kitCalibrationDue: [[574, 187, 763, 207]],
    location: [[14, 252, 178, 269]],
    sizeMm: [[179, 252, 274, 269]],
    manufacturer: [[275, 252, 364, 269]],
    serial: [[365, 252, 483, 269]],
    model: [[484, 252, 534, 269]],
    bfpNo: [[648, 271, 770, 284]],
    linePressure: [[125, 288, 178, 301]],
    comments: [[66, 380, 774, 405]],
    company: [[85, 520, 774, 535]],
    companyAddress: [[80, 536, 364, 548]],
    companyPostalCode: [[446, 536, 574, 548]],
    companyPhone: [[641, 536, 774, 548]],
    ownerName: [[457, 562, 774, 574]],
  }
  const TICKS = {
    testType: { Initial: [542, 255], Annual: [609, 255] },
    result: { Pass: [691, 255], Fail: [742, 255] },
    bypass: { Yes: [396, 289], No: [449, 289] },
    bypassSealed: { Yes: [687, 289], No: [738, 289] },
    installedOk: { Yes: [466, 356], No: [522, 356] },
  }
  const valves = (closed, leaked) =>
    Object.fromEntries(
      Object.entries({ check1: 17, shutoff1: 278, check2: 400, shutoff2: 673 }).map(([field, x]) => [
        field,
        { 'Closed tight': [x, closed], Leaked: [x, leaked] },
      ]),
    )

  const FORMS = {
    RP: {
      image: 'forms/hamilton-rp.svg',
      text: { ...TEXT, check1Psi: [[180, 327, 241, 340]], check2Psi: [[576, 327, 637, 340]], reliefPsi: [[237, 343, 275, 353]], buffer: [[723, 343, 756, 353]] },
      ticks: { ...TICKS, ...valves(315, 328), detector: { Yes: [332, 228], No: [379, 228] }, relief: { Opened: [181, 344], 'Failed to open': [402, 344] } },
    },
    DCVA: {
      image: 'forms/hamilton-dcva.svg',
      text: { ...TEXT, check1Psi: [[180, 335, 241, 348]], check2Psi: [[576, 335, 637, 348]] },
      ticks: { ...TICKS, ...valves(321, 336), detector: { Yes: [306, 228], No: [362, 228] } },
    },
  }
  const DATES = ['testDate', 'kitCalibrationDue']

  const monthDayYear = (date) => date.replace(/^\d*(\d\d)-(\d\d)-(\d\d)$/, '$2/$3/$1')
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

  // `entry` holds only the fields that apply, already escaped for HTML.
  function html(entry) {
    const { image, text, ticks } = FORMS[entry.deviceType] ?? FORMS.RP
    const texts = Object.entries(text)
      .filter(([field]) => entry[field])
      .flatMap(([field, boxes]) => boxes.map((box) => mark('text', field, box, DATES.includes(field) ? monthDayYear(entry[field]) : entry[field])))
    const ticked = Object.entries(ticks)
      .filter(([field, boxes]) => boxes[entry[field]])
      .map(([field, boxes]) => {
        const [x, y] = boxes[entry[field]]
        return mark('tick', field, [x, y, x + TICK, y + TICK], 'X')
      })
    return `<div class="sheet"><img src="${image}" alt="City of Hamilton backflow prevention device test report">${texts.join('')}${ticked.join('')}</div>
      <p class="notice">This is Hamilton's own form, Rev 2.2, filled in from your entries. Check it before you sign.</p>`
  }

  return { html }
})()
