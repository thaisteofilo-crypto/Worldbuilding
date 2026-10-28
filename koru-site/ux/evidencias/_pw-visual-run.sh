export E2E_BASE_URL=http://localhost:3200
O="--project=chromium-390 --reporter=line --workers=1 --trace=off --timeout=300000 --output=../ux/evidencias/_pw-visual"
L=../ux/evidencias/_pw-visual-run.log
: > $L
echo "== A1 IDV-08 update /" >> $L
npx playwright test tests/e2e/identidade/identidade.spec.ts $O -g "rodapé iguais em /$" --update-snapshots >> $L 2>&1
echo "== A2 IDV-08" >> $L
npx playwright test tests/e2e/identidade/identidade.spec.ts $O -g "IDV-08" >> $L 2>&1
echo "== B nucleo" >> $L
npx playwright test tests/e2e/identidade/nucleo.spec.ts $O -g "pílula preta e 44px em /$|CLS = 0 e alt presente em /$|gutter em /biblia|gutter em /personagens" >> $L 2>&1
echo "== C IDV-02 /" >> $L
npx playwright test tests/e2e/identidade/identidade.spec.ts $O -g "text-spacing em /$" >> $L 2>&1
echo "== D home" >> $L
npx playwright test tests/e2e/home/home.spec.ts $O >> $L 2>&1
echo "== E mob02" >> $L
npx playwright test tests/e2e/identidade/mob02-player.spec.ts $O >> $L 2>&1
echo "== F slots-admin" >> $L
npx playwright test tests/e2e/identidade/slots-admin.spec.ts $O >> $L 2>&1
echo "== FIM" >> $L
