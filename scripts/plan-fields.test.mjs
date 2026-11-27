import test from 'node:test';
import assert from 'node:assert/strict';
import {callingPlanAttributes} from '../src/lib/plan-fields.mjs';
test('calling limits and feature switches survive shaping',()=>{
 assert.deepEqual(callingPlanAttributes({agents_limit:7,contacts_limit:500,messaging_enabled:true,sip_enabled:false}),{agents_limit:7,contacts_limit:500,messaging_enabled:true,sip_enabled:false});
});
test('partial edits do not overwrite omitted limits',()=>assert.deepEqual(callingPlanAttributes({}),{}));
test('invalid calling limits are rejected',()=>{for(const value of [-1,1.5,Infinity,4294967296])assert.throws(()=>callingPlanAttributes({agents_limit:value}));});
