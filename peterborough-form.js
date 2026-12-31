// Peterborough's PDF has no fillable fields, so these positions were measured on an image of the page at 100 dots per inch,
// from the top. Measure them again when the city changes the form.
globalThis.PeterboroughForm = (() => {
  const { create } = globalThis.Sheet
  const HEIGHT = 720
  const { fill } = create(931.76, HEIGHT)
  const points = (pixels) => pixels * 0.72
  const box = (left, top, right, bottom) => [points(left), HEIGHT - points(bottom), points(right), HEIGHT - points(top)]
  const at = (...place) => [{ box: box(...place) }]
  const square = (x, y) => box(x - 7, y - 7, x + 7, y + 7)
  const slashes = (...place) => [{ box: box(...place), show: (date) => date.replaceAll('-', '/') }]
  const psi = (...place) => [{ box: box(...place), show: (value) => `${value} psi` }]

  const text = {
    // The form has no box for the property's postal code.
    address: [{ box: box(90, 209, 523, 226), show: (address, entry) => [address, entry.postalCode].filter(Boolean).join(', ') }],
    facility: at(529, 209, 792, 226), contactName: at(798, 209, 993, 226), phone: at(1000, 209, 1129, 226),
    ownerName: at(90, 244, 456, 261), ownerAddress: at(462, 244, 792, 261), ownerPostalCode: at(798, 244, 993, 261), ownerPhone: at(1000, 244, 1129, 261),
    serial: at(90, 280, 322, 297), manufacturer: at(327, 280, 456, 297), model: at(462, 280, 590, 297), sizeMm: at(596, 280, 725, 297),
    installDate: slashes(731, 280, 927, 297), tagNo: at(1064, 281, 1129, 297), location: at(462, 315, 927, 332),
    testerName: [{ box: box(90, 350, 456, 367), show: (name, entry) => [name, entry.certNo].filter(Boolean).join(', ') }],
    kitMake: at(462, 350, 590, 367), kitModelNo: at(596, 350, 725, 367), kitSerial: at(731, 350, 927, 367), kitCalibrationDate: slashes(933, 350, 1129, 367),
    company: at(90, 385, 322, 402), companyAddress: at(327, 385, 725, 402), companyPostalCode: at(731, 385, 927, 402), companyPhone: at(933, 385, 1129, 402),
    replacesSerial: at(454, 420, 523, 436),
    linePressure: psi(344, 543, 405, 558), testDate: slashes(874, 543, 993, 559),
  }
  const ticks = {
    deviceTagged: { Yes: square(941, 288), No: square(992, 289) },
    installedOn: { Premise: square(95, 325), Fire: square(205, 325), Irrigation: square(259, 325), Zone: square(332, 325) },
    mounting: { Vertical: square(941, 323), Horizontal: square(1029, 324) },
    testType: { Initial: square(96, 428), Annual: square(196, 428) },
    deviceType: { RP: square(537, 428), DCVA: square(602, 428) },
    shutoff1: { Leaked: square(1006, 481), 'Closed tight': square(1006, 499) },
    shutoff2: { Leaked: square(1120, 481), 'Closed tight': square(1120, 500) },
    result: { Pass: square(602, 551), Fail: square(676, 551) },
  }
  const READINGS = {
    RP: {
      text: { check1Psi: psi(357, 490, 428, 505), reliefPsi: psi(357, 508, 428, 523), buffer: psi(386, 526, 456, 541) },
      ticks: {
        relief: { 'Failed to open': square(101, 465) },
        check1: { Leaked: square(399, 465), 'Closed tight': square(399, 482) },
        check2: { Leaked: square(331, 465), 'Closed tight': square(331, 482) },
      },
    },
    DCVA: {
      text: { check1Psi: at(531, 508, 571, 523), check2Psi: at(665, 508, 705, 523) },
      ticks: {
        check1: { Leaked: square(468, 481), 'Closed tight': square(468, 499) },
        check2: { Leaked: square(602, 481), 'Closed tight': square(602, 499) },
      },
    },
  }

  function html(entry) {
    const readings = READINGS[entry.deviceType] ?? { text: {}, ticks: {} }
    const replaces = entry.replacesSerial ? { replacesSerial: { [entry.replacesSerial]: square(334, 428) } } : {}
    const form = {
      image: 'forms/peterborough.svg',
      alt: 'Peterborough cross connection control program test report',
      text: { ...text, ...readings.text },
      ticks: { ...ticks, ...readings.ticks, ...replaces },
      lines: { comments: at(200, 860, 1128, 891) },
    }
    return `${fill(form, entry)}
      <p class="notice">This is Peterborough's own form, filled in from your entries. Fill in repairs and a retest by hand. Check the form before you sign.</p>`
  }

  return { html }
})()
