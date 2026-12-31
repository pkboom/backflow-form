const test = require('node:test')
const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { join } = require('node:path')
for (const file of ['sheet', 'hamilton-form', 'london-form', 'peel-form', 'peterborough-form', 'waterloo-form', 'rules']) require(`../${file}.js`)
const sample = require('./sample-entry.js')
const { CITIES, DATES, LABELS, applies, dueDate, incompleteFields, reportHtml } = globalThis.Backflow

const full = {
  ...Object.fromEntries(Object.keys(LABELS).map((field) => [field, DATES.includes(field) ? '2026-06-30' : 'Sample'])),
  ...sample, comments: 'Sample', deviceTagged: 'Yes', installedOn: 'Fire', mounting: 'Vertical', check1Against: 'Leaked', check2Against: 'Closed tight', result: 'Fail',
}
const marks = (entry, field) => [...reportHtml(entry).matchAll(/data-field="(\w+)"[^>]*>([^<]*)</g)].filter((match) => match[1] === field).map((match) => match[2])
// Peterborough prints these in another field's box, or has no box for them.
const NOT_ON_FORM = { peterborough: { RP: ['certNo', 'postalCode'], DCVA: ['certNo', 'postalCode'] } }

for (const city of ['london', 'peterborough', 'waterloo']) {
  test(`${city}: every entry that applies is on the form`, () => {
    for (const deviceType of ['RP', 'DCVA']) {
      for (const relief of ['Opened', 'Failed to open']) {
        const entry = { ...full, city, deviceType, relief }
        const skipped = [...(NOT_ON_FORM[city]?.[deviceType] ?? []), ...(relief === 'Opened' ? ['relief'] : []), ...(city === 'london' ? ['deviceType'] : [])]
        const missing = Object.keys(LABELS).filter((field) => applies(field, entry) && !skipped.includes(field) && !marks(entry, field).length)
        assert.deepEqual(missing, [], `${deviceType} ${relief}`)
      }
    }
  })

  test(`${city}: a full entry is complete, and its form image exists`, () => {
    const entry = { ...full, city }
    assert.deepEqual(incompleteFields(entry), [])
    assert.ok(existsSync(join(__dirname, '..', reportHtml(entry).match(/src="([^"]+)"/)[1])))
  })
}

test('each city prints a date in its own order', () => {
  const date = (city) => marks({ ...full, city, testDate: '2027-01-05' }, 'testDate')
  assert.deepEqual(date('london'), ['2027', '01', '05'])
  assert.deepEqual(date('waterloo'), ['05', '01', '2027'])
  assert.deepEqual(date('peterborough'), ['2027/01/05'])
})

test('a city without a deadline after the test shows no due date', () => {
  for (const [id, city] of Object.entries(CITIES)) assert.equal(Boolean(dueDate('2027-01-05', id)), !city.due, id)
})
