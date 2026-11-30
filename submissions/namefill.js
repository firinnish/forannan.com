// Fills in a kingdom's name form from the Name Form Tool's answers.
//
// Every kingdom uses Laurel's standard individual name form, with the same
// field names (checked November 2026 for the 20 kingdoms' forms kept in
// Shieldpainter's kingdom_forms/: all 20 match field for field, once
// Ealdormere's branch form there was replaced with its individual one).
// The filling is the Name Form Filler's (formfiller.forannan.com), for the
// questions the Name Form Tool asks: name/action type, previous submissions,
// the documentation and the processing preferences. The submitter's own
// details (address, consulting herald...) are asked by the walkthrough and
// filled in by fillDetails, on the name form and on the device form.
//
// `answers` is what the Name Form Tool keeps in the browser (name/index.html,
// collectAnswers), `doc` a pdf-lib PDFDocument of the name form.

const FIELD = {
  societyName: 'Society Name',
  nameSubmitted: 'Name being submitted if different from above',
  nameType: 'Name Type',
  nameTypeOther: 'Other name type',
  actionType: 'Action Type',            // New, Resubmission, Appeal
  actionType2: 'Action Type 2',         // Change if registered, Change of Holding Name, Other
  actionOther: 'Other (specify)',
  resubmission: 'Resubmission',         // Kingdom, Laurel
  change: 'Change',                     // Release, Retain
  previouslySubmitted: 'Name(s) previously submitted but not registered if any',
  kingdomFrom: 'Kingdom submitted from',
  dateReturned: 'Date returned',
  noChanges: 'I will NOT accept any changes to my name even if the name cannot be registered without such changes',
  acceptFollowing: 'I will accept the following changes to my name',
  acceptChanges: 'changes I will accept to my name',
  preserve: 'Please specify meaning sound spelling or language andor culture desired',
  gender: 'Desired gender of name',
  authenticFor: 'OPTIONAL Please CHANGE my name to be authentic for',
  noHoldingName: 'I will NOT allow the creation of a holding name I understand that if my name submission is returned then my other',
  documentation: 'Name Documentation',
};
const ACTION_TYPE_2 = { ChangeIfRegistered: 'Change if registered', ChangeOfHoldingName: 'Change of Holding Name', Other: 'Other' };

export function fillNameForm(doc, answers) {
  const form = doc.getForm();
  const missing = [];
  const field = (get, name) => { try { return form[get](name); } catch (e) { missing.push(name); return null; } };
  const text = (name, value) => { if (value) field('getTextField', name)?.setText(value); };
  const radio = (name, value) => { if (value) { try { field('getRadioGroup', name)?.select(value); } catch (e) { missing.push(`${name}: ${value}`); } } };
  const tick = (name, on) => { const box = field('getCheckBox', name); if (box) on ? box.check() : box.uncheck(); };
  const a = answers || {};

  // A primary name is the Society name itself; any other name goes in "Name being
  // submitted", and "Society Name" is the submitter's primary name (asked later).
  if (a.nameType === 'Primary') text(FIELD.societyName, a.name);
  else text(FIELD.nameSubmitted, a.name);

  radio(FIELD.nameType, a.nameType);
  text(FIELD.nameTypeOther, a.nameTypeOther);
  // (The action type is one choice split over two groups of boxes: the other group is
  // cleared, as the Form Filler does.)
  const clear = name => { try { form.getRadioGroup(name).clear(); } catch (e) { /* not on this form */ } };
  if (['New', 'Resubmission', 'Appeal'].includes(a.actionType)) { radio(FIELD.actionType, a.actionType); clear(FIELD.actionType2); }
  else if (a.actionType) { radio(FIELD.actionType2, ACTION_TYPE_2[a.actionType]); clear(FIELD.actionType); }
  text(FIELD.actionOther, a.actionOther);
  radio(FIELD.resubmission, a.resubmission);
  // The form offers only release/retain. Granting permission to conflict keeps the name
  // registered to the submitter, so it is "retain" (the permission is a letter of its own).
  radio(FIELD.change, a.change === 'RetainWithPermission' ? 'Retain' : a.change);
  text(FIELD.previouslySubmitted, a.previouslySubmitted);
  text(FIELD.kingdomFrom, a.kingdomFrom);
  text(FIELD.dateReturned, a.dateReturned);

  const pref = a.preference || 'necessary';
  tick(FIELD.noChanges, pref === 'notAccept');
  tick(FIELD.acceptFollowing, pref === 'acceptFollowing');
  text(FIELD.acceptChanges, a.acceptChanges);
  const priorities = a.priorities || [];
  ['meaning', 'sound', 'spelling'].forEach(p => tick(p, priorities.includes(p)));
  tick('language andor culture', priorities.includes('language'));
  text(FIELD.preserve, a.preserve);
  radio(FIELD.gender, a.gender);
  text(FIELD.authenticFor, a.authenticFor);
  tick(FIELD.noHoldingName, !!a.noHoldingName);

  if (a.documentation) {
    const box = field('getTextField', FIELD.documentation);
    if (box) {
      try { box.acroField.setDefaultAppearance('/Helv 10 Tf 0 g'); } catch (e) { /* keep the form's own */ }
      box.setText(a.documentation);
    }
  }
  return { missing };
}

