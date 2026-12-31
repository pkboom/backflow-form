// Box positions come from the fillable fields of Waterloo's PDF, last changed in April 2026.
// Measure them again when the city changes the form.
globalThis.WaterlooForm = (() => {
  const { create, at, dateIn } = globalThis.Sheet
  const { fill } = create(612, 792)

  const text = {
    address: at(44, 666, 431, 679), postalCode: at(434, 666, 581, 679),
    facility: at(44, 627, 268, 645), contactName: at(272, 627, 430, 645), phone: at(434, 646, 581, 657), facilityEmail: at(434, 626, 581, 637),
    ownerName: at(82, 609, 431, 621), ownerPhone: at(484, 608, 581, 619), ownerAddress: at(140, 589, 431, 601), ownerPostalCode: at(434, 588, 581, 598),
    testerName: at(44, 565, 205, 577), certNo: at(208, 565, 431, 577), companyPhone: at(434, 565, 581, 577),
    company: at(44, 543, 205, 555), companyAddress: at(208, 543, 431, 555), companyEmail: at(434, 543, 581, 555),
    kitMake: at(44, 520, 205, 533), kitModelNo: at(208, 520, 316, 533), kitSerial: at(320, 520, 431, 533), kitCalibrationDate: at(434, 520, 581, 533),
    location: at(126, 494, 309, 506), purpose: at(425, 494, 571, 506),
    testDate: dateIn('dmy', [95, 471, 119, 483], [124, 471, 149, 483], [154, 471, 198, 483]),
    manufacturer: at(73, 446, 194, 458), model: at(230, 446, 318, 458), serial: at(366, 446, 468, 458), sizeMm: at(495, 446, 547, 458),
    linePressure: [{ box: [511, 424, 576, 436], show: (value) => `${value} psi` }],
  }
  const ticks = {
    deviceType: { RP: [274, 470, 284, 481], DCVA: [363, 470, 374, 481] },
    testType: { Initial: [109, 424, 119, 435], Annual: [201, 424, 212, 435] },
    result: { Pass: [315, 424, 326, 435], Fail: [378, 424, 388, 435] },
  }
  const READINGS = {
    RP: {
      text: { check1Psi: at(149, 349, 186, 361), check2Psi: at(345, 349, 381, 361), reliefPsi: at(503, 349, 548, 361), buffer: at(505, 325, 545, 337) },
      ticks: {
        check1: { Leaked: [48, 373, 59, 384], 'Closed tight': [110, 373, 121, 384] },
        check2: { Leaked: [244, 373, 255, 384], 'Closed tight': [306, 373, 317, 384] },
        relief: { 'Failed to open': [450, 373, 461, 384] },
        shutoff2: { Leaked: [156, 313, 167, 323], 'Closed tight': [232, 313, 242, 323] },
      },
    },
    DCVA: {
      text: { check1Psi: at(149, 203, 186, 215), check2Psi: at(307, 203, 339, 215) },
      ticks: {
        check1: { Leaked: [48, 251, 59, 262], 'Closed tight': [48, 239, 59, 250] },
        check1Against: { Leaked: [135, 251, 146, 262], 'Closed tight': [133, 239, 144, 250] },
        check2: { Leaked: [221, 251, 231, 262], 'Closed tight': [222, 239, 233, 250] },
        check2Against: { Leaked: [314, 251, 325, 262], 'Closed tight': [314, 239, 325, 250] },
      },
    },
  }

  function html(entry) {
    const readings = READINGS[entry.deviceType] ?? { text: {}, ticks: {} }
    const form = {
      image: 'forms/waterloo.svg',
      alt: 'City of Waterloo backflow prevention device test report',
      text: { ...text, ...readings.text },
      ticks: { ...ticks, ...readings.ticks },
      lines: { comments: at(44, 136, 581, 161) },
      line: 12.5,
    }
    return `${fill(form, entry)}
      <p class="notice">This is Waterloo's own form, filled in from your entries. Check it before you sign.</p>`
  }

  return { html, page: 'portrait' }
})()
