'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const s=fs.readFileSync('server.js','utf8');
const end=s.match(/const endSession=\(req,res,kind\)=>\{([\s\S]*?)\};/);
assert.ok(end,'endSession helper exists');
assert.match(end[1],/DELETE FROM sessions WHERE token_hash=\?/,'logout removes only the current session token');
assert.doesNotMatch(end[1],/UPDATE agents|DELETE FROM agents|password_hash|bcrypt/i,'logout does not update or delete agent credentials');
assert.match(s,/app\.post\('\/api\/agent\/logout',auth\('agent'\),\(req,res\)=>\{endSession\(req,res,'agent'\);res\.json\(\{ok:true\}\)\}\)/,'agent logout is authenticated and ends the current session');
console.log('Agent logout preserves stored password hash; session-only logout static test passed.');
