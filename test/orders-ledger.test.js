const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return { orders: [
    { id: 1008, date: '15/03/2022' },
    { id: 1004, date: '30/01/2022' },
    { id: 1001, date: '28/12/2021' }
  ] };
}

function ledgerDb() {
  return { nextSettlementId: 501, settlements: [], customers: [{
    id: 1, name: 'Meera Joshi', openingBalance: 450,
    totalBilled: 1982.01, totalSettled: 1200, balance: 1232.01
  }] };
}

test('orders use chronological dates and string settlements are numeric', () => {
  assert.deepEqual(orders.list(orderDb()).map(o => o.id), [1008, 1004, 1001]);
  assert.deepEqual(orders.list(orderDb(), { from: '2022-01-01', to: '2022-01-31' }).map(o => o.id), [1004]);
  const db = ledgerDb();
  assert.equal(ledger.recordSettlement(db, 1, '500').ok, true);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(ledger.recordSettlement(db, 1, 'abc').ok, false);
});

test('order listing sorts newest first', () => {
  assert.deepEqual(orders.list(orderDb()).map(o => o.id), [1008, 1004, 1001]);
});

test('date range compares chronological dates', () => {
  assert.deepEqual(orders.list(orderDb(), { from: '2022-01-01', to: '2022-01-31' }).map(o => o.id), [1004]);
  assert.deepEqual(orders.list(orderDb(), { from: '2022-02-01' }).map(o => o.id), [1008]);
  assert.deepEqual(orders.list(orderDb(), { to: '2022-02-28' }).map(o => o.id), [1004, 1001]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey converts ISO to day-first text', () => {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('numeric settlement updates totals and records a numeric amount', () => {
  const db = ledgerDb();
  const result = ledger.recordSettlement(db, 1, 500, 'cash', 'payment');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.settlements[0], result.settlement);
});

test('string settlement adds to totalSettled numerically', () => {
  const db = ledgerDb();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('zero and negative settlements are rejected without mutation', () => {
  for (const amount of [0, -5]) {
    const db = ledgerDb();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.deepEqual(db.settlements, []);
    assert.equal(db.nextSettlementId, 501);
  }
});

test('non-numeric string settlement is rejected without mutation', () => {
  const db = ledgerDb();
  const result = ledger.recordSettlement(db, 1, 'abc');
  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
});

test('settlement with fractional paise is rejected without mutation', () => {
  const db = ledgerDb();
  assert.equal(ledger.recordSettlement(db, 1, '1.004').ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.deepEqual(db.settlements, []);
});
