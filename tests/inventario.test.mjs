import test from 'node:test';
import assert from 'node:assert/strict';
import {parseInventory, reconcileOrderStock} from '../inventario.mjs';
import {Order} from '../pedido.mjs';

const codes = new Set(['R01', 'R23']);
const csv = '\uFEFFCódigo,Modelo,32,34,36,38,Total\r\nR01,"Billabong, celeste",1,0,2,1,4\r\nTOTAL,,1,0,2,1,4';

test('reads quoted Spanish CSV and treats stock as absolute quantities', () => {
  const stock = parseInventory(csv, codes);
  assert.deepEqual(stock.get('R01'), {'32':1,'34':0,'36':2,'38':1});
  assert.equal(stock.has('R23'), false); // An omitted row is never assumed sold out.
  assert.deepEqual(parseInventory(csv, codes), stock); // Repeated reads do not subtract twice.
});

test('rejects incomplete, negative, duplicate, malformed and inconsistent inventory', () => {
  for (const invalid of [
    '<html>Sign in</html>', '',
    csv.replace('1,0,2,1,4', '1,,2,1,4'),
    csv.replace('1,0,2,1,4', '-1,0,2,1,2'),
    csv.replace('1,0,2,1,4', '1,0,1.5,1,3.5'),
    csv.replace('1,0,2,1,4', '1,0,2,1,9'),
    csv + '\nR01,duplicate,1,0,2,1,4',
    csv.replace('"Billabong, celeste"', '"unfinished'),
  ]) assert.throws(() => parseInventory(invalid, codes));
});

test('zero quantities are valid and header order can change', () => {
  const stock = parseInventory('Modelo,Codigo,38,32,36,34,Total\nBoardshort,R01,0,0,0,0,0', codes);
  assert.deepEqual(stock.get('R01'), {'32':0,'34':0,'36':0,'38':0});
});

test('a stock drop clamps a saved cart and recalculates discount, deposit and balance', () => {
  const products = [
    {code:'R01',name:'Tidal Blue',price:1800,stock:{'32':2,'34':1}},
    {code:'R23',name:'Static Black',price:1800,stock:{'34':1}},
  ];
  const order = new Order(products, [
    {code:'R01',size:'32',quantity:2},
    {code:'R01',size:'34',quantity:1},
    {code:'R23',size:'34',quantity:1},
  ]);
  assert.equal(order.total,6400);
  const update = new Map([['R01',{'32':1,'34':0}]]);
  assert.equal(reconcileOrderStock(order,update),true);
  assert.equal(order.units,2);
  assert.equal(order.quantity('R01','34'),0);
  assert.equal(order.quantity('R23','34'),1);
  assert.equal(order.total,3600);
  assert.equal(order.deposit,1800);
  assert.equal(order.balance,1800);
  assert.equal(order.change('R01','34',1),false);
  assert.equal(reconcileOrderStock(order,update),false);
  reconcileOrderStock(order,new Map([['R01',{'32':2,'34':1}]]));
  assert.equal(order.change('R01','34',1),true);
  assert.equal(order.hasBundle,true);
});
