# DummyCarts Admin — Gestao de Carrinhos de E-commerce

Aplicacao web desenvolvida em React para consulta, filtragem, criacao, atualizacao e exclusao de carrinhos de compras utilizando a API publica DummyJSON.

## Objetivo da Aplicacao
Demonstrar o consumo completo de uma API RESTful em React aplicando roteamento SPA, componentizacao reutilizavel, gerenciamento de estados assincronos (carregamento, sucesso e erro), formularios controlados com validacao e boas praticas de acessibilidade e HTML semantico.

## Recursos e Endpoints Utilizados
Base URL: `https://dummyjson.com/carts`

- **Listar carrinhos com ordenacao:** `GET /carts?limit=12&skip=0&sortBy=total&order={asc|desc}`
- **Filtrar carrinhos por usuario:** `GET /carts/user/{userId}`
- **Consultar detalhes de um carrinho:** `GET /carts/{id}`
- **Criar novo carrinho:** `POST /carts/add`
- **Atualizar produtos do carrinho:** `PUT /carts/{id}` (com `merge: true`)
- **Excluir carrinho:** `DELETE /carts/{id}`

## Como Instalar e Executar

1. Clone o repositorio:
   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   cd gestao-carrinhos
   ```

## Arquitetura e APIs Integradas

1. **API de Carrinhos e Produtos (DummyJSON):** `https://dummyjson.com/carts` (`GET`, `POST`, `PUT`, `DELETE`).
2. **API de Cambio em Tempo Real (AwesomeAPI):** `https://economia.awesomeapi.com.br/json/last/USD-BRL`, usada para converter os valores de Dolar em Real.
3. **API de Traducao (LibreTranslate + Fallback MyMemory):** traduz titulos de produtos e mensagens de erro para portugues.

## Regra de Negocio

- **Modo Operador/Cliente:** consulta carrinhos, filtra por cliente, abre novas compras (`POST`) e registra novos itens (`PUT`).
- **Modo Gerente (Cartao Admin - codigo `1234`):** altera quantidades, estorna itens e cancela compras.
