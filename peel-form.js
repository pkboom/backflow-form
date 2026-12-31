// Box positions come from the fillable fields of Peel's PDF, CPMS-EC-FR-3051, revision 0.0.
// They are [left, bottom, right, top] in points, measured from the bottom of the page, as the PDF gives them.
// Measure them again when Peel changes the form.
globalThis.PeelForm = (() => {
  const PAGE = { width: 792, height: 612 }
  const { TICK } = globalThis.Sheet
  const { mark, tick, sheet } = globalThis.Sheet.create(PAGE.width, PAGE.height)
  const box = ([left, bottom, right, top]) => [left, PAGE.height - top, right, PAGE.height - bottom]
  // The city's boxes are 7 points wide, so center the larger tick on them.
  const at = ([left, bottom]) => [left + 3.7 - TICK / 2, PAGE.height - bottom - 3.3 - TICK / 2]

  const TEXT = {
    facility: [126, 476, 308, 485],
    address: [103, 464, 308, 473],
    municipality: [83, 453, 186, 461],
    postalCode: [257, 453, 306, 461],
    mailingAddress: [138, 441, 307, 450],
    mailingCity: [85, 429, 188, 438],
    mailingPostalCode: [257, 429, 306, 438],
    ownerEmail: [124, 417, 307, 426],
    ownerName: [139, 406, 202, 414],
    phone: [253, 406, 306, 414],
    location: [160, 394, 307, 403],
    manufacturer: [110, 382, 181, 391],
    model: [185, 382, 217, 391],
    serial: [220, 382, 279, 391],
    sizeMm: [283, 382, 309, 391],
    otherPermitNo: [594, 478, 723, 487],
    company: [404, 439, 725, 448],
    companyAddress: [415, 427, 722, 436],
    companyCity: [359, 415, 532, 424],
    companyPostalCode: [614, 415, 725, 424],
    companyEmail: [404, 404, 725, 412],
    testerName: [392, 392, 722, 401],
    testerEmail: [393, 380, 722, 389],
    companyPhone: [404, 368, 605, 377],
    certNo: [648, 368, 724, 377],
    systemOther: [335, 337, 424, 348],
    linePressure: [579, 254, 624, 263],
    orientationOther: [616, 192, 669, 201],
    kitModel: [523, 85, 667, 94],
    kitSerial: [524, 74, 669, 83],
    kitCalibratedBy: [511, 64, 667, 72],
  }
  // Year, month, and day.
  const DATES = {
    testDate: [[384, 478, 436, 487], [440, 478, 504, 487], [507, 478, 525, 487]],
    removedDate: [[540, 283, 581, 292], [584, 283, 625, 292], [627, 283, 643, 292]],
    kitCalibrationDate: [[532, 53, 588, 62], [591, 53, 638, 62], [641, 53, 667, 62]],
  }
  const TICKS = {
    systemType: { Fire: [169, 339], Irrigation: [227, 338], Other: [302, 338] },
    deviceType: { RP: [446, 326], DCVA: [446, 315] },
    assemblyStatus: { New: [589, 326], Existing: [589, 315], Replacement: [589, 305] },
    isolation: { Premise: [457, 214], Zone: [457, 203], Source: [457, 193] },
    orientation: { Horizontal: [577, 214], Vertical: [577, 203], Other: [577, 192] },
    hazard: { Severe: [459, 155], Moderate: [459, 144], Minor: [459, 133] },
    shutoff1: { 'Closed tight': [604, 145], Leaked: [634, 145] },
    shutoff2: { 'Closed tight': [604, 135], Leaked: [634, 135] },
    shutoffsOpen: { Yes: [467, 106] },
  }
  const PSI_LINE_PRESSURE = [635, 243]
  const READINGS = {
    RP: {
      text: { check1Psi: [84, 220, 102, 229], check2Psi: [155, 220, 172, 229], reliefPsi: [233, 220, 251, 229], buffer: [308, 220, 326, 229] },
      ticks: { check1: { 'Closed tight': [63, 239] }, check2: { 'Closed tight': [133, 239] }, result: { Pass: [377, 229], Fail: [377, 220] } },
    },
    DCVA: {
      text: { check1Psi: [90, 270, 108, 279], check2Psi: [157, 270, 175, 279] },
      ticks: { check1: { 'Closed tight': [67, 289] }, check2: { 'Closed tight': [135, 289] }, result: { Pass: [204, 280], Fail: [204, 271] } },
    },
  }
  const THREE_PSI_OR_GREATER = [276, 239]

  const CAUSES = [
    'Foreign matter introduced during construction',
    'Sand or grit inherent to the supply system',
    'Copper filings, solder or pipe dope',
    'Nuts, bolts, washers, etc. (not from assembly)',
    'Paper, cardboard or sawdust',
    'Kinking of external sensing line',
    'Air entrapment',
    'Tuberculation or rust',
    'Abnormal rubber disc wear or cuts',
    'Loss of interior coating',
    'Disc retainer fractured or worn',
    'Springs broken',
    'O-Rings pinched or cut',
    'Retainer nut',
    'Improper machining or casting',
    'Guide mechanism damaged',
    'Plugged sensing line',
    'Other',
  ]
  const CAUSE_HEIGHTS = [444, 432, 421, 410, 399, 387, 377, 366, 355, 344, 332, 321, 311, 299, 289, 277, 266, 253]
  const PAGE_2 = { address: [422, 486, 579, 505], testDate: [628, 486, 713, 505], comments: [377, 242, 705, 460] }

  // `entry` holds only the fields that apply, already escaped for HTML.
  function html(entry) {
    const readings = READINGS[entry.deviceType] ?? { text: {}, ticks: {} }
    const first = [
      ...Object.entries({ ...TEXT, ...readings.text }).filter(([field]) => entry[field]).map(([field, place]) => mark('text', field, box(place), entry[field])),
      ...Object.entries(DATES).filter(([field]) => entry[field]).flatMap(([field, places]) => entry[field].split('-').map((part, index) => mark('text', field, box(places[index]), part))),
      ...Object.entries({ ...TICKS, ...readings.ticks }).filter(([field, places]) => places[entry[field]]).map(([field, places]) => tick(field, at(places[entry[field]]))),
    ]
    if (entry.linePressure) first.push(tick('linePressure', at(PSI_LINE_PRESSURE)))
    if (readings.text.buffer && Number(entry.buffer) >= 3) first.push(tick('buffer', at(THREE_PSI_OR_GREATER)))

    const second = ['address', 'testDate'].filter((field) => entry[field]).map((field) => mark('text', field, box(PAGE_2[field]), entry[field]))
    if (entry.comments) second.push(mark('text lines', 'comments', box(PAGE_2.comments), entry.comments))
    const cause = CAUSES.indexOf(entry.failureCause)
    if (cause >= 0) second.push(tick('failureCause', at([121, CAUSE_HEIGHTS[cause]])))

    return `${sheet('forms/peel-1.svg', 'Region of Peel backflow prevention device test report, page 1', first)}
      ${sheet('forms/peel-2.svg', 'Region of Peel backflow prevention device test report, page 2', second, 21.8)}
      <p class="notice">This is Peel's own form, CPMS-EC-FR-3051, revision 0.0, filled in from your entries. Fill in a retest, or any problem with the assembly on page 2, by hand. Check the form before you sign.</p>`
  }

  return { html, CAUSES }
})()
