const test = require('node:test')
const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { join } = require('node:path')
require('../sheet.js')
require('../hamilton-form.js')
require('../london-form.js')
require('../peel-form.js')
require('../peterborough-form.js')
require('../waterloo-form.js')
require('../rules.js')
const sampleEntry = require('./sample-entry.js')
const { LABELS, applies, reportHtml } = globalThis.Backflow

const filled = (entry) => {
  const html = reportHtml(entry)
  const found = {}
  for (const [, field, left, top, text] of html.matchAll(/data-field="(\w+)" style="left:([\d.]+)%;top:([\d.]+)%[^>]*>([^<]*)</g)) {
    found[field] = [...(found[field] ?? []), { x: Math.round(left * 7.92), y: Math.round(top * 6.12), text }]
  }
  return found
}

test('every entry that applies is placed on both official forms', () => {
  for (const deviceType of ['RP', 'DCVA']) {
    const entry = { ...sampleEntry, deviceType, comments: 'Retest in May' }
    const expected = Object.keys(LABELS).filter((field) => field !== 'deviceType' && applies(field, entry))
    assert.deepEqual(Object.keys(filled(entry)).sort(), expected.sort())
  }
})

test('each device type uses its own form, and the form file exists', () => {
  for (const [deviceType, file] of [['RP', 'forms/hamilton-rp.svg'], ['DCVA', 'forms/hamilton-dcva.svg']]) {
    assert.ok(reportHtml({ ...sampleEntry, deviceType }).includes(`src="${file}"`))
    assert.ok(existsSync(join(__dirname, '..', file)))
  }
})

test('a choice ticks the box that the city printed for it', () => {
  assert.deepEqual(filled({ ...sampleEntry, result: 'Pass' }).result, [{ x: 691, y: 255, text: 'X' }])
  assert.deepEqual(filled({ ...sampleEntry, result: 'Fail' }).result, [{ x: 742, y: 255, text: 'X' }])
  assert.deepEqual(filled({ ...sampleEntry, check1: 'Leaked' }).check1, [{ x: 17, y: 328, text: 'X' }])
  assert.deepEqual(filled({ ...sampleEntry, deviceType: 'DCVA', check1: 'Leaked' }).check1, [{ x: 17, y: 336, text: 'X' }])
  assert.deepEqual(filled({ ...sampleEntry, relief: 'Failed to open' }).relief, [{ x: 402, y: 344, text: 'X' }])
})

test("dates use the form's MM/DD/YY, and the tester's name fills both of its boxes", () => {
  const form = filled({ ...sampleEntry, testDate: '2027-01-05' })
  assert.equal(form.testDate[0].text, '01/05/27')
  assert.deepEqual(form.testerName.map(({ y }) => y), [155, 549])
})

test('empty entries and entries that do not apply leave the form blank', () => {
  const form = filled({ ...sampleEntry, serial: '', testDate: '', bypass: 'No', relief: 'Failed to open' })
  for (const field of ['serial', 'testDate', 'bypassSealed', 'reliefPsi', 'buffer']) assert.equal(form[field], undefined, field)
})

test('entries on the official form are escaped', () => {
  assert.ok(!reportHtml({ ...sampleEntry, facility: '<img src=x>' }).includes('<img src=x>'))
})
