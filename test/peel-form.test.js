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
const sample = require('./sample-entry.js')
const { LABELS, applies, incompleteFields, reportHtml } = globalThis.Backflow

const entry = {
  ...sample,
  ...Object.fromEntries(Object.keys(LABELS).filter((field) => !(field in sample)).map((field) => [field, 'Sample'])),
  city: 'peel', systemType: 'Fire', assemblyStatus: 'Existing', removedDate: '', isolation: 'Premise', orientation: 'Horizontal', hazard: 'Severe',
  shutoffsOpen: 'Yes', failureCause: '', kitCalibrationDate: '2026-06-30',
}
const places = (entry, field) =>
  [...reportHtml(entry).matchAll(/data-field="(\w+)" style="left:([\d.]+)%;top:([\d.]+)%[^>]*>([^<]*)</g)]
    .filter((match) => match[1] === field)
    .map(([, , left, top, text]) => ({ x: Math.round(left * 7.92), y: Math.round(top * 6.12), text }))

test('every entry that applies is placed on the form, for both device types', () => {
  for (const deviceType of ['RP', 'DCVA']) {
    const full = { ...entry, deviceType, comments: 'Cleaned the check valve', systemType: 'Other', orientation: 'Other', assemblyStatus: 'Replacement', removedDate: '2027-01-04', result: 'Fail', failureCause: 'Springs broken' }
    for (const field of Object.keys(LABELS).filter((field) => applies(field, full) && field !== 'relief')) assert.ok(places(full, field).length, `${deviceType} ${field}`)
  }
})

test('the form images exist', () => {
  for (const [, file] of reportHtml(entry).matchAll(/src="([^"]+)"/g)) assert.ok(existsSync(join(__dirname, '..', file)))
})

test('a date is split into the year, the month, and the day', () => {
  assert.deepEqual(places(entry, 'testDate').map(({ text }) => text), ['2027', '01', '05', '2027-01-05'])
})

test('readings go in the part of the form for the device', () => {
  assert.equal(places(entry, 'check1Psi')[0].y, 383)
  assert.equal(places({ ...entry, deviceType: 'DCVA' }, 'check1Psi')[0].y, 333)
})

test('the 3 psi box is ticked only from 3 psi', () => {
  const ticked = (buffer) => places({ ...entry, buffer }, 'buffer').some(({ text }) => text === 'X')
  assert.equal(ticked('3'), true)
  assert.equal(ticked('2.9'), false)
})

test('a valve that leaked is not ticked as closed tight', () => {
  assert.deepEqual(places({ ...entry, check1: 'Leaked' }, 'check1'), [])
})

test('a complete Peel entry is complete, and does not ask for Hamilton fields', () => {
  assert.deepEqual(incompleteFields({ ...entry, bfpNo: '', permitNo: '', mailingAddress: '', otherPermitNo: '' }), [])
})

test('a failure asks for the cause and for remarks', () => {
  assert.deepEqual(incompleteFields({ ...entry, result: 'Fail' }), ['failureCause', 'comments'])
  assert.deepEqual(incompleteFields({ ...entry, shutoff2: 'Leaked' }), ['comments'])
})
