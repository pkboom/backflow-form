// Loaded by index.html as a classic script, so the page also works when opened from a folder.
globalThis.Backflow = (() => {
  const LABELS = {
    facility: 'Facility name',
    address: 'Address',
    municipality: 'City or town',
    postalCode: 'Postal code',
    phone: 'Facility phone',
    ownerName: 'Property owner name',
    ownerEmail: 'Property owner email',
    testDate: 'Date of test',
    testType: 'Type of test',
    deviceType: 'Device type',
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
    result: 'Result',
    comments: 'Comments and corrective measures',
    testerName: 'Tester name',
    certNo: 'Tester certificate no. (OWWA or ASSE)',
    permitNo: 'Contractor registration permit no.',
    company: 'Testing company',
    companyAddress: 'Company address',
    companyPostalCode: 'Company postal code',
    companyPhone: 'Company phone',
    kitModel: 'Test kit make and model',
    kitSerial: 'Test kit serial no.',
    kitCalibrationDue: 'Test kit calibration due',
  }

  const SECTIONS = [
    { title: 'Property', fields: ['facility', 'address', 'municipality', 'postalCode', 'phone', 'ownerName', 'ownerEmail'] },
    { title: 'Device', fields: ['deviceType', 'detector', 'location', 'sizeMm', 'manufacturer', 'model', 'serial', 'bfpNo'] },
    {
      title: 'Test',
      fields: ['testDate', 'testType', 'linePressure', 'bypass', 'bypassSealed', 'check1', 'check1Psi', 'shutoff1', 'check2', 'check2Psi', 'shutoff2', 'relief', 'reliefPsi', 'buffer', 'installedOk', 'result', 'comments'],
    },
    { title: 'Tester and test kit', fields: ['testerName', 'certNo', 'permitNo', 'company', 'companyAddress', 'companyPostalCode', 'companyPhone', 'kitModel', 'kitSerial', 'kitCalibrationDue'] },
  ]

  const DATES = ['testDate', 'kitCalibrationDue']
  const NUMBERS = ['sizeMm', 'linePressure', 'check1Psi', 'check2Psi', 'reliefPsi', 'buffer']

  // The entries that stay the same from one test to the next.
  const TESTER = SECTIONS.find(({ title }) => title === 'Tester and test kit').fields

  const DAYS_TO_FILE = 14

  function applies(field, entry) {
    if (field === 'bypassSealed') return entry.bypass === 'Yes'
    if (field === 'relief') return entry.deviceType === 'RP'
    if (field === 'reliefPsi' || field === 'buffer') return applies('relief', entry) && entry.relief === 'Opened'
    return true
  }

  function required(field, entry) {
    if (field === 'comments') return entry.installedOk === 'No'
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
    return globalThis.HamiltonForm.html(Object.fromEntries(applying.map((field) => [field, escapeHtml(entry[field].trim())])))
  }

  return { LABELS, SECTIONS, TESTER, DATES, NUMBERS, applies, incompleteFields, dueDate, calendarDay, isPast, reportKey, isOverLimit, reportHtml }
})()
