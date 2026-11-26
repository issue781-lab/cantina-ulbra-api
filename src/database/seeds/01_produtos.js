
exports.seed = async function (knex) {
    await knex('pedidos').del();
    await knex('produtos').del();

    await knex('produtos').insert([
        {
            nome: 'Café Expresso',
            categoria: 'Bebidas',
            preco: 5.00,
            estoque: 48,
            ativo: true
        },
        {
            nome: 'Suco Natural',
            categoria: 'Bebidas',
            preco: 7.50,
            estoque: 28,
            ativo: true
        },
        {
            nome: 'Água Mineral',
            categoria: 'Bebidas',
            preco: 3.00,
            estoque: 60,
            ativo: true
        },
        {
            nome: 'Pão de Queijo',
            categoria: 'Lanches',
            preco: 6.00,
            estoque: 39,
            ativo: true
        },
        {
            nome: 'Sanduíche Natural',
            categoria: 'Lanches',
            preco: 12.00,
            estoque: 24,
            ativo: true
        },
        {
            nome: 'Pastel de Frango',
            categoria: 'Lanches',
            preco: 9.00,
            estoque: 18,
            ativo: true
        }
    ]);
};
