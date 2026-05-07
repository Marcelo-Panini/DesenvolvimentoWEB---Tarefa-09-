import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

const API_URL = 'https://desenvolvimentoweb-tarefa-09.onrender.com/api/notes';
function App() {
  const [notes, setNotes] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [editId, setEditId] = useState(null);

  // --- BUSCAR NOTAS ---
  const fetchNotes = async () => {
    try {
      const res = await axios.get(API_URL);
      setNotes(res.data);
    } catch (err) {
      console.error("Erro ao buscar notas", err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // --- ADICIONAR OU SALVAR EDIÇÃO ---
  const handleSubmit = async () => {
    if (!titulo || !texto) return alert("Preencha todos os campos!");

    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, { titulo, texto });
        setEditId(null);
      } else {
        await axios.post(API_URL, { titulo, texto });
      }
      setTitulo('');
      setTexto('');
      fetchNotes();
    } catch (err) {
      console.error("Erro ao salvar nota", err);
    }
  };

  // --- PREPARAR EDIÇÃO ---
  const startEdit = (note) => {
    setEditId(note.id);
    setTitulo(note.titulo);
    setTexto(note.texto);
  };

  // --- EXCLUIR ---
  const deleteNote = async (id) => {
    if (window.confirm("Deseja mesmo excluir esta nota?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchNotes();
      } catch (err) {
        console.error("Erro ao deletar nota", err);
      }
    }
  };

  return (
    <div className="container">
      <h1>Minhas Notas</h1>
      
      <div className="form-container">
        <input 
          className="input-titulo"
          placeholder="Título" 
          value={titulo} 
          onChange={(e) => setTitulo(e.target.value)} 
        />
        <input 
          className="input-texto"
          placeholder="O que você está pensando?" 
          value={texto} 
          onChange={(e) => setTexto(e.target.value)} 
        />
        <button 
          onClick={handleSubmit} 
          className={editId ? "btn-save" : "btn-add"}
        >
          {editId ? 'Salvar' : 'Adicionar'}
        </button>
        
        {editId && (
          <button className="btn-cancel" onClick={() => {setEditId(null); setTitulo(''); setTexto('');}}>
            Cancelar
          </button>
        )}
      </div>

      <ul>
        {notes.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888' }}>Nenhuma nota encontrada.</p>
        ) : (
          notes.map(note => (
            <li key={note.id} className="note-item">
              <div className="note-content">
                <strong>{note.titulo}</strong>
                <span>{note.texto}</span>
              </div>
              <div className="note-actions">
                <button className="btn-edit" onClick={() => startEdit(note)}>Editar</button>
                <button className="btn-delete" onClick={() => deleteNote(note.id)}>Excluir</button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default App;
