import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv from 'ajv';
const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));

test('conditional example includes generated, explicit object and direct layout placement', async () => {
 const ui = await read('examples/conditional-fields/uischema.json');
 assert.equal(ui.type, 'Categorization');
 assert.equal(ui.options.conditionalFields, true);
 assert.equal(ui.elements[0].elements[0].type, 'Control');
 assert.equal(ui.elements[1].elements[0].type, 'Control');
 const direct = ui.elements[2].elements[0];
 assert.equal(direct.type, 'VerticalLayout');
 assert.equal(direct.elements[1].type, 'Group');
 assert.equal(direct.elements[1].elements[0].type, 'HorizontalLayout');
});

test('layout vectors retain original conditional validation semantics', async () => {
 const vectors = (await read('conformance/behavior.json')).filter(v => ['conditional-layout-business','conditional-layout-personal'].includes(v.id));
 assert.equal(vectors.length, 2);
 for (const vector of vectors) {
  const validate = new Ajv({strict:false}).compile(vector.input.schema);
  const data = structuredClone(vector.input.data);
  if (data.customerType === 'personal') delete data.nickname;
  else delete data.vatNumber;
  assert.equal(validate(data), data.customerType === 'personal');
  assert.deepEqual(vector.input.data, (await read('conformance/behavior.json')).find(v => v.id === vector.id).input.data);
 }
 // These are schema/fixture checks, not executed renderer acceptance tests.
});


test('discovery parity fixtures preserve field constraints and nullable data semantics', async () => {
 const vectors=(await read('conformance/behavior.json')).filter(v=>v.id.startsWith('conditional-layout-discovery-'));
 assert.equal(vectors.length,3);
 for(const vector of vectors) {
  const validate=new Ajv({strict:false}).compile(vector.input.schema);
  const data=structuredClone(vector.input.data);
  assert.equal(validate(data),true,vector.id);
  delete data.name;
  assert.equal(validate(data),false,vector.id);
  if(vector.id.endsWith('nullable')) assert.equal(validate(null),true);
  assert.deepEqual(vector.expected.businessRequiredFields,['name','vat']);
 }
 // This executes JSON Schema semantics, not a renderer's discovery or UI behavior.
});


test('conditional template example reserves its authored addresses and validates original data', async()=>{
 const ui=await read('examples/conditional-template-slots/uischema.json');
 const schema=await read('examples/conditional-template-slots/schema.json');
 const data=await read('examples/conditional-template-slots/data.json');
 assert.equal(ui.type,'TemplateLayout');assert.equal(ui.options.conditionalFields,true);
 assert.deepEqual(ui.elements.map(x=>x.scope),['#/properties/kind','#/properties/vatNumber','#/properties/notes']);
 assert.match(ui.template,/\{\{>2\}\}/);
 const validate=new Ajv({strict:false}).compile(schema);assert.equal(validate(data),true);
 assert.equal(validate({...data,kind:'business',notes:''}),true);
 assert.equal(validate({...data,kind:'business',vatNumber:undefined}),false);
 assert.equal(validate({...data,kind:'business',notes:undefined}),false);
 // Authoring/data checks only; adapters must execute the template acceptance operations.
});
