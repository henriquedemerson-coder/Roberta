# DummyCarts Admin — Gestão de Carrinhos de E-commerce

Aplicação web desenvolvida em React para consultar e administrar carrinhos de compras usando a API pública DummyJSON. A interface oferece listagem e filtro por cliente, visualização detalhada, abertura de compras, atualização de itens e cancelamento de carrinhos.

## Objetivo da aplicação

Demonstrar o desenvolvimento de uma aplicação React integrada a uma API REST, incluindo navegação com React Router, componentes reutilizáveis, formulários controlados com validação, operações HTTP assíncronas, feedback de carregamento/sucesso/erro, acessibilidade por teclado e alternância entre temas claro e escuro.

## Recursos e endpoints utilizados

API principal: [`https://dummyjson.com/carts`](https://dummyjson.com/carts)

| Recurso | Método e endpoint | Descrição |
|---|---|---|
| Listar carrinhos | `GET /carts?limit=12&skip=0&sortBy=total&order={asc\|desc}` | Lista carrinhos com ordenação por valor. |
| Filtrar por cliente | `GET /carts/user/{userId}` | Consulta os carrinhos associados ao ID do cliente. |
| Consultar detalhes | `GET /carts/{id}` | Exibe os produtos e os valores de um carrinho. |
| Criar carrinho | `POST /carts/add` | Envia o ID do cliente e os produtos informados no formulário. |
| Atualizar produtos | `PUT /carts/{id}` | Envia a lista atualizada de produtos, usando `merge: false`. |
| Excluir carrinho | `DELETE /carts/{id}` | Solicita o cancelamento do carrinho. |

APIs auxiliares:

- **Cotação:** [`https://economia.awesomeapi.com.br/json/last/USD-BRL`](https://economia.awesomeapi.com.br/json/last/USD-BRL) — obtém a cotação do dólar para apresentar valores em reais. Se a consulta falhar, a aplicação usa uma taxa padrão de demonstração.
- **Tradução:** LibreTranslate e MyMemory — tentam traduzir títulos de produtos e mensagens de erro para português. A tradução depende da disponibilidade desses serviços externos.

## Requisitos

- Node.js e npm instalados.
- Acesso à internet para consultar as APIs externas.

## Instalação e execução

No terminal, na pasta do projeto, execute:

```bash
npm install
npm run dev
```

O Vite exibirá no terminal o endereço local para abrir a aplicação no navegador.

Para validar ou gerar a versão de produção:

```bash
npm run lint
npm run build
```

## Integrantes

- [Nome completo do(a) integrante 1]
- [Nome completo do(a) integrante 2]
- [Nome completo do(a) integrante 3]

Substitua os campos acima pelos nomes dos integrantes do projeto.

## Limitações e observações sobre a API

- A DummyJSON é uma API de demonstração: operações de criação, atualização e exclusão retornam respostas simuladas e **não persistem alterações no servidor**.
- Para manter a experiência durante a sessão, carrinhos criados, atualizados ou excluídos são complementados localmente usando `sessionStorage`. Esses dados locais são temporários e podem desaparecer ao encerrar a sessão do navegador.
- A API pode retornar dados demonstrativos e IDs que não representam registros reais. O cliente também usa o ID `1` ao enviar a atualização de carrinhos criados localmente; o resultado é associado ao ID local apenas na interface.
- O modo gerente usa códigos fixos de demonstração (`1234`, `ADMIN` ou `GERENTE`) no cliente. Não é um mecanismo de autenticação ou autorização apropriado para produção.
- Cotação e tradução são serviços de terceiros: podem ficar indisponíveis, limitar requisições ou retornar conteúdo sem tradução. A cotação possui um valor padrão de contingência.
- A aplicação depende de conexão com a internet para consultar a DummyJSON e as APIs auxiliares.
