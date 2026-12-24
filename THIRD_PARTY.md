# Third-party material

## Included in this download
**Fraunces** font (`src/assets/fonts/fraunces.woff2`)
Copyright 2018 The Fraunces Project Authors (https://github.com/undercasetype/Fraunces).
SIL Open Font License 1.1, full text in `public/fonts/OFL.txt`. Keep that file with the font.

**Signed distance functions** (in `src/scripts/viewer3d.js`)
Several shape formulas follow those published by Inigo Quilez (https://iquilezles.org/articles/distfunctions/).

    The MIT License
    Copyright (c) Inigo Quilez

    Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
    associated documentation files (the "Software"), to deal in the Software without restriction,
    including without limitation the rights to use, copy, modify, merge, publish, distribute,
    sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions: The above copyright notice and this
    permission notice shall be included in all copies or substantial portions of the Software.
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
    NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
    DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The same notice is at the top of `viewer3d.js` and stays in the built file; `OFL.txt` is copied into every build.
Leave them in place.

## Installed by npm, not included
Direct packages: Astro (MIT); for type checking only, @astrojs/check (MIT), @types/node (MIT) and TypeScript (Apache-2.0).
Astro installs about 260 further packages. Their licences are MIT, ISC, BSD, Apache-2.0, BlueOak-1.0.0, CC0-1.0, 0BSD,
MPL-2.0 (lightningcss) and LGPL-3.0-or-later (the libvips image library used by sharp). These run on your computer to
build the site; none of their code is part of the template.

## Demo pictures
The pictures in `src/assets/images/` were rendered by the seller's own code. No stock photos or third-party art.
