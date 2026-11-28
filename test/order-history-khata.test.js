'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '28/12/2021', status: 'completed' },
      { id: 2, date: '05/01/2022', status: 'completed' },
      { id: 3, date: '14/02/2022', status: 'pending' },
      { id: 4, date: '05/03/2022', status: 'completed' }
    ]
  };
}

function orderIds(list) {
  return list.map(function (order) { return order.id; });
}

test('order history sorts DD/MM/YYYY dates in chronological order, newest first', function () {
  var listed = orders.list(orderDb(), {});

  assert.deepEqual(orderIds(listed), [4, 3, 2, 1]);
});

test('order history date range includes only dates inside the chronological bounds', function () {
  var db = orderDb();

  var listed = orders.list(db, { from: '2022-02-01', to: '2022-02-28' });
  assert.deepEqual(orderIds(listed), [3]);
});

test('Khata customer list calculates balance as opening balance plus billed less settled', function () {
  var db = {
    customers: [
      {
        id: 1,
        name: 'Meera Joshi',
        phone: '000',
        openingBalance: 450,
        totalBilled: 1982.01,
        totalSettled: 1200
      },
      {
        id: 2,
        name: 'New customer',
        phone: '111',
        openingBalance: 0,
        totalBilled: 0,
        totalSettled: 0
      },
      {
        id: 3,
        name: 'String amounts',
        phone: '222',
        openingBalance: '100',
        totalBilled: '25.50',
        totalSettled: '5'
      }
    ]
  };

  var listed = ledger.listCustomers(db);

  assert.equal(listed[0].balance, 1232.01);
  assert.equal(listed[1].balance, 0);
  assert.equal(listed[2].balance, 120.5);
  // Listing returns calculated values and leaves the fixture records alone.
  assert.equal(db.customers[0].balance, undefined);
});

test('Khata order charges and settlements keep string amounts numeric', function () {
  var customer = {
    id: 1,
    name: 'String amounts',
    openingBalance: '100',
    totalBilled: '25.50',
    totalSettled: '5',
    creditLimit: 1000
  };
  var db = { customers: [customer], nextSettlementId: 1, settlements: [] };

  var charge = ledger.chargeOrderToKhata(db, 1, '10');
  assert.equal(charge.ok, true);
  assert.equal(customer.totalBilled, 35.5);
  assert.equal(customer.balance, 130.5);

  var settlement = ledger.recordSettlement(db, 1, '10', 'cash', 'payment');
  assert.equal(settlement.ok, true);
  assert.equal(customer.totalSettled, 15);
  assert.equal(customer.balance, 120.5);
});
