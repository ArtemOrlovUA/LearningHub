let family = '';

/** Canvas text does not see CSS, so the name of the loaded font is read from the page. */
export const font = () => (family ||= getComputedStyle(document.body).fontFamily);
