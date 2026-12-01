#!/bin/sh
# Monta assets/app.js a partir de src/ (sem dependências)
cd "$(dirname "$0")"
{ echo "/* MyLife 3 — gerado por build.sh a partir de src/. Não edite à mão. */"; echo "(() => {"; echo "'use strict';"; cat src/*.js; echo "})();"; } > assets/app.js
echo "assets/app.js: $(wc -c < assets/app.js) bytes"
