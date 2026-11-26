const db = require('../database/connection');

// Listar pedidos com paginação e filtro por aluno
exports.listarPedidos = async (req, res) => {
    try {
        const limite = Number(req.query.limit) || 10;
        const deslocamento = Number(req.query.offset) || 0;
        const aluno = req.query.aluno;

        if (
            !Number.isInteger(limite) ||
            !Number.isInteger(deslocamento) ||
            limite < 1 ||
            deslocamento < 0
        ) {
            return res.status(400).json({
                erro: 'Os parâmetros de paginação são inválidos.'
            });
        }

        let consulta = db('pedidos')
            .select(
                'id',
                'aluno_nome',
                'produto_id',
                'quantidade',
                'valor_total',
                'created_at',
                'updated_at'
            );

        if (aluno) {
            consulta = consulta.where('aluno_nome', 'like', `%${aluno}%`);
        }

        const pedidos = await consulta
            .orderBy('id', 'asc')
            .limit(limite)
            .offset(deslocamento);

        return res.status(200).json(pedidos);

    } catch (error) {
        console.error('Erro ao listar pedidos:', error);

        return res.status(500).json({
            erro: 'Erro interno ao listar pedidos.'
        });
    }
};
// Buscar pedido por ID
exports.buscarPedidoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const pedido = await db('pedidos')
            .join('produtos', 'pedidos.produto_id', 'produtos.id')
            .select(
                'pedidos.id',
                'pedidos.aluno_nome',
                'pedidos.produto_id',
                'produtos.nome as produto_nome',
                'pedidos.quantidade',
                'pedidos.valor_total',
                'pedidos.created_at',
                'pedidos.updated_at'
            )
            .where('pedidos.id', id)
            .first();

        if (!pedido) {
            return res.status(404).json({
                erro: 'Pedido não encontrado.'
            });
        }

        return res.status(200).json(pedido);

    } catch (error) {
        console.error('Erro ao buscar pedido:', error);

        return res.status(500).json({
            erro: 'Erro interno ao buscar pedido.'
        });
    }
};
// Criar pedido
exports.criarPedido = async (req, res) => {
    try {
        const { aluno_nome, produto_id, quantidade } = req.body;

        // Validar campos obrigatórios
        if (
            !aluno_nome ||
            produto_id === undefined ||
            quantidade === undefined
        ) {
            return res.status(400).json({
                erro: 'Preencha todos os campos obrigatórios.'
            });
        }

        if (
            typeof aluno_nome !== 'string' ||
            !aluno_nome.trim() ||
            !Number.isInteger(Number(produto_id)) ||
            Number(produto_id) < 1 ||
            !Number.isInteger(quantidade) ||
            quantidade < 1
        ) {
            return res.status(400).json({
                erro: 'Os dados informados são inválidos.'
            });
        }

        // Iniciar transação
        const resultado = await db.transaction(async (trx) => {

            // Buscar produto no banco
            const produto = await trx('produtos')
                .where({ id: Number(produto_id) })
                .first();

            if (!produto) {
                throw {
                    status: 404,
                    mensagem: 'Produto não encontrado.'
                };
            }

            // Verificar se o produto está ativo
            if (!produto.ativo) {
                throw {
                    status: 400,
                    mensagem: 'Este produto está inativo e não pode ser vendido.'
                };
            }

            // Verificar estoque
            if (produto.estoque < quantidade) {
                throw {
                    status: 409,
                    mensagem: 'Estoque insuficiente para realizar o pedido.'
                };
            }

            // Calcular valor usando o preço do banco
            const valorTotal = Number(
                (Number(produto.preco) * quantidade).toFixed(2)
            );

            // Registrar pedido
            const [id] = await trx('pedidos').insert({
                aluno_nome: aluno_nome.trim(),
                produto_id: Number(produto_id),
                quantidade,
                valor_total: valorTotal
            });

            // Descontar estoque
            await trx('produtos')
                .where({ id: Number(produto_id) })
                .decrement('estoque', quantidade);

            return {
                id,
                aluno_nome: aluno_nome.trim(),
                produto_id: Number(produto_id),
                produto_nome: produto.nome,
                quantidade,
                valor_total: valorTotal
            };
        });

        return res.status(201).json({
            mensagem: 'Pedido criado com sucesso!',
            pedido: resultado
        });

    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                erro: error.mensagem
            });
        }

        console.error('Erro ao criar pedido:', error);

        return res.status(500).json({
            erro: 'Erro interno ao criar pedido.'
        });
    }
};
// Excluir pedido e devolver produtos ao estoque
exports.excluirPedido = async (req, res) => {
    try {
        const { id } = req.params;

        await db.transaction(async (trx) => {

            // Buscar pedido
            const pedido = await trx('pedidos')
                .where({ id })
                .first();

            if (!pedido) {
                throw {
                    status: 404,
                    mensagem: 'Pedido não encontrado.'
                };
            }

            // Devolver quantidade ao estoque
            await trx('produtos')
                .where({ id: pedido.produto_id })
                .increment('estoque', pedido.quantidade);

            // Excluir pedido
            await trx('pedidos')
                .where({ id })
                .del();
        });

        return res.status(204).send();

    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                erro: error.mensagem
            });
        }

        console.error('Erro ao excluir pedido:', error);

        return res.status(500).json({
            erro: 'Erro interno ao excluir pedido.'
        });
    }
};
