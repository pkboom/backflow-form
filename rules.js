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
    phone: 'Facility phone',
    ownerName: 'Property owner name',
    ownerEmail: 'Property owner email',
    testDate: 'Date of test',
    testType: 'Type of test',
    peelPermitNo: 'Permit no., if there is one',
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
    check1Psi: 'Differential across check no. 1 (psi)',
    shutoff1: 'Shut-off valve no. 1',
    check2: 'Check valve no. 2',
    check2Psi: 'Differential across check no. 2 (psi)',
    shutoff2: 'Shut-off valve no. 2',
    relief: 'Relief valve',
    reliefPsi: 'Relief valve opened at (psi)',
    buffer: 'Buffer (psi)',
    installedOk: 'Installed as the by-law requires',
    shutoffsOpen: 'Shut-off valves returned to open',
    result: 'Result',
    failureCause: 'Cause of the failure',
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
    kitSerial: 'Test kit serial no.',
    kitCalibrationDue: 'Test kit calibration due',
    kitCalibratedBy: 'Test kit calibrated by',
    kitCalibrationDate: 'Test kit calibration date',
  }

  const SECTIONS = [
    { title: 'Property', fields: ['facility', 'address', 'municipality', 'postalCode', 'mailingAddress', 'mailingCity', 'mailingPostalCode', 'phone', 'ownerName', 'ownerEmail'] },
    { title: 'Device', fields: ['deviceType', 'assemblyStatus', 'removedDate', 'systemType', 'systemOther', 'isolation', 'hazard', 'orientation', 'orientationOther', 'peelPermitNo', 'detector', 'location', 'sizeMm', 'manufacturer', 'model', 'serial', 'bfpNo'] },
    {
      title: 'Test',
      fields: ['testDate', 'testType', 'linePressure', 'bypass', 'bypassSealed', 'check1', 'check1Psi', 'shutoff1', 'check2', 'check2Psi', 'shutoff2', 'relief', 'reliefPsi', 'buffer', 'installedOk', 'shutoffsOpen', 'result', 'failureCause', 'comments'],
    },
    { title: 'Tester and test kit', fields: ['testerName', 'certNo', 'permitNo', 'company', 'companyAddress', 'companyCity', 'companyPostalCode', 'companyPhone', 'companyEmail', 'testerEmail', 'kitModel', 'kitSerial', 'kitCalibrationDue', 'kitCalibratedBy', 'kitCalibrationDate'] },
  ]

  const DATES = ['testDate', 'removedDate', 'kitCalibrationDue', 'kitCalibrationDate']
  const NUMBERS = ['sizeMm', 'linePressure', 'check1Psi', 'check2Psi', 'reliefPsi', 'buffer']

  // The entries that stay the same from one test to the next.
  const TESTER = SECTIONS.find(({ title }) => title === 'Tester and test kit').fields

  const DAYS_TO_FILE = 14

  const CITIES = {
    hamilton: {
      name: 'Hamilton',
      form: globalThis.HamiltonForm,
      ownFields: ['testType', 'detector', 'bfpNo', 'bypass', 'bypassSealed', 'installedOk', 'permitNo', 'kitCalibrationDue'],
      howToFile: 'The city must receive the signed original and the fee by this date. Mail or deliver them to Backflow Prevention Program, 330 Wentworth Street North, Hamilton, ON L8L 5W2. The city does not accept faxes.',
      source: 'https://www.hamilton.ca/build-invest-grow/operating-business/commercial-water-sewer/backflow-prevention-program',
    },
    peel: {
      name: 'Peel',
      form: globalThis.PeelForm,
      ownFields: ['mailingAddress', 'mailingCity', 'mailingPostalCode', 'peelPermitNo', 'systemType', 'systemOther', 'assemblyStatus', 'removedDate', 'isolation', 'orientation', 'orientationOther', 'hazard', 'shutoffsOpen', 'failureCause', 'companyCity', 'companyEmail', 'testerEmail', 'kitCalibratedBy', 'kitCalibrationDate'],
      howToFile: 'Submit the report to the Region of Peel by this date. The form gives this address: Peel Region, Backflow Prevention, Environmental Control, 3515 Wolfedale Rd, Mississauga, ON L5C 1V8. For questions, email zzg-backflowprevention@peelregion.ca.',
      source: 'https://www.peelregion.ca/water/backflow-prevention-survey-extension.asp',
    },
  }
  const OPTIONAL = ['mailingAddress', 'mailingCity', 'mailingPostalCode', 'peelPermitNo']

  function applies(field, entry) {
    if (Object.entries(CITIES).some(([id, city]) => id !== entry.city && city.ownFields.includes(field))) return false
    if (field === 'systemOther') return entry.systemType === 'Other'
    if (field === 'orientationOther') return entry.orientation === 'Other'
    if (field === 'removedDate') return entry.assemblyStatus === 'Replacement'
    if (field === 'failureCause') return entry.result === 'Fail'
    if (field === 'bypassSealed') return entry.bypass === 'Yes'
    if (field === 'relief') return entry.deviceType === 'RP'
    if (field === 'reliefPsi' || field === 'buffer') return applies('relief', entry) && entry.relief === 'Opened'
    return true
  }

  function required(field, entry) {
    if (OPTIONAL.includes(field)) return false
    // Both forms ask for a written explanation of a problem.
    if (field === 'comments') return entry.city === 'peel' ? [entry.shutoff1, entry.shutoff2].includes('Leaked') || entry.result === 'Fail' : entry.installedOk === 'No'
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

  function dueDate(testDate) {
    if (!isValidDate(testDate)) return ''
    const date = parseDate(testDate)
    date.setUTCDate(date.getUTCDate() + DAYS_TO_FILE)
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
