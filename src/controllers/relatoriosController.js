const db = require('../database/connection');

// Relatório de vendas por categoria
exports.vendasPorCategoria = async (req, res) => {
    try {
        const relatorio = await db('pedidos')
            .join('produtos', 'pedidos.produto_id', 'produtos.id')
            .select('produtos.categoria')
            .sum({
                faturamento: 'pedidos.valor_total',
                itens_vendidos: 'pedidos.quantidade'
            })
            .count({
                total_pedidos: 'pedidos.id'
            })
            .groupBy('produtos.categoria')
            .orderBy('produtos.categoria', 'asc');

        return res.status(200).json(relatorio);

    } catch (error) {
        console.error('Erro ao gerar vendas por categoria:', error);

        return res.status(500).json({
            erro: 'Erro interno ao gerar relatório de vendas por categoria.'
        });
    }
};
// Relatório dos 5 produtos mais vendidos
exports.topProdutos = async (req, res) => {
    try {
        const relatorio = await db('pedidos')
            .join('produtos', 'pedidos.produto_id', 'produtos.id')
            .select(
                'produtos.id',
                'produtos.nome'
            )
            .sum({
                total_vendido: 'pedidos.quantidade'
            })
            .groupBy('produtos.id', 'produtos.nome')
            .orderBy('total_vendido', 'desc')
            .limit(5);

        return res.status(200).json(relatorio);

    } catch (error) {
        console.error('Erro ao gerar top produtos:', error);

        return res.status(500).json({
            erro: 'Erro interno ao gerar relatório dos produtos mais vendidos.'
        });
    }
};
// Relatório de faturamento por período
exports.faturamento = async (req, res) => {
    try {
        const { data_inicio, data_fim } = req.query;

        if (!data_inicio || !data_fim) {
            return res.status(400).json({
                erro: 'Informe a data_inicio e a data_fim.'
            });
        }

        const inicioValido = /^\d{4}-\d{2}-\d{2}$/.test(data_inicio);
        const fimValido = /^\d{4}-\d{2}-\d{2}$/.test(data_fim);

        if (!inicioValido || !fimValido || data_inicio > data_fim) {
            return res.status(400).json({
                erro: 'Informe um período válido no formato AAAA-MM-DD.'
            });
        }

        const resultado = await db('pedidos')
            .whereBetween('created_at', [
                `${data_inicio} 00:00:00`,
                `${data_fim} 23:59:59`
            ])
            .sum({
                faturamento_total: 'valor_total'
            })
            .first();

        return res.status(200).json({
            data_inicio,
            data_fim,
            faturamento_total: resultado.faturamento_total || 0
        });

    } catch (error) {
        console.error('Erro ao gerar faturamento:', error);

        return res.status(500).json({
            erro: 'Erro interno ao gerar relatório de faturamento.'
        });
    }
};