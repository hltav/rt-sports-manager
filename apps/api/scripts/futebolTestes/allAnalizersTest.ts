// src/scripts/futebolTestes/allAnalyzersTest.ts
import { MatchStatus, Result } from 'src/generated/prisma/client';

// Ajuste o path conforme seu projeto.
// A ideia é exportar tudo por um barrel (ex: shared/results/analysis/index.ts)
import {
  analyzeAmbasMarcam,
  analyzeAmbasMarcamEmAmbosTempos,
  analyzeGolsPrimeiroTempo,
  analyzeGolsSegundoTempo,
  analyzeGolNosDoisTempos,
  analyzeHandicapPorTempo,
  analyzeNumeroParImpar,
  analyzeEquipeMarca,
  analyzeTotalGols,
  analyzeVenceSemSofrerGol,
  analyzeVencedorPrimeiroTempo,
  analyzeVencedor2oTempo,
} from '../../src/shared/results/analysis';

type Expected = {
  result: Result;
  shouldUpdate: boolean;
  early?: boolean;
};

type TestCase = {
  name: string;
  run: () => {
    result: Result;
    shouldUpdate: boolean;
    isFinalizableEarly?: boolean;
  };
  expected: Expected;
};

function assertCase(t: TestCase) {
  const r = t.run();
  const early = r.isFinalizableEarly ?? false;

  const ok =
    r.result === t.expected.result &&
    r.shouldUpdate === t.expected.shouldUpdate &&
    early === (t.expected.early ?? false);

  console.log(
    `${ok ? '✅' : '❌'} ${t.name} → ${Result[r.result]} | shouldUpdate=${
      r.shouldUpdate
    } | early=${early}`,
  );

  if (!ok) {
    console.log(
      `   Esperado: ${Result[t.expected.result]} | shouldUpdate=${
        t.expected.shouldUpdate
      } | early=${t.expected.early ?? false}`,
    );
    console.log(
      `   Recebido:  ${Result[r.result]} | shouldUpdate=${r.shouldUpdate} | early=${early}`,
    );
  }

  return ok;
}

function runSuite(title: string, tests: TestCase[]) {
  console.log(`\n===== ${title} =====`);
  let passed = 0;

  for (const t of tests) {
    if (assertCase(t)) passed++;
  }

  console.log(`📊 ${passed}/${tests.length} passaram`);
  return { passed, total: tests.length };
}

