# Heraldry Submissions Tools: roadmap

The walkthrough at https://forannan.com/submissions/ takes someone through a
whole submission: say what they are submitting (name, armory or both),
document the name, design the device in Shieldpainter, enter their details
once, and get the forms filled in for their kingdom.

## How the pieces fit (decided November 2026)

- **Decide first, details last.** The name and the device are worked out in
  their own tools, each of which keeps everything in the browser as it is
  typed, so nothing is lost on a reload and changing one does not touch the
  other. The walkthrough only gathers the results, and asks for the personal
  details (address, consulting herald...) at the very end.
- **The Name Form Tool** (`name/`, forannan.com/submissions/name/) is the
  name part of the Name Form Filler, copied: "Submission type" (with Action
  Type and Name Type), "Name Documentation" and "Name Processing
  Preferences". Not copied: personal information, consulting herald, and
  "Do you want to complete any other actions?" (permission to conflict,
  heraldic will). Its sections stand alone: the household name box moved from
  "Personal information" into "Name Documentation", and any other name is put
  together from the given name and byname(s).
  - It keeps every box in the browser after each change (`nameFormTool`)
    and puts them back on a reload. "Reset form" clears them.
  - It also keeps the answers for the name form (`submissionsName`), worked
    out as the Form Filler worked them out for its PDF (`collectAnswers`).
  - It is on the same site as the walkthrough, so the walkthrough reads those
    answers directly: no link or copying back and forth, and questions such as
    "is this a change? what was the old name?" are asked once.
  - It also works on its own, for someone who wants only a name form: it
    previews (on a wide screen) and downloads the chosen kingdom's name form
    with the name filled in and the details left fillable.
  - The Form Filler (formfiller.forannan.com, its own repository) is
    unchanged and keeps working on its own. The questions now exist twice: a
    fix in one may be wanted in the other.
- **The design travels in the link.** Shieldpainter is a different site
  (shieldpainter.forannan.com), so it cannot share what the browser stores.
  Its "Save & add name form" button opens
  `https://forannan.com/submissions/#design=<text>`, where the text is the
  design (Shieldpainter's own description of a shield) as base64url-encoded
  JSON: `{ v: 1, field, groups, palette }`, where `palette` is the colour
  scheme chosen on Shieldpainter (the walkthrough draws in it). The
  walkthrough keeps it in the browser too (`submissionsDesign`), so a reload
  does not lose it. (`v` is the format's version: bump it if the description
  ever changes shape, and keep reading the old one.) Shieldpainter itself also
  keeps the design being worked on (`shieldpainterDesign`), November 2026.
- **One copy of the heraldry.** The walkthrough does not copy Shieldpainter's
  code: it loads it from shieldpainter.forannan.com (GitHub Pages allows other
  sites to do this) to draw the design, write the blazon and fill in the
  device form (`core/forms.js`). New kingdoms and fixes in Shieldpainter reach
  the walkthrough by themselves. Shieldpainter's charge pictures are loaded in
  "shared" mode (`core/art.js`) so that this works.
- **Every kingdom's name form.** The name forms are in Shieldpainter's
  `kingdom_forms/`, beside the device forms. Checked November 2026: 19 of the
  20 are Laurel's standard individual name form with exactly the same fields,
  so `namefill.js` fills them all the same way (tested on all 19 with
  primary, household and "other" names, including letters such as ř that need
  the Unicode font). Ealdormere's file was at first the form for a branch's
  name; the maintainer replaced it with the individual one (November 2026),
  so now all 20 match.
- **The details, entered once.** The walkthrough asks for the submitter's
  details at the end (the Form Filler's "Personal information" and
  "Consulting Herald" sections) and `fillDetails` (namefill.js) puts them on
  both forms. The device forms name three of the fields differently ("Address
  1", "Address 2", "Herald E-mail"), so each name is tried. "Your primary SCA
  name" is asked only when it is not the name being submitted. The local group
  is the Form Filler's list for Atlantia, and a box to type in for any other
  kingdom. Ansteorra's device form has no fields, so its details are left to
  write in by hand.

## Built

- The walkthrough page, with the maintainer's text.
- "What would you like to submit?" (name only, armory only, name and armory):
  only the sections for that show, and only those forms are made.
- The Name Form Tool, standalone too, and the walkthrough's "Your name"
  section showing the name documented there (kept up to date if it is changed
  in another tab).
- The design arriving from Shieldpainter: drawn, with its blazon.
- The details, the kingdom (remembered), "Download forms" and its
  "Instructions for submissions" link. Download forms gives one PDF: the
  kingdom's name form filled in with the name and details, then the device
  form filled in with the design and the details (coloured, then outline). The
  name form's fields are renamed " (name form)" so that a PDF reader does not
  treat them as the device form's fields of the same name. Both stay fillable.
  A primary name sent with a device ticks "submitted with this device".
- The downloads are named for whose they are, so the submissions herald can
  tell: `alys_smyth_name_form.pdf`, `alys_smyth_device_form.pdf`,
  `alys_smyth_name_and_device_forms.pdf` (the Society Name, else the name being
  submitted; with neither, the device's first charge: `lion_device_form.pdf`).
- The Name Form Tool (November 2026): a free-text citation can be chosen right
  under each name, skipping its questions; any number of given names and
  bynames (three or more with a warning); one question for the whole pattern
  ("Is double given name + patronymic byname allowed in English?"), with "I
  have evidence" adding the evidence to the documentation; the gender note and
  a warning for masculine and feminine elements in one name; a button back to
  the walkthrough.

- The consulting herald is asked first, with the maintainer's note, so that
  needing one is no surprise at the end (early users, November 2026).
- The joined PDF is made sound (`tidyForm`): pdf-lib's copyPages left 73 of its
  101 boxes naming a page that was not in the file, and Ansteorra's had no
  fonts listed. Found looking into a user's unfillable, empty form; not proven
  to be what that user met. (The Name Form Filler's own PDF is flattened, so
  it is not fillable, and nothing typed there reaches the walkthrough.)

- The device form's own questions (action type, eligibility for restricted
  charges, additional documentation), kept in `submissionsDevice`. They are
  separate from the name's own answers; only a new primary name makes the
  device new without asking.

## Next

1. **"Name Status"** on the device form when the name is not sent with the
   device (already registered, or submitted before from another kingdom).
2. **Permission to conflict and heraldic wills.** The Form Filler's "Do you
   want to complete any other actions?" adds a letter or a will page, signed
   with the modern name, so it belongs after the details. A change that keeps
   the old name with permission to conflict is already answered in the Name
   Form Tool (`change: 'RetainWithPermission'`): the letter for it must be
   added then, without asking again.
3. **Where to send it.** For the chosen kingdom: where and how to send the PDF
   and any payment, from the kingdom's own pages (official sources only).
   The Form Filler's "What are the next steps?" is Atlantia's version, for the
   maintainer to rewrite per kingdom.
4. **Badges**, once Shieldpainter can draw them off the shield shape
   (Shieldpainter's ROADMAP.md, items 17 and 18).
5. **Branch lists** for kingdoms other than Atlantia, if wanted (official
   lists only).

## Words

The maintainer writes everything shown on these pages. Lines marked DRAFT in
the walkthrough's TEXT block, and `<!-- DRAFT -->` in both pages, are
placeholders to rewrite. The Name Form Tool's FAQ is the Form Filler's,
copied as it was: some answers still speak of Atlantia. Its intro is the Form
Filler's with "Atlantia's" made "your kingdom's" (it still mentions Ibis,
Atlantia's submissions herald). The details' words are the Form Filler's; the
consulting herald's note had "Atlantian" taken out.
