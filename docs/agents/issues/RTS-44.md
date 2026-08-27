# RTS-44 — Integrar informações e edição de bancas no frontend

Status operacional: `execution-ready`

## Objetivo

Entregar no `apps/web` o fluxo funcional de visualização e edição de uma banca existente.

O usuário deve conseguir abrir uma banca, visualizar seus dados atuais, editar os campos permitidos, salvar pela API existente e receber feedback consistente de loading, sucesso e erro.

A implementação deve trabalhar sobre o frontend migrado para `apps/web`, sem reintroduzir dependências do frontend legado.

## Fonte da verdade

Usar como fonte de verdade:

- `AGENTS.md`
- esta spec
- implementação atual de `apps/web`
- contratos atuais da API de bankroll
- testes existentes
- Linear RTS-44

O frontend legado pode ser usado apenas como referência funcional e visual.

Não copiar cegamente código legado.

## Escopo autorizado

- Auditar o fluxo atual de bankroll em `apps/web`.
- Identificar componentes, cards, páginas, dialogs/drawers e clientes de API existentes.
- Identificar os endpoints reais existentes para leitura e atualização de bankroll.
- Implementar ação de visualizar informações da banca.
- Implementar ação de editar banca.
- Preencher formulário com os dados atuais.
- Validar os campos editáveis.
- Persistir alterações usando a API atual.
- Tratar loading.
- Tratar sucesso.
- Tratar erros da API.
- Atualizar o estado da interface após persistência sem exigir reload completo da aplicação quando evitável.
- Preservar autenticação/sessão atual.
- Criar ou atualizar testes automatizados.
- Fazer pequenos ajustes responsivos diretamente relacionados ao fluxo implementado.
- Atualizar documentação quando necessário.

## Fora do escopo

- Exclusão de banca — RTS-43.
- Criação de novo backend de bankroll.
- Alteração de schema Prisma.
- Migration.
- Alteração de regras financeiras.
- Alteração de autenticação ou autorização.
- Alteração de RBAC.
- Redesign amplo do dashboard.
- Redesign amplo da área de bankroll.
- Nova biblioteca de estado global sem necessidade comprovada.
- Deploy.
- Alteração de DNS.
- Push.
- Merge.

## Regras funcionais

### Visualização

O usuário deve conseguir abrir informações de uma banca existente.

A interface deve exibir somente dados realmente disponíveis no contrato atual.

Não inventar métricas ou propriedades inexistentes na API.

### Edição

O formulário deve iniciar preenchido com os dados atuais.

Somente campos atualmente autorizados pelo backend devem ser editáveis.

Campos derivados, financeiros ou controlados pelo servidor não devem ser tornados editáveis apenas para facilitar a interface.

### Persistência

Após sucesso:

- refletir os novos dados na interface;
- fechar ou atualizar o formulário conforme o padrão atual;
- apresentar feedback de sucesso quando a aplicação já possuir mecanismo apropriado;
- evitar duplicação de requisições.

Após erro:

- preservar dados úteis digitados pelo usuário;
- apresentar mensagem compreensível;
- não atualizar a interface como se a operação tivesse sido concluída.

### Loading

Durante requisição:

- impedir submissões duplicadas;
- apresentar estado de carregamento;
- não bloquear a aplicação inteira sem necessidade.

## API

Antes de implementar, o Scout deve localizar o contrato real da API.

Não criar endpoint novo apenas porque o frontend antigo esperava determinado formato.

Se o contrato atual for suficiente, toda a RTS-44 deve permanecer no frontend.

Se houver incompatibilidade real que torne impossível concluir a feature sem mudança de backend, parar e reportar `BLOCKED` com evidência concreta.

## UI e UX

Preservar a identidade visual atual de `apps/web`.

São permitidos ajustes locais necessários para:

- legibilidade;
- organização do formulário;
- modal/dialog/drawer;
- estados loading/error;
- responsividade.

Não realizar redesign amplo nesta issue.

Validar no mínimo:

- desktop;
- tablet;
- viewport mobile básico.

Evitar overflow horizontal e ações essenciais inacessíveis.

## Scout obrigatório

Antes de implementar, mapear:

- página atual de bankroll;
- card/componente da banca;
- cliente HTTP usado em `apps/web`;
- funções existentes em `lib` ou camada equivalente;
- endpoints de GET/PUT/PATCH realmente disponíveis;
- shape dos DTOs;
- autenticação/cookies usada nas requests;
- componentes de feedback existentes;
- testes atuais da feature.

Criar:

`docs/plans/RTS-44-implementation-map.md`

Depois seguir diretamente para Implementer caso não haja condição de parada.

## Estratégia esperada

Preferir implementação em pequenos passos:

1. mapear contrato atual;
2. implementar/reutilizar função de leitura quando necessária;
3. implementar/reutilizar função de atualização;
4. criar UI de informação;
5. criar UI de edição;
6. sincronizar estado após save;
7. tratar loading/error/success;
8. adicionar testes;
9. validar responsividade;
10. executar validações.

## Testes obrigatórios

Cobrir, conforme arquitetura atual:

- renderização dos dados atuais da banca;
- abertura da visualização;
- abertura da edição;
- formulário preenchido com valores atuais;
- validação de entrada inválida;
- chamada correta à API no save;
- estado loading;
- prevenção de submissão duplicada;
- resposta de sucesso;
- interface atualizada após save;
- resposta de erro;
- ausência de atualização falsa após erro.

Não escrever testes que apenas verifiquem mocks sem comportamento observável da feature.

## Validação mínima

Executar autonomamente os scripts existentes aplicáveis:

- testes focados da RTS-44;
- suite frontend relevante;
- typecheck de `apps/web`;
- lint de `apps/web`;
- build de `apps/web`;
- `git diff --check`.

Se algum script global falhar por problema comprovadamente preexistente e fora do escopo, registrar claramente a evidência e continuar com validações focadas quando possível.

## Condições de parada

Parar apenas se:

- o backend não possuir contrato capaz de persistir a edição requerida;
- houver ambiguidade sobre quais campos financeiros podem ser alterados;
- a implementação exigir mudança de regra de negócio no backend;
- a implementação exigir migration;
- surgir alteração arquitetural significativa fora do frontend.

Não parar apenas por:

- necessidade de criar dialog/drawer;
- ausência de teste atual;
- necessidade de criar função no API client;
- necessidade de ajustar tipos locais;
- pequenos problemas de responsividade dentro do fluxo.

## Resultado esperado

Ao final:

- usuário visualiza informações de uma banca;
- usuário edita campos permitidos;
- alterações são persistidas pela API;
- UI reflete os dados atualizados;
- loading, sucesso e erro são tratados;
- testes passam;
- build/typecheck aplicáveis passam;
- nenhum backend ou migration é alterado sem necessidade autorizada.

Verdicto final:

`READY_FOR_HUMAN_REVIEW`

ou, se uma condição real de parada for encontrada:

`BLOCKED`