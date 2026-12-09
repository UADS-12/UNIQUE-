const fs=require('node:fs');
const app=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const checks=[
 ['administrator portal has an accessible section search',()=>{for(const x of ['id="adminNavSearch"','for="adminNavSearch"','adminNavSearchStatus','type="search"'])if(!app.includes(x))throw Error('missing '+x)}],
 ['agent portal has an accessible section search',()=>{for(const x of ['id="agentNavSearch"','for="agentNavSearch"','agentNavSearchStatus','type="search"'])if(!agent.includes(x))throw Error('missing '+x)}],
 ['both portals filter links by visible section names',()=>{if(!app.includes("link.textContent.toLowerCase().includes(q)")||!agent.includes("link.textContent.toLowerCase().includes(q)"))throw Error('search does not match navigation labels')}],
 ['empty search restores all navigation groups',()=>{for(const s of [app,agent])if(!s.includes("const q=String(input.value||'').trim().toLowerCase()")||!s.includes('group.hidden=!!q&&!count'))throw Error('clear-search behavior missing')}],
 ['search results are announced accessibly',()=>{if(!app.includes('aria-live="polite"')||!agent.includes('aria-live="polite"'))throw Error('live result status missing')}],
 ['search opens matching grouped sections',()=>{if(!app.includes('if(q&&count)group.open=true')||!agent.includes('if(q&&count)group.open=true'))throw Error('matching groups do not open')}]
];let failed=0;for(const [name,fn] of checks){try{fn();console.log('PASS '+name)}catch(e){failed++;console.log('FAIL '+name+': '+e.message)}}console.log(`${checks.length-failed}/${checks.length} navigation search checks passed.`);if(failed)process.exit(1);
