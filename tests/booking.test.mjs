import {test} from 'node:test';
import assert from 'node:assert/strict';
import {istanbulToday,fromKey,dateKey,addDays,calendarFor,monthStart,addMonths,initialState,validateStep,chooseDate,chooseService,steps} from '../booking-core.mjs';
const today=fromKey('2026-12-17'),min=addDays(today,1),max=addDays(today,60);
test('date → service → time → review',()=>{
  assert.deepEqual(steps,['date','service','time','review']);
  const s=initialState(today);
  assert.ok(validateStep(s,1,min,max));
  assert.equal(chooseDate(s,'2026-12-18',min,max),true);
  assert.equal(validateStep(s,1,min,max),'');
  assert.ok(validateStep(s,2,min,max));
  assert.equal(chooseService(s,'gel'),true);
  assert.equal(validateStep(s,2,min,max),'');
  assert.ok(validateStep(s,3,min,max));
  s.time='13:00';assert.equal(validateStep(s,3,min,max),'');
});
test('calendar uses Monday first, disabled past, cross-year navigation',()=>{
  const december=calendarFor(monthStart(today),min,max);
  assert.equal(december[0],null);
  assert.equal(december[1].key,'2026-12-01');
  assert.equal(december.find(d=>d?.key==='2026-12-17').disabled,true);
  assert.equal(december.find(d=>d?.key==='2026-12-18').disabled,false);
  assert.equal(dateKey(addMonths(monthStart(today),1)),'2027-01-01');
  const feb=calendarFor(fromKey('2027-02-01'),min,max);
  assert.equal(feb.find(d=>d?.key==='2027-02-28').disabled,true);
});
test('date and service changes invalidate previous time',()=>{
  const s=initialState(today);
  assert.equal(chooseDate(s,'2026-12-12',min,max),false);
  assert.equal(chooseDate(s,'2027-02-30',min,max),false);
  chooseDate(s,'2026-12-18',min,max);chooseService(s,'gel');s.time='13:00';
  chooseDate(s,'2026-12-19',min,max);assert.equal(s.time,'');
  s.time='10:00';chooseService(s,'art');assert.equal(s.time,'');
});
test('Turkish timezone date boundary',()=>{
  assert.equal(dateKey(istanbulToday(new Date('2026-12-31T22:00:00Z'))),'2027-01-01');
});
