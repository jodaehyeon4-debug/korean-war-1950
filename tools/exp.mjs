import fs from 'fs';import * as t from 'topojson-client';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const f=t.feature(w,w.objects.countries).features;const out={};
for(const x of f){if(['410','408','156','643','392'].includes(x.id))out[x.id]=x.geometry.type=='Polygon'?[x.geometry.coordinates]:x.geometry.coordinates}
fs.writeFileSync('tools/ctry.json',JSON.stringify(out));
