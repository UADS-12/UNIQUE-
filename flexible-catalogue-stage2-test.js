const fs=require('node:fs');const html=fs.readFileSync('public/app.html','utf8');const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['admin dashboard loads canonical network and bundle records',html.includes("api('GET','/admin/catalogue/networks')")&&html.includes("api('GET','/admin/catalogue/bundles')")],
 ['flexible catalogue manager is in admin bundle prices section',html.includes('Flexible catalogue manager')&&html.includes('Add a network')&&html.includes('Add a bundle')],
 ['network creation is available to administrators',html.includes('createFlexibleNetwork()')&&html.includes("api('POST','/admin/catalogue/networks'")],
 ['network activation can be changed',html.includes('toggleFlexibleNetwork(')&&html.includes("api('PATCH','/admin/catalogue/networks/'")],
 ['bundle form supports arbitrary package labels and optional numeric size',html.includes('flexBundleSize')&&html.includes('500MB, 1.5GB, 50GB')&&html.includes('flexBundleValue')],
 ['bundle form supports custom base price, validity and description',html.includes('flexBundlePrice')&&html.includes('flexBundleValidity')&&html.includes('flexBundleDescription')],
 ['bundle creation and updates call authenticated catalogue APIs',html.includes("api('POST','/admin/catalogue/bundles'")&&html.includes("api('PATCH','/admin/catalogue/bundles/'+id")],
 ['existing canonical bundles can be edited and deactivated',html.includes('flex-edit-active-')&&html.includes('saveFlexibleBundle(')],
 ['UI warns new bundles use manual fulfilment until verified',html.includes('New entries are manual fulfilment until a supplier connection and exact package mapping are separately verified.')],
 ['legacy price tools are retained separately during migration',html.includes('savep(')&&html.includes('admin/products/')],
 ['stage 2 regression test is included in static suite',pkg.scripts['test:static'].includes('flexible-catalogue-stage2-test.js')]
];let fail=0;for(const [label,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${label}`);if(!ok)fail++}if(fail)process.exit(1);console.log(`PASS ${checks.length}/${checks.length} flexible catalogue stage 2 checks`);