// The submitter's details, on the name form or the device form (pdf-lib
// PDFDocument). The two forms name most of these fields the same; where they
// differ, each name is tried. `suffixes`: the same fields again under other
// names (the device form's outline copy has " (outline copy)" on the end).
// Returns the fields filled in.
const DETAIL_FIELDS = {
  societyName: ['Society Name'],
  modernName: ['Modern Name'],
  address1: ['Address', 'Address 1'],               // name form, device form
  address2: ['Address Line 2', 'Address 2'],
  phone: ['Phone Number'],
  email: ['Email Address'],
  branch: ['Branch Name'],
  date: ['Date Submitted'],
  herald: ['Consulting Herald'],
  heraldContact: ['Heralds EmailPhone', 'Herald E-mail'],
};
export function fillDetails(doc, details, suffixes = ['']) {
  const form = doc.getForm();
  const filled = [];
  for (const [key, names] of Object.entries(DETAIL_FIELDS)) {
    const value = details && details[key];
    if (!value) continue;
    for (const name of names) for (const suffix of suffixes) {
      let box = null;
      try { box = form.getTextField(name + suffix); } catch (e) { continue; }   // (not on this form)
      box.setText(value);
      filled.push(box);
    }
  }
  return filled;
}

// Draw what was filled in. The standard font covers Latin-1 (á, ó, ü) but not
// Latin Extended (ř, ě, ł), which SCA names often use: then a Unicode font is
// fetched (once per visit) and used instead (as the Name Form Filler does).
const FONTKIT_URL = 'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js';
const UNICODE_FONT_URL = 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf';
let unicodeFont = null;
function loadUnicodeFont() {
  unicodeFont = unicodeFont || (async () => {
    if (!window.fontkit) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = FONTKIT_URL; s.onload = resolve; s.onerror = () => reject(new Error('Could not load ' + FONTKIT_URL));
        document.head.append(s);
      });
    }
    const answer = await fetch(UNICODE_FONT_URL);
    if (!answer.ok) throw new Error('Could not download the Unicode font');
    return answer.arrayBuffer();
  })();
  unicodeFont.catch(() => { unicodeFont = null; });   // (try again next time)
  return unicodeFont;
}
// `fields`: only these (for a PDF where redrawing every field fails, such as
// the device form with its outline copy); otherwise all of them.
const cannotEncode = err => /cannot encode/i.test(err && err.message || '');
export async function drawFields(doc, fields) {
  const form = doc.getForm();
  const draw = font => (fields ? fields.forEach(f => f.updateAppearances(font)) : form.updateFieldAppearances(font));
  try { draw(fields ? await doc.embedFont(window.PDFLib.StandardFonts.Helvetica) : undefined); }
  catch (err) {
    if (!cannotEncode(err)) throw err;
    const bytes = await loadUnicodeFont();
    doc.registerFontkit(window.fontkit);
    draw(await doc.embedFont(bytes, { subset: true }));
  }
  // Drawing names its font as the one for typing in too, but the form does not
  // list it (and the Unicode one holds only the letters drawn): typing goes
  // back to the form's own Helvetica, at the same size.
  for (const f of fields || form.getFields()) {
    if (!(f instanceof window.PDFLib.PDFTextField)) continue;
    const size = /([\d.]+)\s+Tf/.exec(f.acroField.getDefaultAppearance() || '');
    f.acroField.setDefaultAppearance(`/Helv ${size ? size[1] : 0} Tf 0 g`);
  }
}

// Make a PDF put together from several forms (pdf-lib's copyPages) a sound one:
//  * every box says which page it is on, and copyPages leaves the copied boxes
//    naming a page that is not in the file (a PDF reader may then ignore them);
//  * the form lists the fonts its boxes are typed in with (`from`: the form to
//    take them from when this one has none, as Ansteorra's device form).
export function tidyForm(doc, from) {
  const L = window.PDFLib, name = L.PDFName.of;
  for (const page of doc.getPages()) {
    const annots = page.node.Annots();
    for (let i = 0; annots && i < annots.size(); i++) {
      const box = annots.lookup(i);
      if (box instanceof L.PDFDict) box.set(name('P'), page.ref);
    }
  }
  if (!from) return;
  const form = doc.getForm().acroForm.dict, fromForm = from.getForm().acroForm.dict;
  for (const key of ['DR', 'DA']) {
    if (!form.get(name(key)) && fromForm.get(name(key))) {
      form.set(name(key), L.PDFObjectCopier.for(from.context, doc.context).copy(fromForm.lookup(name(key))));
    }
  }
}

// The kingdom's name form (kept beside its device form in Shieldpainter's
// kingdom_forms/), filled in with `answers` (from the Name Form Tool) and
// `details` (fillDetails) if there are any: a pdf-lib PDFDocument, still
// fillable. `shieldpainter` is Shieldpainter's address, ending in "/". pdf-lib
// must already be loaded (window.PDFLib).
export async function nameFormDoc(shieldpainter, kingdom, answers, details) {
  const answer = await fetch(`${shieldpainter}kingdom_forms/${kingdom.id}_name_form.pdf`);
  if (!answer.ok) throw new Error(`no name form for ${kingdom.name}`);
  const doc = await window.PDFLib.PDFDocument.load(await answer.arrayBuffer());
  if (answers) {
    const { missing } = fillNameForm(doc, answers);
    if (missing.length) console.warn(`${kingdom.name}'s name form has no field(s):`, missing);
  }
  if (details) fillDetails(doc, details);
  if (answers || details) await drawFields(doc);
  return doc;
}

// A name made safe for a file name: "Řehoř z Brna" -> "rehor_z_brna" (the
// submissions herald sees at a glance whose forms these are).
const SPECIAL_LETTERS = { æ: 'ae', œ: 'oe', ø: 'o', ð: 'd', þ: 'th', ß: 'ss', ł: 'l', đ: 'd', ı: 'i' };
export function fileNamePart(text) {
  return (text || '').toLowerCase()
    .replace(/[æœøðþßłđı]/g, ch => SPECIAL_LETTERS[ch])
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}
