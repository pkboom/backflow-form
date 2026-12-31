const test = require('node:test')
const assert = require('node:assert/strict')
require('../sheet.js')
require('../hamilton-form.js')
require('../london-form.js')
require('../peel-form.js')
require('../peterborough-form.js')
require('../waterloo-form.js')
require('../rules.js')
const sampleEntry = require('./sample-entry.js')
const { SECTIONS, TESTER, dueDate, incompleteFields, isOverLimit, isPast, reportKey } = globalThis.Backflow

test('the report is due 14 days after the test, in any time zone', () => {
  for (const zone of ['Asia/Seoul', 'America/Toronto']) {
    process.env.TZ = zone
    assert.equal(dueDate('2027-03-10', 'hamilton'), '2027-03-24')
  }
})

test('the due date is empty for a missing or mistyped date', () => {
  assert.equal(dueDate('', 'hamilton'), '')
  assert.equal(dueDate('20277-01-05', 'hamilton'), '')
})

test('a deadline is past only from the next local day', () => {
  assert.equal(isPast('2027-01-19', new Date(2027, 0, 19, 23, 59)), false)
  assert.equal(isPast('2027-01-19', new Date(2027, 0, 20, 0, 1)), true)
})

test('a filled-in entry is complete for both device types', () => {
  for (const deviceType of ['DCVA', 'RP']) assert.deepEqual(incompleteFields({ ...sampleEntry, deviceType }), [])
})

test('relief valve readings are asked for only when they apply', () => {
  const entry = { ...sampleEntry, reliefPsi: '' }
  assert.deepEqual(incompleteFields(entry), ['reliefPsi'])
  assert.deepEqual(incompleteFields({ ...entry, relief: 'Failed to open' }), [])
  assert.deepEqual(incompleteFields({ ...entry, deviceType: 'DCVA' }), [])
})

test('the bypass seal is asked for only when there is a bypass', () => {
  const entry = { ...sampleEntry, bypassSealed: '' }
  assert.deepEqual(incompleteFields(entry), ['bypassSealed'])
  assert.deepEqual(incompleteFields({ ...entry, bypass: 'No' }), [])
})

test('corrective measures are asked for when the installation breaks the by-law', () => {
  const entry = { ...sampleEntry, installedOk: 'No' }
  assert.deepEqual(incompleteFields(entry), ['comments'])
  assert.deepEqual(incompleteFields({ ...entry, comments: 'Replace the bypass seal' }), [])
})

test('a mistyped date or reading counts as incomplete', () => {
  for (const field of ['testDate', 'kitCalibrationDue']) assert.deepEqual(incompleteFields({ ...sampleEntry, [field]: '20277-01-05' }), [field])
  for (const field of ['sizeMm', 'linePressure', 'check1Psi', 'check2Psi', 'reliefPsi', 'buffer']) {
    for (const value of ['abc', '-5', '7..2', '.']) assert.deepEqual(incompleteFields({ ...sampleEntry, [field]: value }), [field])
    for (const value of [' 62.5 ', '7.', '.5', '0']) assert.deepEqual(incompleteFields({ ...sampleEntry, [field]: value }), [])
  }
})

test('nothing about the property or the test is saved with the tester', () => {
  const property = SECTIONS.filter(({ title }) => title !== 'Tester and test kit').flatMap(({ fields }) => fields)
  assert.deepEqual(TESTER.filter((field) => property.includes(field)), [])
})

test('a reprint or a correction is the same report, and another device or date is a new one', () => {
  const key = reportKey(sampleEntry)
  assert.equal(reportKey({ ...sampleEntry, serial: ' sample-001 ', check1Psi: '6' }), key)
  assert.notEqual(reportKey({ ...sampleEntry, serial: 'SAMPLE-002' }), key)
  assert.notEqual(reportKey({ ...sampleEntry, testDate: '2028-01-05' }), key)
  assert.equal(reportKey({ ...sampleEntry, serial: '', facility: '' }), '')
})

test('the fourth report is over the limit, and the first three can still be reprinted', () => {
  assert.equal(isOverLimit('c', ['a', 'b']), false)
  assert.equal(isOverLimit('d', ['a', 'b', 'c']), true)
  assert.equal(isOverLimit('a', ['a', 'b', 'c']), false)
})
