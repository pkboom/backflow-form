(() => {
  const { LABELS, SECTIONS, TESTER, CITIES, DATES, NUMBERS, applies, incompleteFields, dueDate, calendarDay, isPast, reportKey, isOverLimit, reportHtml } = globalThis.Backflow
  const STORED = 'tester'
  const PRINTED = 'printed'
  const VISITED = 'visited'
  const LIVE_HOST = 'pkboom.github.io'
  const YES_NO = ['Yes', 'No']
  const VALVE = ['Closed tight', 'Leaked']
  const CHOICES = {
    testType: ['Initial', 'Annual'],
    deviceType: ['RP', 'DCVA'],
    detector: YES_NO,
    bypass: YES_NO,
    bypassSealed: YES_NO,
    check1: VALVE,
    shutoff1: VALVE,
    check2: VALVE,
    shutoff2: VALVE,
    relief: ['Opened', 'Failed to open'],
    installedOk: YES_NO,
    shutoffsOpen: YES_NO,
    installedOn: ['Premise', 'Fire', 'Irrigation', 'Zone'],
    mounting: ['Vertical', 'Horizontal'],
    deviceTagged: YES_NO,
    check1Against: VALVE,
    check2Against: VALVE,
    systemType: ['Fire', 'Irrigation', 'Other'],
    assemblyStatus: ['New', 'Existing', 'Replacement'],
    isolation: ['Premise', 'Zone', 'Source'],
    orientation: ['Horizontal', 'Vertical', 'Other'],
    hazard: ['Severe', 'Moderate', 'Minor'],
    failureCause: globalThis.PeelForm.CAUSES,
    result: ['Pass', 'Fail'],
  }
  const KEYBOARDS = { phone: 'tel', companyPhone: 'tel', ownerEmail: 'email', companyEmail: 'email', testerEmail: 'email', facilityEmail: 'email', ownerPhone: 'tel' }
  const byId = (id) => document.getElementById(id)
  const form = byId('entry')

  function control(field) {
    if (CHOICES[field]) {
      return `<select name="${field}"><option value="">Choose</option>${CHOICES[field].map((choice) => `<option>${choice}</option>`).join('')}</select>`
    }
    if (field === 'comments') return `<textarea name="${field}" rows="3"></textarea>`
    if (DATES.includes(field)) return `<input name="${field}" type="date" max="9999-12-31">`
    if (NUMBERS.includes(field)) return `<span class="hint">Numbers only</span><input name="${field}" type="text" inputmode="decimal">`
    return `<input name="${field}" type="${KEYBOARDS[field] ?? 'text'}">`
  }

  function shrinkToFit(boxes) {
    const overflows = (box) => box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1
    const tooLong = new Set()
    for (const box of boxes) {
      let scale = 1
      while (overflows(box) && scale > 0.7) {
        scale -= 0.05
        box.style.setProperty('--scale', scale)
      }
      if (overflows(box)) tooLong.add(box.dataset.field)
    }
    return [...tooLong]
  }

  function fitSheet() {
    const report = byId('report')
    const sheet = report.querySelector('.sheet')
    report.style.removeProperty('--fit')
    if (!sheet || byId('enlarge').getAttribute('aria-pressed') === 'true') return
    const { paddingLeft, paddingRight } = getComputedStyle(report)
    const room = report.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
    if (sheet.offsetWidth > room) report.style.setProperty('--fit', room / sheet.offsetWidth)
  }

  const readEntry = () => Object.fromEntries(new FormData(form))

  // A browser can refuse storage, for example in private mode. The form still works without it.
  function stored(action) {
    try {
      return action(localStorage)
    } catch {
      return null
    }
  }

  function rememberTester() {
    const entry = readEntry()
    stored((storage) => storage.setItem(STORED, JSON.stringify(Object.fromEntries(TESTER.map((field) => [field, entry[field]])))))
  }

  function restoreTester() {
    const saved = stored((storage) => JSON.parse(storage.getItem(STORED))) ?? {}
    for (const field of TESTER) form.elements[field].value = saved[field] ?? ''
  }

  // Adds one to a public total. It sends no entries, and does nothing on a copy of the page.
  function addToTotal(name) {
    if (location.hostname !== LIVE_HOST) return
    fetch(`https://abacus.jasoncameron.dev/hit/${LIVE_HOST}-backflow-form/${name}`, { referrerPolicy: 'no-referrer', credentials: 'omit', keepalive: true }).catch(() => {})
  }

  function countVisitor() {
    if (stored((storage) => storage.getItem(VISITED))) return
    stored((storage) => storage.setItem(VISITED, 'yes'))
    addToTotal('visitors')
  }

  const printedReports = () => stored((storage) => JSON.parse(storage.getItem(PRINTED))) ?? []

  function countReport() {
    const key = reportKey(readEntry())
    const printed = printedReports()
    if (!key || printed.includes(key) || isOverLimit(key, printed)) return
    stored((storage) => storage.setItem(PRINTED, JSON.stringify([...printed, key])))
    addToTotal('reports')
  }

  // A field turns red only after the tester has left it, or has tried to print.
  const visited = new Set()

  function update() {
    const entry = readEntry()
    const city = CITIES[entry.city]
    const due = dueDate(entry.testDate, entry.city)
    const incomplete = incompleteFields(entry)
    const flagged = incomplete.filter((field) => visited.has(field))

    for (const field of Object.keys(LABELS)) {
      const label = form.elements[field].closest('label')
      label.hidden = !applies(field, entry)
      label.classList.toggle('incomplete', flagged.includes(field))
      label.classList.toggle('mistyped', flagged.includes(field) && entry[field].trim() !== '')
    }
    byId('due-label').textContent = due && isPast(due, new Date()) ? 'Report was due' : 'Report due'
    byId('due').textContent = due
      ? new Date(due).toLocaleDateString('en-CA', { dateStyle: 'full', timeZone: 'UTC' })
      : (city.due ?? 'Enter the date of the test')
    byId('allows').textContent = city.days ? `${city.name} allows ${city.days} days after the test.` : ''
    byId('how').textContent = city.howToFile
    byId('source').href = city.source

    byId('report').innerHTML = reportHtml(entry)
    byId('page-size').textContent = `@page { size: ${city.form.page === 'portrait' ? '8.5in 11in' : '11in 8.5in'}; margin: 0; }`
    byId('report').style.removeProperty('--fit')
    const tooLong = shrinkToFit(byId('report').querySelectorAll('.text'))
    fitSheet()

    const names = (fields) => fields.map((field) => LABELS[field]).join(', ')
    const messages = []
    if (flagged.length) messages.push(`Fill in or correct: ${names(flagged)}.`)
    else if (incomplete.length) messages.push(`${incomplete.length} ${incomplete.length === 1 ? 'field' : 'fields'} left to fill in.`)
    if (tooLong.length) messages.push(`Too long for the city's form: ${names(tooLong)}.`)
    byId('status').textContent = messages.join(' ') || 'Every required field is filled in. Check the form before you sign it.'
    byId('status').classList.toggle('problem', Boolean(flagged.length || tooLong.length))
    document.body.classList.toggle('over-limit', isOverLimit(reportKey(entry), printedReports()))
  }

  function startForm(city) {
    form.reset()
    form.elements.city.value = city
    visited.clear()
    restoreTester()
    form.elements.testDate.valueAsDate = calendarDay(new Date())
    update()
  }

  const cityChoice = `<fieldset><legend>Where is the property?</legend><div class="fields"><label>City or region<select name="city">${Object.entries(CITIES).map(([id, { name }]) => `<option value="${id}">${name}</option>`).join('')}</select></label></div></fieldset>`
  form.innerHTML = cityChoice + SECTIONS.map(
    ({ title, fields }) =>
      `<fieldset><legend>${title}</legend><div class="fields">${fields.map((field) => `<label>${LABELS[field]}${control(field)}</label>`).join('')}</div></fieldset>`,
  ).join('')

  form.addEventListener('input', ({ target }) => {
    if (TESTER.includes(target.name)) rememberTester()
    update()
  })
  form.addEventListener('focusout', ({ target }) => {
    if (!LABELS[target.name]) return
    visited.add(target.name)
    update()
  })
  form.addEventListener('submit', (event) => event.preventDefault())
  byId('print').addEventListener('click', () => {
    const missing = incompleteFields(readEntry())
    for (const field of missing) visited.add(field)
    update()
    if (missing.length && !confirm(`Still empty or mistyped: ${missing.length}. Print anyway?`)) return
    window.print()
  })
  byId('next').addEventListener('click', () => {
    if (!confirm('Clear the property, device, and test entries? Your own details stay.')) return
    startForm(form.elements.city.value)
    scrollTo(0, 0)
  })
  byId('forget').addEventListener('click', () => {
    if (!confirm('Remove your saved details from this device?')) return
    stored((storage) => storage.removeItem(STORED))
    for (const field of TESTER) form.elements[field].value = ''
    update()
  })
  byId('see').addEventListener('click', () => byId('report').scrollIntoView())
  byId('enlarge').addEventListener('click', ({ target }) => {
    const bigger = target.getAttribute('aria-pressed') !== 'true'
    target.setAttribute('aria-pressed', bigger)
    target.textContent = bigger ? 'Fit the form to the screen' : 'Make the form bigger'
    fitSheet()
  })
  window.addEventListener('resize', fitSheet)
  // These also cover the browser's own print command.
  window.addEventListener('beforeprint', countReport)
  window.addEventListener('afterprint', update)
  const cityFromLink = () => (CITIES[location.hash.slice(1)] ? location.hash.slice(1) : 'hamilton')
  window.addEventListener('hashchange', () => {
    form.elements.city.value = cityFromLink()
    update()
  })
  startForm(cityFromLink())
  countVisitor()
})()
