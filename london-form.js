// Box positions come from the fillable fields of London's PDFs, forms 0445 (RP) and 0446 (DCVA), rev. 2025.02.
// Measure them again when the city changes a form.
globalThis.LondonForm = (() => {
  const { create, at, dateIn } = globalThis.Sheet
  const { fill } = create(612, 792)
  const digits = (box) => [{ box, show: (date) => date.replaceAll('-', '') }]

  const RP = {
    image: 'forms/london-rp.svg',
    alt: 'City of London testing and inspection report, form 0445',
    text: {
      address: at(27, 703, 351, 718), postalCode: at(369, 703, 456, 718), otherPermitNo: at(476, 704, 586, 717),
      facility: at(27, 679, 243, 694), contactName: at(261, 679, 467, 694), phone: at(477, 679, 585, 694),
      ownerName: at(26, 656, 458, 671), ownerPhone: at(477, 655, 585, 670), ownerAddress: at(27, 631, 459, 646), ownerPostalCode: at(477, 631, 585, 646),
      testerName: at(27, 607, 243, 622), certNo: at(261, 607, 459, 622), companyPhone: at(477, 607, 585, 622),
      company: at(27, 583, 243, 598), companyAddress: at(261, 583, 459, 598), companyPostalCode: at(477, 583, 585, 598),
      kitMake: at(27, 559, 158, 574), kitModelNo: at(168, 559, 303, 574), kitSerial: at(312, 559, 466, 574), kitCalibrationDate: digits([477, 559, 585, 574]),
      manufacturer: at(27, 511, 160, 526), model: at(168, 511, 303, 526), serial: at(312, 511, 465, 526), sizeMm: at(477, 511, 583, 526),
      installDate: dateIn('ymd', [62, 487, 97, 500], [99, 487, 129, 500], [131, 487, 159, 500]),
      location: at(168, 487, 585, 502),
      testDate: dateIn('ymd', [198, 463, 237, 476], [239, 463, 269, 476], [271, 463, 301, 476]),
      linePressure: at(434, 465, 496, 477),
      reliefPsi: at(122, 402, 148, 414), check1Psi: at(310, 399, 352, 411), check2Psi: at(468, 399, 510, 411),
      failureReason: at(82, 358, 324, 371), comments: at(72, 109, 594, 122),
    },
    ticks: {
      testType: { Initial: [57, 468, 70, 481], Annual: [108, 468, 120, 481] },
      shutoff2: { Leaked: [314, 465, 326, 477], 'Closed tight': [364, 465, 377, 477] },
      relief: { 'Failed to open': [65, 423, 78, 435], Opened: [65, 400, 78, 412] },
      check1: { Leaked: [234, 423, 247, 435], 'Closed tight': [296, 423, 308, 435] },
      check2: { Leaked: [389, 423, 402, 435], 'Closed tight': [450, 423, 463, 435] },
      result: { Pass: [540, 417, 553, 430], Fail: [540, 399, 553, 412] },
    },
  }

  const DCVA = {
    image: 'forms/london-dcva.svg',
    alt: 'City of London testing and inspection report, form 0446',
    text: {
      address: at(41, 703, 320, 718), postalCode: at(329, 703, 415, 718), otherPermitNo: at(473, 704, 581, 717),
      facility: at(41, 679, 243, 694), contactName: at(257, 679, 463, 694), phone: at(473, 679, 580, 694),
      ownerName: at(41, 656, 463, 671), ownerPhone: at(473, 655, 580, 670), ownerAddress: at(41, 631, 463, 646), ownerPostalCode: at(473, 631, 580, 646),
      testerName: at(41, 607, 243, 622), certNo: at(257, 607, 462, 622), companyPhone: at(473, 607, 580, 622),
      company: at(41, 583, 243, 598), companyAddress: at(257, 583, 460, 598), companyPostalCode: at(473, 583, 580, 598),
      kitMake: at(41, 559, 174, 574), kitModelNo: at(185, 559, 318, 574), kitSerial: at(328, 559, 464, 574), kitCalibrationDate: digits([473, 559, 580, 574]),
      manufacturer: at(134, 510, 248, 525), model: at(257, 510, 370, 525), serial: at(379, 510, 506, 525), sizeMm: at(516, 510, 590, 525),
      installDate: dateIn('ymd', [74, 486, 109, 499], [111, 486, 141, 499], [143, 486, 176, 499]),
      location: at(185, 486, 589, 501),
      testDate: dateIn('ymd', [208, 462, 262, 476], [264, 462, 291, 476], [293, 462, 321, 476]),
      linePressure: at(428, 466, 490, 478),
      check1Psi: at(134, 388, 206, 400), check2Psi: at(264, 388, 336, 400),
      failureReason: at(98, 344, 320, 357), comments: at(72, 109, 594, 122),
    },
    ticks: {
      deviceType: { DCVA: [41, 512, 53, 524] },
      testType: { Initial: [76, 467, 89, 480], Annual: [126, 467, 138, 480] },
      check1: { Leaked: [94, 418, 101, 426], 'Closed tight': [94, 408, 101, 415] },
      check1Against: { Leaked: [159, 418, 166, 425], 'Closed tight': [159, 407, 166, 415] },
      check2: { Leaked: [223, 418, 231, 426], 'Closed tight': [223, 408, 231, 416] },
      check2Against: { Leaked: [288, 419, 296, 426], 'Closed tight': [288, 408, 296, 415] },
      result: { Pass: [538, 410, 550, 423], Fail: [538, 392, 550, 405] },
    },
  }

  const html = (entry) => `${fill(entry.deviceType === 'DCVA' ? DCVA : RP, entry)}
    <p class="notice">This is London's own form, ${entry.deviceType === 'DCVA' ? '0446' : '0445'}, rev. 2025.02, filled in from your entries. Fill in repairs and a re-test by hand. Check the form before you sign.</p>`

  return { html, page: 'portrait' }
})()
