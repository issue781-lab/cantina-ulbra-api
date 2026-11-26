
const express = require('express');

const app = express();

app.use(express.json());

const produtosRoutes = require('./routes/produtosRoutes');
const pedidosRoutes = require('./routes/pedidosRoutes');
const relatoriosRoutes = require('./routes/relatoriosRoutes');

app.get('/', (req, res) => {
    res.status(200).json({
        mensagem: 'API da Cantina ULBRA funcionando!'
    });
});

app.use('/api/produtos', produtosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/relatorios', relatoriosRoutes);

const PORT = 3002;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
