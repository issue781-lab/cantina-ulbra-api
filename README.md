# Cantina ULBRA API

**Aluno:** Victor Eduardo Santos Lisboa  
**Disciplina:** Desenvolvimento Back-End  
**Professor:** Victor Costa Melo  
**Instituição:** ULBRA

## 1. Sobre o projeto

A Cantina ULBRA API é uma aplicação desenvolvida como trabalho prático da disciplina de Desenvolvimento Back-End.

O sistema permite gerenciar produtos, pedidos e estoque de uma cantina, além de disponibilizar relatórios de vendas e faturamento.

## 2. Tecnologias utilizadas

- Node.js
- Express
- Knex.js
- SQLite3

## 3. Estrutura do projeto

```text
cantina-ulbra-api/
├── src/
│   ├── controllers/
│   ├── routes/
│   ├── database/
│   │   ├── migrations/
│   │   ├── seeds/
│   │   └── connection.js
│   └── server.js
├── knexfile.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 4. Instalação e execução

### Pré-requisitos

- Node.js instalado.
- npm instalado.

### Instalar dependências

```bash
npm install
```

### Executar migrations

```bash
npx knex migrate:latest
```

### Executar seeds

```bash
npx knex seed:run
```

### Iniciar o servidor

```bash
npm start
```

O servidor será iniciado em:

`http://localhost:3002`

## 5. Endpoints da API

### Produtos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/produtos` | Lista produtos |
| GET | `/api/produtos/:id` | Busca produto por ID |
| POST | `/api/produtos` | Cadastra produto |
| PUT | `/api/produtos/:id` | Atualiza produto |
| DELETE | `/api/produtos/:id` | Exclui produto |

O endpoint de listagem aceita os filtros opcionais `categoria` e `ativo`.

Exemplo de requisição (POST):

```json
{
  "nome": "Café Expresso",
  "categoria": "Bebidas",
  "preco": 5.00,
  "estoque": 48,
  "ativo": true
}

Resposta esperada (201 Created):

{
  "id": 1,
  "nome": "Café Expresso",
  "categoria": "Bebidas",
  "preco": 5,
  "estoque": 48,
  "ativo": true
}
```

### Pedidos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/pedidos` | Lista pedidos com paginação |
| GET | `/api/pedidos/:id` | Busca pedido por ID |
| POST | `/api/pedidos` | Cria pedido |
| DELETE | `/api/pedidos/:id` | Exclui pedido |

A listagem aceita os parâmetros `limit`, `offset` e `aluno`.

Exemplo de requisição (POST):

```json
{
  "aluno_nome": "João Silva",
  "produto_id": 1,
  "quantidade": 2
}

Resposta esperada (201 Created):

{
  "id": 6,
  "aluno_nome": "João Silva",
  "produto_id": 1,
  "quantidade": 2,
  "valor_total": 10
}
```

O valor total é calculado automaticamente pela API com base no preço cadastrado no banco de dados.

### Relatórios

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/relatorios/vendas-por-categoria` | Faturamento e itens vendidos por categoria |
| GET | `/api/relatorios/top-produtos` | Lista os cinco produtos mais vendidos |
| GET | `/api/relatorios/faturamento` | Calcula o faturamento por período |

Exemplo de consulta de faturamento:

`/api/relatorios/faturamento?data_inicio=2026-11-20&data_fim=2026-11-24`

Exemplo de resposta de vendas por categoria:

```json
[
  {
    "categoria": "Bebidas",
    "faturamento": 25,
    "itens_vendidos": 4,
    "total_pedidos": 2
  },
  {
    "categoria": "Lanches",
    "faturamento": 36,
    "itens_vendidos": 4,
    "total_pedidos": 3
  }
]

Exemplo de resposta dos cinco produtos mais vendidos:

```json
[
  {
    "nome": "Café Expresso",
    "total_vendido": 2
  },
  {
    "nome": "Suco Natural",
    "total_vendido": 2
  },
  {
    "nome": "Pastel de Frango",
    "total_vendido": 2
  },
  {
    "nome": "Pão de Queijo",
    "total_vendido": 1
  },
  {
    "nome": "Sanduíche Natural",
    "total_vendido": 1
  }
]

## 6. Regras de negócio

- O valor total do pedido é calculado pela API, utilizando o preço do produto armazenado no banco.
- Não é permitido realizar pedidos com estoque insuficiente.
- A criação de um pedido desconta automaticamente a quantidade correspondente do estoque.
- A exclusão de um pedido devolve a quantidade ao estoque.
- Produtos inativos não podem ser vendidos.
- Produtos que possuem histórico de pedidos não podem ser excluídos.

## 7. Transações com Knex

As operações de criação e exclusão de pedidos utilizam `db.transaction()` do Knex.

Na criação, o registro do pedido e a baixa do estoque são executados dentro da mesma transação. Na exclusão, a devolução do estoque e a remoção do pedido também são realizadas dentro de uma transação.

Dessa forma, caso alguma operação falhe, as alterações são revertidas, preservando a integridade dos dados.

## 8. Banco de dados

O projeto utiliza SQLite3 como banco de dados.

As migrations criam as tabelas `produtos` e `pedidos`, incluindo suas respectivas restrições e relacionamentos.

Os seeds inserem produtos e pedidos de demonstração para facilitar os testes da API.

## 9. Códigos HTTP utilizados

- `200`: Requisição realizada com sucesso.
- `201`: Registro criado com sucesso.
- `204`: Registro excluído com sucesso.
- `400`: Dados inválidos ou incompletos.
- `404`: Registro não encontrado.
- `409`: Conflito com uma regra de negócio.
- `500`: Erro interno do servidor.