function run() {
  const suites: Array<{ title: string; tests: TestCase[] }> = [];

  // ------------------------
  // BTTS (Ambas Marcam)
  // ------------------------
  suites.push({
    title: 'analyzeAmbasMarcam',
    tests: [
      {
        name: 'NOT_STARTED — BTTS SIM → PENDING',
        run: () =>
          analyzeAmbasMarcam(
            'Ambos Marcam - Sim',
            0,
            0,
            MatchStatus.NOT_STARTED,
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'LIVE — BTTS SIM — 1x1 → WIN early',
        run: () =>
          analyzeAmbasMarcam(
            'Ambos Marcam - Sim',
            1,
            1,
            MatchStatus.FIRST_HALF,
          ),
        expected: { result: Result.win, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — BTTS NÃO — 1x0 → WIN',
        run: () =>
          analyzeAmbasMarcam('Ambos Marcam - Não', 1, 0, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
      {
        name: 'LIVE — OR +2.5 SIM — 1x0 → PENDING',
        run: () =>
          analyzeAmbasMarcam(
            'Ambos Marcam ou + 2.5 gols - Sim',
            1,
            0,
            MatchStatus.SECOND_HALF,
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
    ],
  });

  // ------------------------
  // BTTS em ambos tempos
  // ------------------------
  suites.push({
    title: 'analyzeAmbasMarcamEmAmbosTempos',
    tests: [
      {
        name: 'NOT_STARTED → PENDING',
        run: () =>
          analyzeAmbasMarcamEmAmbosTempos(
            'Sim',
            null,
            null,
            null,
            null,
            MatchStatus.NOT_STARTED,
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'HALF_TIME — SIM — HT 1x0 → EARLY LOSE (impossível)',
        run: () =>
          analyzeAmbasMarcamEmAmbosTempos(
            'Sim',
            1,
            0,
            1,
            0,
            MatchStatus.HALF_TIME,
          ),
        expected: { result: Result.lose, shouldUpdate: true, early: true },
      },
      {
        name: 'SECOND_HALF — NÃO — HT 1x1, 2H já teve ambas → EARLY LOSE',
        run: () =>
          analyzeAmbasMarcamEmAmbosTempos(
            'Não',
            1,
            1,
            2,
            2,
            MatchStatus.SECOND_HALF,
          ),
        expected: { result: Result.lose, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — SIM — HT 1x1, FT 2x2 → WIN',
        run: () =>
          analyzeAmbasMarcamEmAmbosTempos(
            'Sim',
            1,
            1,
            2,
            2,
            MatchStatus.FINISHED,
          ),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Gols 1º tempo (Over/Under)
  // ------------------------
  suites.push({
    title: 'analyzeGolsPrimeiroTempo',
    tests: [
      {
        name: 'FIRST_HALF — Over 0.5 — 0x0 → PENDING',
        run: () =>
          analyzeGolsPrimeiroTempo('Mais de 0.5', 0, 0, MatchStatus.FIRST_HALF),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'FIRST_HALF — Over 0.5 — 1x0 → WIN early',
        run: () =>
          analyzeGolsPrimeiroTempo('Mais de 0.5', 1, 0, MatchStatus.FIRST_HALF),
        expected: { result: Result.win, shouldUpdate: true, early: true },
      },
      {
        name: 'HALF_TIME — Under 1.5 — 1x0 → WIN',
        run: () =>
          analyzeGolsPrimeiroTempo('Menos de 1.5', 1, 0, MatchStatus.HALF_TIME),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Gols 2º tempo (Over/Under)
  // ------------------------
  suites.push({
    title: 'analyzeGolsSegundoTempo',
    tests: [
      {
        name: 'FIRST_HALF → PENDING',
        run: () =>
          analyzeGolsSegundoTempo(
            'Mais de 0.5',
            0,
            0,
            0,
            0,
            MatchStatus.FIRST_HALF,
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'SECOND_HALF — Over 0.5 — 2H já teve gol → WIN early',
        run: () =>
          analyzeGolsSegundoTempo(
            'Mais de 0.5',
            0,
            0,
            1,
            0,
            MatchStatus.SECOND_HALF,
          ),
        expected: { result: Result.win, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — Under 1.5 — 2H = 1 gol → WIN',
        run: () =>
          analyzeGolsSegundoTempo(
            'Menos de 1.5',
            1,
            0,
            2,
            0,
            MatchStatus.FINISHED,
          ), // 2H = (2-1)+(0-0)=1
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Gol nos dois tempos
  // ------------------------
  suites.push({
    title: 'analyzeGolNosDoisTempos',
    tests: [
      {
        name: 'NOT_STARTED → PENDING',
        run: () =>
          analyzeGolNosDoisTempos(
            'Sim',
            null,
            null,
            null,
            null,
            MatchStatus.NOT_STARTED,
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'HALF_TIME — SIM — HT 0x0 → EARLY LOSE',
        run: () =>
          analyzeGolNosDoisTempos(
            'Sim',
            0,
            0,
            null,
            null,
            MatchStatus.HALF_TIME,
          ),
        expected: { result: Result.lose, shouldUpdate: true, early: true },
      },
      {
        name: 'SECOND_HALF — NÃO — já houve gol nos dois tempos → EARLY LOSE',
        run: () =>
          analyzeGolNosDoisTempos('Não', 1, 0, 2, 1, MatchStatus.SECOND_HALF), // HT teve gol, 2H teve gol
        expected: { result: Result.lose, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — SIM — gol nos dois tempos → WIN',
        run: () =>
          analyzeGolNosDoisTempos('Sim', 1, 0, 2, 1, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Handicap por tempo (HT / 2H)
  // ------------------------
  suites.push({
    title: 'analyzeHandicapPorTempo',
    tests: [
      {
        name: 'FIRST_HALF — HT handicap → PENDING',
        run: () =>
          analyzeHandicapPorTempo(
            'Casa -0.5',
            1,
            0,
            MatchStatus.FIRST_HALF,
            'HT',
          ),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'HALF_TIME — HT handicap Casa -0.5 com 1x0 → WIN',
        run: () =>
          analyzeHandicapPorTempo(
            'Casa -0.5',
            1,
            0,
            MatchStatus.HALF_TIME,
            'HT',
          ),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
      {
        name: 'FINISHED — 2H handicap Fora +0.5 com 2H 0x0 → WIN (0.5 > 0)',
        run: () =>
          analyzeHandicapPorTempo(
            'Fora +0.5',
            0,
            0,
            MatchStatus.FINISHED,
            '2H',
          ),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Par/Ímpar
  // ------------------------
  suites.push({
    title: 'analyzeNumeroParImpar',
    tests: [
      {
        name: 'LIVE → PENDING',
        run: () => analyzeNumeroParImpar('Par', 0, 0, MatchStatus.FIRST_HALF),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'FINISHED — Par com total 2 → WIN',
        run: () => analyzeNumeroParImpar('Par', 2, 0, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
      {
        name: 'FINISHED — Ímpar com total 1 → WIN',
        run: () => analyzeNumeroParImpar('Impar', 1, 0, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Equipe marca (Casa/Fora Sim/Não)
  // ------------------------
  suites.push({
    title: 'analyzeEquipeMarca',
    tests: [
      {
        name: 'NOT_STARTED → PENDING',
        run: () =>
          analyzeEquipeMarca('Casa - Não', 0, 0, MatchStatus.NOT_STARTED),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'LIVE — Casa Sim com home=1 → WIN early',
        run: () =>
          analyzeEquipeMarca('Casa - Sim', 1, 0, MatchStatus.SECOND_HALF),
        expected: { result: Result.win, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — Fora Não com away=0 → WIN',
        run: () => analyzeEquipeMarca('Fora - Não', 2, 0, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Total de gols (FT Over/Under)
  // ------------------------
  suites.push({
    title: 'analyzeTotalGols',
    tests: [
      {
        name: 'FIRST_HALF → PENDING',
        run: () =>
          analyzeTotalGols('Mais de 2.5', 1, 0, MatchStatus.FIRST_HALF),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'LIVE — Over 2.5 com total=3 → WIN early',
        run: () =>
          analyzeTotalGols('Mais de 2.5', 2, 1, MatchStatus.SECOND_HALF),
        expected: { result: Result.win, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — Under 2.5 com total=2 → WIN',
        run: () => analyzeTotalGols('Menos de 2.5', 1, 1, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Vence sem sofrer gol (Casa/Fora Sim/Não)
  // ------------------------
  suites.push({
    title: 'analyzeVenceSemSofrerGol',
    tests: [
      {
        name: 'LIVE — Casa Sim — sofreu gol → LOSE early',
        run: () =>
          analyzeVenceSemSofrerGol('Casa - Sim', 1, 1, MatchStatus.SECOND_HALF),
        expected: { result: Result.lose, shouldUpdate: true, early: true },
      },
      {
        name: 'FINISHED — Fora Sim — venceu 0-2 → WIN',
        run: () =>
          analyzeVenceSemSofrerGol('Fora - Sim', 0, 2, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
      {
        name: 'FINISHED — Casa Não — ganhou 1-0 → LOSE',
        run: () =>
          analyzeVenceSemSofrerGol('Casa - Não', 1, 0, MatchStatus.FINISHED),
        expected: { result: Result.lose, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Vencedor 1º tempo
  // ------------------------
  suites.push({
    title: 'analyzeVencedorPrimeiroTempo',
    tests: [
      {
        name: 'FIRST_HALF → PENDING',
        run: () =>
          analyzeVencedorPrimeiroTempo('Empate', 0, 0, MatchStatus.FIRST_HALF),
        expected: { result: Result.pending, shouldUpdate: false, early: false },
      },
      {
        name: 'HALF_TIME — Casa com HT 1-0 → WIN',
        run: () =>
          analyzeVencedorPrimeiroTempo('Casa', 1, 0, MatchStatus.HALF_TIME),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ------------------------
  // Vencedor 2º tempo
  // ------------------------
  suites.push({
    title: 'analyzeVencedor2oTempo',
    tests: [
      {
        name: 'SECOND_HALF → noUpdate (não finished)',
        run: () =>
          analyzeVencedor2oTempo('Casa', 1, 0, 2, 0, MatchStatus.SECOND_HALF),
        expected: { result: Result.pending, shouldUpdate: false, early: false }, // noUpdate() normalmente é pending/false
      },
      {
        name: 'FINISHED — Empate no 2H (HT 1-0, FT 2-1 → 2H 1-1) → WIN',
        run: () =>
          analyzeVencedor2oTempo('Empate', 1, 0, 2, 1, MatchStatus.FINISHED),
        expected: { result: Result.win, shouldUpdate: true, early: false },
      },
    ],
  });

  // ---------- EXEC ----------
  let grandPassed = 0;
  let grandTotal = 0;

  for (const s of suites) {
    const { passed, total } = runSuite(s.title, s.tests);
    grandPassed += passed;
    grandTotal += total;
  }

  console.log(`\n==============================`);
  console.log(`TOTAL: ${grandPassed}/${grandTotal} passaram`);
  console.log(`==============================\n`);

  process.exitCode = grandPassed === grandTotal ? 0 : 1;
}

run();
