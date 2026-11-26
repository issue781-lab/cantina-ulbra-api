
exports.seed = async function (knex) {
    await knex('pedidos').del();

    await knex('pedidos').insert([
        {
            aluno_nome: 'João Silva',
            produto_id: 1,
            quantidade: 2,
            valor_total: 10.00,
            created_at: '2026-11-20 10:00:00',
            updated_at: '2026-11-20 10:00:00'
        },
        {
            aluno_nome: 'Maria Souza',
            produto_id: 4,
            quantidade: 1,
            valor_total: 6.00,
            created_at: '2026-11-21 11:30:00',
            updated_at: '2026-11-21 11:30:00'
        },
        {
            aluno_nome: 'Pedro Santos',
            produto_id: 2,
            quantidade: 2,
            valor_total: 15.00,
            created_at: '2026-11-22 09:15:00',
            updated_at: '2026-11-22 09:15:00'
        },
        {
            aluno_nome: 'Ana Oliveira',
            produto_id: 5,
            quantidade: 1,
            valor_total: 12.00,
            created_at: '2026-11-23 14:00:00',
            updated_at: '2026-11-23 14:00:00'
        },
        {
            aluno_nome: 'Lucas Pereira',
            produto_id: 6,
            quantidade: 2,
            valor_total: 18.00,
            created_at: '2026-11-24 16:45:00',
            updated_at: '2026-11-24 16:45:00'
        }
    ]);
};
