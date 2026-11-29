# Heraldry Submissions Tools: roadmap

The walkthrough at https://forannan.com/submissions/ takes someone through a
whole submission: choose a name, design a device in Shieldpainter, enter their
details once, and get both forms filled in for their kingdom. Shieldpainter
(shieldpainter.forannan.com) and the Name Form Filler (formfiller.forannan.com)
stay standalone tools as well.

## How the pieces fit (decided November 2026)

- **Three separate sites.** forannan.com, shieldpainter.forannan.com and
  formfiller.forannan.com are different sites to a browser, so they cannot
  share what the browser stores. Anything passed between them travels in the
  link.
- **The design travels in the link.** Shieldpainter's "Save & add name form"
  button opens `https://forannan.com/submissions/#design=<text>`, where the
  text is the design (Shieldpainter's own description of a shield) as
  base64url-encoded JSON: `{ v: 1, field, groups, palette }`, where `palette` is
  the colour scheme chosen on Shieldpainter (the walkthrough draws in it). The walkthrough keeps it
  in the browser too, so a reload does not lose it. (`v` is the format's
  version: bump it if the description ever changes shape, and keep reading
  the old one.)
- **One copy of the heraldry.** The walkthrough does not copy Shieldpainter's
  code: it loads it from shieldpainter.forannan.com (GitHub Pages allows other
  sites to do this) to draw the design, write the blazon and fill in the
  device form (`core/forms.js`). New kingdoms and fixes in Shieldpainter reach
  the walkthrough by themselves. Shieldpainter's charge pictures are loaded in
  "shared" mode (`core/art.js`) so that this works.
- **The name form, the same way.** The Name Form Filler's form-filling should
  become a file the walkthrough can load from formfiller.forannan.com in the
  same way, while the Form Filler's own page keeps working as it does.

## Built (first step, November 2026)

- The page, with the maintainer's text.
- The design arriving from Shieldpainter: drawn, with its blazon.
- Choosing a kingdom (remembered), "Download forms" and its "Instructions for
  submissions" link. Download forms gives one PDF: the kingdom's name form,
  blank for now, then the device form filled in (coloured, then outline). The
  name form's fields are renamed " (name form)" so that a PDF reader does not
  treat them as the device form's fields of the same name.
- No way back to Shieldpainter with the design (it cannot be sent back, and
  Shieldpainter does not keep it), so the page offers none.

## Next

1. **Split the Name Form Filler's form-filling out of its page.** Today it is
   one page (`magicnameformfiller/index.html`) with Atlantia's name form built
   into it and the filling mixed in with the page's questions. Move the parts
   that know the PDF (loading it, which field gets what, the heraldic will and
   permission-letter pages) into a module, e.g. `namefill.js`, that takes a
   plain list of answers. The Form Filler's page then uses that module, with
   no change for its users; the walkthrough can use it too.
2. **Any kingdom's name form.** The kingdoms' name forms are in
   Shieldpainter's `kingdom_forms/`. Checked November 2026: 15 of the 18 have
   exactly the same fields as Atlantia's, so the Form Filler's filling works
   for them unchanged. Caid's and Atenveldt's are encrypted with an empty
   password (as Ansteorra's device form was): save them again without it.
   Ealdormere's has its own field names and needs its own mapping. Each
   kingdom's own advice in the Form Filler's text (where to send it, fees,
   OSCAR links) is Atlantian today and needs a version per kingdom, written by
   the maintainer. Æthelmearc's name form is in the folder; its device form
   and instructions link are still to come.
3. **The details, entered once.** The walkthrough asks for the submitter's
   details (Society name, modern name, address, email, branch, consulting
   herald...) once, and puts them on both forms: the device form has the same
   fields for these as the name form.
4. **One PDF to send.** The name form, the device form (coloured and outline)
   and any extra pages in one file, named for the submitter.
5. **Where to send it.** For the chosen kingdom: where and how to send the PDF
   and any payment, from the kingdom's own pages (official sources only).
6. **Badges**, once Shieldpainter can draw them off the shield shape
   (Shieldpainter's ROADMAP.md, items 17 and 18).

## Words

The maintainer writes everything shown on the page. Lines marked DRAFT in the
page's TEXT block are placeholders to rewrite.
