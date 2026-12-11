import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Link } from 'react-router-dom';

function Admin() {
  const [mensagens, setMensagens] = useState([]);

  const [authorized, setAuthorized] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthorized(session?.user?.app_metadata?.role === 'admin');
      setMensagens([]);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function login(event) {
    event.preventDefault();
    setErrorMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPassword('');
    if (error) setErrorMessage('Não foi possível iniciar sessão.');
  }

  async function fetchMensagens() {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || user?.app_metadata?.role !== 'admin') {
      setAuthorized(false);
      setMensagens([]);
      return;
    }
    const { data, error } = await supabase
      .from('contatos')
      .select('id, created_at, nome, email, mensagem')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMessage('Não foi possível carregar os dados.');
    } else {
      setMensagens(data);
    }
  }

  if (!authorized) return (
    <main className="p-8 text-white">
      <h1>Área administrativa</h1>
      <form onSubmit={login}>
        <label>Email <input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Senha <input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button type="submit">Entrar</button>
      </form>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <p>Acesso reservado a administradores autorizados.</p>
    </main>
  );

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <Link to="/">← Voltar para o Site</Link>
      <h1>Painel de Leads - Imperium Wolf</h1>
      <button onClick={() => supabase.auth.signOut()}>Sair</button>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <button onClick={fetchMensagens} style={{ marginBottom: '20px', padding: '10px' }}>Atualizar Lista</button>
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', color: '#333' }}>
          <thead>
            <tr style={{ backgroundColor: '#007bff', color: 'white' }}>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Data</th>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Nome</th>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Email</th>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Mensagem</th>
            </tr>
          </thead>
          <tbody>
            {mensagens.map((m) => (
              <tr key={m.id}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{new Date(m.created_at).toLocaleDateString('pt-BR')}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{m.nome}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{m.email}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{m.mensagem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Admin;