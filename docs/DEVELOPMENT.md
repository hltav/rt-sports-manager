# Desenvolvimento

## Versoes

O CI usa Node.js 22 e npm. Use uma versao local compativel com Node 22 para
reduzir diferencas entre maquina local e GitHub Actions.

## Instalacao

```bash
npm ci
npm run api:prisma:generate
```

O `package-lock.json` canonico fica na raiz do repositorio.

## API

```bash
npm run api:start:dev
npm exec --workspace apps/api -- tsc --project tsconfig.build.json --noEmit --incremental false
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
npm run api:build
```

A API usa Prisma e espera configuracao local em `apps/api/.env` quando executada
a partir de `apps/api`. Use `apps/api/.env.example` como referencia sem copiar
valores sensiveis para a documentacao.

## Frontend

```bash
npm run web:dev
npm run web:typecheck
npm run web:build
```

`apps/web` contem somente a landing page atual. A aplicacao administrativa de
`rtsm_dashboard` ainda nao foi migrada.

## Variaveis

Documente nomes de variaveis necessarias, mas nunca valores reais. Para testes
locais seguros da API, use:

```bash
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
```

## Problemas Conhecidos

- O script `api:lint` executa ESLint com `--fix`; nao use esse script para uma
  validacao somente leitura.
- Smoke test da API pode exigir banco, Redis e filas; nao inicie a API em
  ambientes sem esses servicos se isso puder causar efeitos colaterais.
- O workflow `Deploy to VPS` permanece manual e nao deve ser usado durante a
  RTS-60.
- Vulnerabilidades apontadas por `npm audit`/Dependabot existem e devem ser
  tratadas em trabalho separado.
