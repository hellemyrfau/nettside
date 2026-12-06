import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startSaksdialog } from '../fau-nettside/assets/nettside/saksdialog.js';
import * as innsending from '../shared/innsendingsforsok.js';

function felt() {
  const classes = new Set();
  return {
    hidden: false,
    disabled: false,
    value: '',
    textContent: '',
    dataset: {},
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name))
    },
    setAttribute() {},
    style: {},
    focus() {},
    addEventListener() {},
    querySelector() { return this; },
    querySelectorAll() { return []; }
  };
}

test('retry etter tapt svar og omlasting gjenoppretter hele meldingen og samme ID', async t => {
  const original = { melding: 'En oppdiktet sak', tema: 'Annet', navn: 'Testforelder', epost: 'forelder@example.test', trinn: '3. trinn', 'bot-felt': '' };
  const stored = new Map();
  const storage = {
    getItem: key => stored.get(key),
    setItem: (key, value) => stored.set(key, value),
    removeItem: key => stored.delete(key)
  };
  for (const name of ['document', 'sessionStorage', 'localStorage', 'FormData', 'setTimeout']) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    });
  }
  globalThis.sessionStorage = storage;
  globalThis.localStorage = storage;
  globalThis.setTimeout = () => 0;

  const cases = new Map();
  const requests = [];
  let challenges = 0;
  const request = async (path, { data }) => {
    assert.equal(path, '/api/saker');
    requests.push(data);
    cases.set(data.id, data);
    if (requests.length <= 2) throw new Error('Response lost after saving');
    return { mottatt: true };
  };

  function start(persistence, initial = {}, enabled = true) {
    const ids = new Map();
    const controls = Object.entries(original).map(([name, value]) => {
      const radio = ['tema', 'trinn'].includes(name);
      return { ...felt(), name, type: radio ? 'radio' : 'text',
        value: radio ? value : initial[name] ?? '', checked: initial[name] === value };
    });
    const find = name => controls.find(control => control.name === name);
    ids.set('sd-melding', find('melding'));
    const get = id => {
      if (!ids.has(id)) ids.set(id, felt());
      return ids.get(id);
    };

    let submit;
    const form = get('sd-skjema');
    form.addEventListener = (type, listener) => { if (type === 'submit') submit = listener; };
    form.querySelectorAll = () => controls;
    form.querySelector = selector => controls.find(control => control.checked && selector.includes(`name="${control.name}"`));
    const dialog = get('sak-dialog');
    dialog.showModal = () => {};

    globalThis.document = { body: felt(), getElementById: get, addEventListener() {} };
    globalThis.FormData = class {
      constructor(skjema) {
        assert.equal(skjema, form);
        this.data = new Map(thisFields());
        this.data.set('cf-turnstile-response', 'gammelt-token');
      }
      delete(key) { this.data.delete(key); }
      [Symbol.iterator]() { return this.data[Symbol.iterator](); }
    };
    function thisFields() {
      return controls.filter(control => control.type !== 'radio' || control.checked)
        .map(control => [control.name, control.value]);
    }

    const { aapneSak: open, oppdaterSprak } = startSaksdialog({
      api: { ...persistence, enabled, request },
      challenge: async () => 'challenge-' + ++challenges,
      lukkMeny() {},
      reduserBevegelse: true
    });
    return { open, oppdaterSprak, fields: () => Object.fromEntries(thisFields()), melding: find('melding'),
      feil: get('sd-feil-3'), submit: () => submit({ preventDefault() {} }) };
  }

  const first = start(innsending, original);
  await first.submit();
  await first.submit();
  assert.equal(requests.length, 2);
  assert.equal(requests[0].id, requests[1].id);
  assert.notEqual(requests[0].turnstileToken, requests[1].turnstileToken);
  assert.equal('cf-turnstile-response' in requests[1], false);
  assert.equal(cases.size, 1);

  // Last inn modulen på nytt med tomt skjema og den samme faneøkten.
  const reloaded = await import('../shared/innsendingsforsok.js?reload');
  const second = start(reloaded);
  second.open();
  assert.deepEqual(second.fields(), original);
  second.oppdaterSprak("ar");
  assert.deepEqual(second.fields(), original);
  await second.submit();
  assert.equal(requests[2].id, requests[0].id);
  assert.equal(cases.size, 1);
  assert.equal(stored.has('fau-innsending'), false);

  second.melding.value = 'En endret sak';
  await second.submit();
  assert.notEqual(requests[3].id, requests[2].id);
  assert.equal(cases.size, 2);

  await reloaded.submissionId(original);
  reloaded.clearSubmission();
  assert.equal(stored.has('fau-innsending'), false);
  assert.equal(reloaded.pendingSubmission(), undefined);

  const preview = start(reloaded, original, false);
  await preview.submit();
  assert.match(preview.feil.textContent, /Ingenting er sendt/);
  assert.equal(requests.length, 4);
  assert.equal(challenges, 4);
});
