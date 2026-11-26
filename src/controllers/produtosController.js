
const db = require('../database/connection');

// Listar produtos
exports.listarProdutos = async (req, res) => {
    try {
        const consulta = db('produtos').select(
            'id',
            'nome',
            'categoria',
            'preco',
            'estoque',
            'ativo'
        );

        // Filtro por categoria
        if (req.query.categoria) {
            consulta.where('categoria', req.query.categoria);
        }

        // Filtro por situação (ativo ou inativo)
        if (req.query.ativo !== undefined) {
            const ativo = req.query.ativo.toLowerCase();

            if (ativo !== 'true' && ativo !== 'false') {
                return res.status(400).json({
                    erro: 'O filtro ativo deve ser true ou false.'
                });
            }

            consulta.where('ativo', ativo === 'true');
        }

        const produtos = await consulta;

        return res.status(200).json(produtos);

    } catch (error) {
        console.error('Erro ao listar produtos:', error);

        return res.status(500).json({
            erro: 'Erro interno ao consultar produtos.'
        });
    }
};

// Buscar produto pelo ID
exports.buscarProdutoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const produto = await db('produtos')
            .select(
                'id',
                'nome',
                'categoria',
                'preco',
                'estoque',
                'ativo'
            )
            .where({ id })
            .first();

        if (!produto) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        return res.status(200).json(produto);

    } catch (error) {
        console.error('Erro ao buscar produto:', error);

        return res.status(500).json({
            erro: 'Erro interno ao consultar o produto.'
        });
    }
};
// Cadastrar produto
exports.cadastrarProduto = async (req, res) => {
    try {
        const { nome, categoria, preco, estoque, ativo } = req.body;

        // Validar campos obrigatórios
        if (
            !nome ||
            !categoria ||
            preco === undefined ||
            estoque === undefined
        ) {
            return res.status(400).json({
                erro: 'Preencha todos os campos obrigatórios.'
            });
        }

        // Validar os dados recebidos
        if (
            typeof nome !== 'string' ||
            typeof categoria !== 'string' ||
            typeof preco !== 'number' ||
            typeof estoque !== 'number' ||
            !Number.isFinite(preco) ||
            !Number.isInteger(estoque) ||
            preco < 0 ||
            estoque < 0 ||
            (ativo !== undefined && typeof ativo !== 'boolean')
        ) {
            return res.status(400).json({
                erro: 'Os dados informados são inválidos.'
            });
        }

        // Verificar se o produto já existe
        const produtoExistente = await db('produtos')
            .where({ nome })
            .first();

        if (produtoExistente) {
            return res.status(409).json({
                erro: 'Já existe um produto com esse nome.'
            });
        }

        // Inserir produto no banco
        const [id] = await db('produtos').insert({
            nome,
            categoria,
            preco,
            estoque,
            ativo: ativo === undefined ? true : ativo
        });

        return res.status(201).json({
            mensagem: 'Produto cadastrado com sucesso!',
            id
        });

    } catch (error) {
        console.error('Erro ao cadastrar produto:', error);

        return res.status(500).json({
            erro: 'Erro interno ao cadastrar produto.'
        });
    }
};
// Atualizar produto
exports.atualizarProduto = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, categoria, preco, estoque, ativo } = req.body;

        // Verificar se o produto existe
        const produto = await db('produtos')
            .where({ id })
            .first();

        if (!produto) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        // Validar os campos recebidos
        if (
            (nome !== undefined && (typeof nome !== 'string' || !nome.trim())) ||
            (categoria !== undefined && (typeof categoria !== 'string' || !categoria.trim())) ||
            (preco !== undefined && (typeof preco !== 'number' || !Number.isFinite(preco) || preco < 0)) ||
            (estoque !== undefined && (!Number.isInteger(estoque) || estoque < 0)) ||
            (ativo !== undefined && typeof ativo !== 'boolean')
        ) {
            return res.status(400).json({
                erro: 'Os dados informados são inválidos.'
            });
        }

        // Verificar nome duplicado
        if (nome !== undefined) {
            const nomeExistente = await db('produtos')
                .where({ nome })
                .whereNot({ id })
                .first();

            if (nomeExistente) {
                return res.status(409).json({
                    erro: 'Já existe outro produto com esse nome.'
                });
            }
        }

        const dadosAtualizados = {};

        if (nome !== undefined) dadosAtualizados.nome = nome.trim();
        if (categoria !== undefined) dadosAtualizados.categoria = categoria.trim();
        if (preco !== undefined) dadosAtualizados.preco = preco;
        if (estoque !== undefined) dadosAtualizados.estoque = estoque;
        if (ativo !== undefined) dadosAtualizados.ativo = ativo;

        if (Object.keys(dadosAtualizados).length === 0) {
            return res.status(400).json({
                erro: 'Informe ao menos um campo para atualizar.'
            });
        }

        await db('produtos')
            .where({ id })
            .update(dadosAtualizados);

        return res.status(200).json({
            mensagem: 'Produto atualizado com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao atualizar produto:', error);

        return res.status(500).json({
            erro: 'Erro interno ao atualizar produto.'
        });
    }
};
// Excluir produto
exports.excluirProduto = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar se o produto existe
        const produto = await db('produtos')
            .where({ id })
            .first();

        if (!produto) {
            return res.status(404).json({
                erro: 'Produto não encontrado.'
            });
        }

        // Verificar se existem pedidos relacionados ao produto
        const pedidoExistente = await db('pedidos')
            .where({ produto_id: id })
            .first();

        if (pedidoExistente) {
            return res.status(409).json({
                erro: 'Não é possível excluir este produto, pois existem pedidos vinculados a ele.'
            });
        }

        // Excluir produto
        await db('produtos')
            .where({ id })
            .del();

        return res.status(204).send();

    } catch (error) {
        console.error('Erro ao excluir produto:', error);

        return res.status(500).json({
            erro: 'Erro interno ao excluir produto.'
        });
    }
};