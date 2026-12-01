/* ==========================================================================
   BRAND MARK
   Best result: recreate the client's logo as an inline SVG drawn in
   currentColor, so it renders white on the dark chrome (sidebar, header, tab-bar
   button) and black on light surfaces (receipts, previews).
   - Use fill="currentColor" for the ink.
   - For text knocked out of shapes, use a <mask>. Write its id as __ID__
     (the shell replaces it per instance so ids never clash).
   - Keep the viewBox tight around the mark (no outer padding / background box).

   If the logo is too complex to redraw, set logoSrc to an image file in
   /assets instead (PNG/SVG with a transparent background), and markSvg to null.
   If there is no logo at all, leave both null: a monogram of the brand
   initials is generated automatically.
   ========================================================================== */
App.BRAND = {
  markSvg: null,
  // Example (3rd Space, three bars with knocked-out text):
  // markSvg: '<svg viewBox="0 0 83 89"><defs><mask id="__ID__" maskUnits="userSpaceOnUse" x="0" y="0" width="83" height="89">' +
  //   '<rect width="83" height="89" fill="#000"/><rect width="83" height="21" fill="#fff"/><rect y="34" width="83" height="21" fill="#fff"/>' +
  //   '<rect y="68" width="83" height="21" fill="#fff"/><text x="2.5" y="17" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" ' +
  //   'font-size="17.5" textLength="27" lengthAdjust="spacingAndGlyphs" fill="#000">3RD</text></mask></defs>' +
  //   '<rect width="83" height="89" fill="currentColor" mask="url(#__ID__)"/></svg>',
  logoSrc: null,      // e.g. 'assets/logo.svg'
};
