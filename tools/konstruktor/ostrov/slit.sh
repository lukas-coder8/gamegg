#!/bin/bash
cd "$(dirname "$0")/../../.."
git show HEAD:src/levels/levels.js > /tmp/moi-levels.js
if ! git pull -q --no-rebase --no-edit; then
  git diff --name-only --diff-filter=U
  git checkout --theirs src/levels/levels.js
  node -e "const F=require('./tools/levels-file.js');const a=F.read('/tmp/moi-levels.js').levels.filter(l=>l.chapter==='Остров');const {save}=require('./tools/konstruktor/ostrov/otdelka.js');save(a,a.map(l=>l.id));"
  git add src/levels/levels.js
  [ -z "$(git diff --name-only --diff-filter=U)" ] && git commit -q --no-edit
fi
node tools/check-levels.js --solutions | tail -1
git push -q; git status -sb | head -3
