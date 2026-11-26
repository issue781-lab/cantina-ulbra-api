const express = require('express');

const router = express.Router();

const pedidosController = require('../controllers/pedidosController');

router.get('/', pedidosController.listarPedidos);
router.get('/:id', pedidosController.buscarPedidoPorId);
router.post('/', pedidosController.criarPedido);
router.delete('/:id', pedidosController.excluirPedido);

module.exports = router;