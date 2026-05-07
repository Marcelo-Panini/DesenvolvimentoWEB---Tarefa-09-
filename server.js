const express = require('express');
const cors = require('cors'); // Importa o pacote CORS
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const FILE = 'data.json';

// --- MIDDLEWARES ---

// O cors() sem parâmetros libera TUDO. Ideal para desenvolvimento.
app.use(cors()); 

// Permite que o servidor entenda JSON enviado pelo Axios/Fetch
app.use(bodyParser.json());

// --- FUNÇÕES AUXILIARES ---

function readNotes() {
    try {
        const data = fs.readFileSync(FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        // Se o arquivo não existir ou estiver vazio, retorna um array vazio
        return [];
    }
}

function saveNotes(notes) {
    fs.writeFileSync(FILE, JSON.stringify(notes, null, 2));
}

// --- ROTAS (CRUD) ---

// [GET] Listar todas as notas
app.get('/api/notes', (req, res) => {
    const notes = readNotes();
    res.json(notes);
});

// [POST] Criar nova nota
app.post('/api/notes', (req, res) => {
    const notes = readNotes();
    const novaNota = {
        id: Date.now().toString(), // Gera um ID único baseado no tempo
        titulo: req.body.titulo,
        texto: req.body.texto
    };
    notes.push(novaNota);
    saveNotes(notes);
    res.status(201).json(novaNota);
});

// [PUT] Editar nota existente
app.put('/api/notes/:id', (req, res) => {
    const notes = readNotes();
    const index = notes.findIndex(n => n.id === req.params.id);

    if (index >= 0) {
        notes[index].titulo = req.body.titulo;
        notes[index].texto = req.body.texto;
        saveNotes(notes);
        res.json(notes[index]);
    } else {
        res.status(404).json({ erro: 'Nota não encontrada' });
    }
});

// [DELETE] Remover nota
app.delete('/api/notes/:id', (req, res) => {
    const notes = readNotes();
    const novasNotas = notes.filter(n => n.id !== req.params.id);
    
    // Verifica se a nota existia antes de "remover"
    if (notes.length === novasNotas.length) {
        return res.status(404).json({ erro: 'Nota não encontrada' });
    }

    saveNotes(novasNotas);
    res.json({ mensagem: 'Nota removida com sucesso' });
});

// --- INICIALIZAÇÃO ---

app.listen(PORT, () => {
    console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
    console.log(`📂 Banco de dados: ${FILE}`);
});