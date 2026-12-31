// Loaded by index.html as a classic script, so the page also works when opened from a folder.
globalThis.Backflow = (() => {
  const LABELS = {
    facility: 'Facility name',
    address: 'Address',
    municipality: 'City or town',
    postalCode: 'Postal code',
    mailingAddress: 'Mailing address, if different',
    mailingCity: 'Mailing city',
    mailingPostalCode: 'Mailing postal code',
    contactName: 'Contact person at the property',
    phone: 'Facility phone',
    facilityEmail: 'Facility email',
    ownerName: 'Property owner name',
    ownerEmail: 'Property owner email',
    ownerPhone: 'Property owner phone',
    ownerAddress: 'Property owner address',
    ownerPostalCode: 'Property owner postal code',
    testDate: 'Date of test',
    testType: 'Type of test',
    otherPermitNo: 'Permit no., if there is one',
    installDate: 'Date the device was installed',
    replacesSerial: 'Serial no. of the device it replaces, if any',
    purpose: 'Purpose of the device',
    installedOn: 'Installed on',
    mounting: 'Device orientation',
    deviceTagged: 'Device tagged',
    tagNo: 'Tag no.',
    systemType: 'Type of system',
    systemOther: 'Other type of system',
    deviceType: 'Device type',
    assemblyStatus: 'New or existing device',
    removedDate: 'Date the old device was removed',
    isolation: 'Type of isolation',
    orientation: 'Device orientation',
    orientationOther: 'Other orientation',
    hazard: 'Hazard level',
    detector: 'Part of a detector assembly',
    location: 'Device location',
    sizeMm: 'Device size (mm)',
    manufacturer: 'Manufacturer',
    model: 'Model',
    serial: 'Device serial no.',
    bfpNo: "Device BFP no. (on the owner's survey acknowledgement)",
    linePressure: 'Line pressure (psi)',
    bypass: 'Bypass on the city-owned water meter',
    bypassSealed: 'Bypass sealed and tagged closed',
    check1: 'Check valve no. 1',
    check1Against: 'Check valve no. 1, against flow',
    check1Psi: 'Differential across check no. 1 (psi)',
    shutoff1: 'Shut-off valve no. 1',
    check2: 'Check valve no. 2',
    check2Against: 'Check valve no. 2, against flow',
    check2Psi: 'Differential across check no. 2 (psi)',
    shutoff2: 'Shut-off valve no. 2',
    relief: 'Relief valve',
    reliefPsi: 'Relief valve opened at (psi)',
    buffer: 'Buffer (psi)',
    installedOk: 'Installed as the by-law requires',
    shutoffsOpen: 'Shut-off valves returned to open',
    result: 'Result',
    failureCause: 'Cause of the failure',
    failureReason: 'Reason for the failure',
    comments: 'Comments and corrective measures',
    testerName: 'Tester name',
    certNo: 'Tester certificate no. (OWWA or ASSE)',
    permitNo: 'Contractor registration permit no.',
    company: 'Testing company',
    companyAddress: 'Company address',
    companyPostalCode: 'Company postal code',
    companyCity: 'Company city',
    companyPhone: 'Company phone',
    companyEmail: 'Company email',
    testerEmail: 'Tester email',
    kitModel: 'Test kit make and model',
    kitMake: 'Test kit make',
    kitModelNo: 'Test kit model',
    kitSerial: 'Test kit serial no.',
    kitCalibrationDue: 'Test kit calibration due',
    kitCalibratedBy: 'Test kit calibrated by',
    kitCalibrationDate: 'Test kit calibration date',
  }

  const SECTIONS = [
    { title: 'Property', fields: ['facility', 'address', 'municipality', 'postalCode', 'mailingAddress', 'mailingCity', 'mailingPostalCode', 'contactName', 'phone', 'facilityEmail', 'ownerName', 'ownerEmail', 'ownerPhone', 'ownerAddress', 'ownerPostalCode'] },
    { title: 'Device', fields: ['deviceType', 'installDate', 'replacesSerial', 'purpose', 'installedOn', 'mounting', 'deviceTagged', 'tagNo', 'assemblyStatus', 'removedDate', 'systemType', 'systemOther', 'isolation', 'hazard', 'orientation', 'orientationOther', 'otherPermitNo', 'detector', 'location', 'sizeMm', 'manufacturer', 'model', 'serial', 'bfpNo'] },
    {
      title: 'Test',
      fields: ['testDate', 'testType', 'linePressure', 'bypass', 'bypassSealed', 'check1', 'check1Against', 'check1Psi', 'shutoff1', 'check2', 'check2Against', 'check2Psi', 'shutoff2', 'relief', 'reliefPsi', 'buffer', 'installedOk', 'shutoffsOpen', 'result', 'failureCause', 'failureReason', 'comments'],
    },
    { title: 'Tester and test kit', fields: ['testerName', 'certNo', 'permitNo', 'company', 'companyAddress', 'companyCity', 'companyPostalCode', 'companyPhone', 'companyEmail', 'testerEmail', 'kitModel', 'kitMake', 'kitModelNo', 'kitSerial', 'kitCalibrationDue', 'kitCalibratedBy', 'kitCalibrationDate'] },
  ]

  const DATES = ['testDate', 'installDate', 'removedDate', 'kitCalibrationDue', 'kitCalibrationDate']
  const NUMBERS = ['sizeMm', 'linePressure', 'check1Psi', 'check2Psi', 'reliefPsi', 'buffer']

  // The entries that stay the same from one test to the next.
  const TESTER = SECTIONS.find(({ title }) => title === 'Tester and test kit').fields

  // Every city asks for these.
  const COMMON = [
    'facility', 'address', 'postalCode', 'phone', 'ownerName', 'deviceType', 'location', 'sizeMm', 'manufacturer', 'model', 'serial',
    'testDate', 'linePressure', 'check1', 'check1Psi', 'check2', 'check2Psi', 'shutoff2', 'relief', 'reliefPsi', 'result', 'comments',
    'testerName', 'certNo', 'company', 'companyAddress', 'companyPhone', 'kitSerial',
  ]
  const OWNER_AND_KIT = ['contactName', 'ownerPhone', 'ownerAddress', 'ownerPostalCode', 'kitMake', 'kitModelNo', 'kitCalibrationDate', 'testType']

  // `days` is how long after the test the report is due. A city without it has `due` instead.
  const CITIES = {
    hamilton: {
      name: 'Hamilton',
      form: globalThis.HamiltonForm,
      fields: [...COMMON, 'municipality', 'ownerEmail', 'testType', 'detector', 'bfpNo', 'bypass', 'bypassSealed', 'shutoff1', 'buffer', 'installedOk', 'permitNo', 'companyPostalCode', 'kitModel', 'kitCalibrationDue'],
      days: 14,
      howToFile: 'The city must receive the signed original and the fee by this date. Mail or deliver them to Backflow Prevention Program, 330 Wentworth Street North, Hamilton, ON L8L 5W2. The city does not accept faxes.',
      source: 'https://www.hamilton.ca/build-invest-grow/operating-business/commercial-water-sewer/backflow-prevention-program',
    },
    london: {
      name: 'London',
      form: globalThis.LondonForm,
      fields: [...COMMON, ...OWNER_AND_KIT, 'otherPermitNo', 'installDate', 'check1Against', 'check2Against', 'failureReason', 'companyPostalCode'],
      due: 'Ask the city',
      howToFile: "London's page does not give a deadline. Give copies to the City of London, the tester, and the occupant or owner. The form gives this address: Building Services, 300 Dufferin Avenue, Room 706, London, ON N6A 4L9. For questions, email Backflow@london.ca.",
      source: 'https://london.ca/living-london/water-environment/water-system',
    },
    peel: {
      name: 'Peel',
      form: globalThis.PeelForm,
      fields: [...COMMON, 'municipality', 'ownerEmail', 'mailingAddress', 'mailingCity', 'mailingPostalCode', 'otherPermitNo', 'systemType', 'systemOther', 'assemblyStatus', 'removedDate', 'isolation', 'orientation', 'orientationOther', 'hazard', 'shutoff1', 'buffer', 'shutoffsOpen', 'failureCause', 'companyCity', 'companyPostalCode', 'companyEmail', 'testerEmail', 'kitModel', 'kitCalibratedBy', 'kitCalibrationDate'],
      days: 14,
      howToFile: 'Submit the report to the Region of Peel by this date. The form gives this address: Peel Region, Backflow Prevention, Environmental Control, 3515 Wolfedale Rd, Mississauga, ON L5C 1V8. For questions, email zzg-backflowprevention@peelregion.ca.',
      source: 'https://www.peelregion.ca/water/backflow-prevention-survey-extension.asp',
    },
    peterborough: {
      name: 'Peterborough',
      form: globalThis.PeterboroughForm,
      fields: [...COMMON, ...OWNER_AND_KIT, 'installDate', 'replacesSerial', 'installedOn', 'mounting', 'deviceTagged', 'tagNo', 'shutoff1', 'buffer', 'companyPostalCode'],
      days: 14,
      howToFile: 'The city returns forms with missing information. Email the report to the Cross Connection Control Officer, or mail it to 1867 Ashburnham Drive, PO Box 4125, Station Main, Peterborough, ON K9J 6Z5.',
      source: 'https://www.peterborough.ca/living-in-peterborough/water-services/water-infrastructure/backflow-prevention/',
    },
    waterloo: {
      name: 'Waterloo',
      form: globalThis.WaterlooForm,
      fields: [...COMMON, ...OWNER_AND_KIT, 'facilityEmail', 'purpose', 'check1Against', 'check2Against', 'buffer', 'companyEmail'],
      due: 'Check your letter',
      howToFile: 'A yearly report is due within 45 days of the reminder letter. A report on a new device is due within 45 days of the installation. Email it to backflowprevention@waterloo.ca, or mail it to City Utilities, 265 Lexington Court, PO Box 337 Stn. Waterloo, Waterloo, ON N2J 4A8.',
      source: 'https://www.waterloo.ca/water-utilities/prevent-backflow/',
    },
  }
  const OPTIONAL = ['mailingAddress', 'mailingCity', 'mailingPostalCode', 'otherPermitNo', 'replacesSerial']
  // These cities put shut-off valve no. 2 only in the RP part of the form.
  const SHUTOFF_ON_RP_ONLY = ['london', 'waterloo']

  function applies(field, entry) {
    if (!CITIES[entry.city].fields.includes(field)) return false
    if (field === 'systemOther') return entry.systemType === 'Other'
    if (field === 'orientationOther') return entry.orientation === 'Other'
    if (field === 'removedDate') return entry.assemblyStatus === 'Replacement'
    if (field === 'tagNo') return entry.deviceTagged === 'Yes'
    if (field === 'failureCause' || field === 'failureReason') return entry.result === 'Fail'
    if (field === 'check1Against' || field === 'check2Against') return entry.deviceType === 'DCVA'
    if (field === 'shutoff2' && SHUTOFF_ON_RP_ONLY.includes(entry.city)) return entry.deviceType === 'RP'
    // Peterborough's form has no box for this reading on an RP device.
    if (field === 'check2Psi' && entry.city === 'peterborough') return entry.deviceType === 'DCVA'
    if (field === 'bypassSealed') return entry.bypass === 'Yes'
    if (field === 'relief') return entry.deviceType === 'RP'
    if (field === 'reliefPsi' || field === 'buffer') return entry.deviceType === 'RP' && entry.relief === 'Opened'
    return true
  }

  function required(field, entry) {
    if (OPTIONAL.includes(field)) return false
    // Each form asks for a written explanation of a problem.
    if (field === 'comments') {
      if (entry.city === 'hamilton') return entry.installedOk === 'No'
      return entry.result === 'Fail' || (entry.city === 'peel' && [entry.shutoff1, entry.shutoff2].includes('Leaked'))
    }
    return applies(field, entry)
  }

  const parseDate = (text) => new Date(`${text}T00:00:00Z`)
  const isValidDate = (text) => !Number.isNaN(parseDate(text).getTime())

  function isFilledIn(field, value) {
    if (DATES.includes(field)) return isValidDate(value)
    if (NUMBERS.includes(field)) return /^(\d+\.?\d*|\.\d+)$/.test(value.trim())
    return value.trim() !== ''
  }

  function incompleteFields(entry) {
    return Object.keys(LABELS).filter((field) => required(field, entry) && !isFilledIn(field, entry[field]))
  }

  function dueDate(testDate, city) {
    const { days } = CITIES[city]
    if (!days || !isValidDate(testDate)) return ''
    const date = parseDate(testDate)
    date.setUTCDate(date.getUTCDate() + days)
    return date.toISOString().slice(0, 10)
  }

  const calendarDay = (now) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const isPast = (date, now) => parseDate(date) < calendarDay(now)

  const FREE_REPORTS = 3

  // The same device and test date make the same report, so a reprint or a correction is not counted again.
  // The key is a hash, because the page promises not to save property or test entries.
  function reportKey(entry) {
    const device = (entry.serial.trim() || entry.facility.trim()).toLowerCase()
    if (!device) return ''
    let hash = 5381
    for (const character of `${device}|${entry.testDate}`) hash = (hash * 33 + character.codePointAt(0)) >>> 0
    return hash.toString(36)
  }

  const isOverLimit = (key, printed) => printed.length >= FREE_REPORTS && !printed.includes(key)

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => ESCAPES[character])

  function reportHtml(entry) {
    const applying = Object.keys(LABELS).filter((field) => applies(field, entry))
    return CITIES[entry.city].form.html(Object.fromEntries(applying.map((field) => [field, escapeHtml(entry[field].trim())])))
  }

  return { LABELS, SECTIONS, TESTER, CITIES, DATES, NUMBERS, applies, incompleteFields, dueDate, calendarDay, isPast, reportKey, isOverLimit, reportHtml }
})()
