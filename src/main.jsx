import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const api = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080'}/api/v1/localizacoes`;
const vazio = { codigo: '', nome: '', tipo: '', descricao: '', localPaiId: '' };

async function requisitar(caminho = '', opcoes) {
  const resposta = await fetch(api + caminho, opcoes);
  const corpo = await resposta.json();
  if (!resposta.ok) {
    throw new Error(corpo.message || 'A API recusou a operação.');
  }
  return corpo.data;
}

function mensagem(erro) {
  return erro instanceof TypeError ? 'Não foi possível conectar à API.' : erro.message;
}

function Localizacoes() {
  const [lista, setLista] = useState([]);
  const [formulario, setFormulario] = useState(vazio);
  const [idEdicao, setIdEdicao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erroLista, setErroLista] = useState('');
  const [erroFormulario, setErroFormulario] = useState('');
  const [aviso, setAviso] = useState('');

  async function carregar() {
    setCarregando(true);
    setErroLista('');
    try {
      setLista(await requisitar());
    } catch (erro) {
      setErroLista(mensagem(erro));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  function editar(local) {
    setIdEdicao(local.id);
    setFormulario({
      codigo: local.codigo,
      nome: local.nome,
      tipo: local.tipo ?? '',
      descricao: local.descricao ?? '',
      localPaiId: local.localPaiId ?? '',
    });
    setErroFormulario('');
    setAviso('');
  }

  function limpar() {
    setIdEdicao(null);
    setFormulario(vazio);
    setErroFormulario('');
  }

  function alterar(campo) {
    return (evento) => setFormulario({ ...formulario, [campo]: evento.target.value });
  }

  async function salvar(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErroFormulario('');
    setAviso('');
    try {
      const editando = idEdicao !== null;
      await requisitar(editando ? `/${idEdicao}` : '', {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formulario,
          codigo: formulario.codigo.trim(),
          nome: formulario.nome.trim(),
          localPaiId: formulario.localPaiId === '' ? null : Number(formulario.localPaiId),
        }),
      });
      limpar();
      setAviso(editando ? 'Localização atualizada.' : 'Localização cadastrada.');
      await carregar();
    } catch (erro) {
      setErroFormulario(mensagem(erro));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main>
      <h1>Localizações</h1>
      <section aria-labelledby="titulo-formulario">
        <h2 id="titulo-formulario">{idEdicao === null ? 'Nova localização' : 'Editar localização'}</h2>
        <form onSubmit={salvar}>
          <fieldset disabled={salvando}>
            <label>Código<input required maxLength={50} value={formulario.codigo} onChange={alterar('codigo')} /></label>
            <label>Nome<input required maxLength={255} value={formulario.nome} onChange={alterar('nome')} /></label>
            <label>Tipo<input maxLength={100} value={formulario.tipo} onChange={alterar('tipo')} /></label>
            <label>Localização pai
              <select value={formulario.localPaiId} onChange={alterar('localPaiId')}>
                <option value="">Sem localização pai</option>
                {lista.filter((local) => local.id !== idEdicao).map((local) => (
                  <option key={local.id} value={local.id}>{local.enderecoCompleto || local.nome}</option>
                ))}
              </select>
            </label>
            <label className="largura-total">Descrição
              <textarea maxLength={255} rows={3} value={formulario.descricao} onChange={alterar('descricao')} />
            </label>
            <div className="acoes largura-total">
              <button type="submit">{salvando ? 'Salvando…' : 'Salvar'}</button>
              {idEdicao !== null && <button type="button" className="secundario" onClick={limpar}>Cancelar</button>}
            </div>
          </fieldset>
          {erroFormulario && <p role="alert" className="erro">{erroFormulario}</p>}
          {aviso && <p role="status">{aviso}</p>}
        </form>
      </section>
      <section aria-labelledby="titulo-lista">
        <h2 id="titulo-lista">Localizações cadastradas</h2>
        {carregando && <p role="status">Carregando localizações…</p>}
        {erroLista && <><p role="alert" className="erro">{erroLista}</p><button onClick={carregar}>Tentar novamente</button></>}
        {!carregando && !erroLista && lista.length === 0 && <p>Nenhuma localização cadastrada.</p>}
        <ul>
          {lista.map((local) => (
            <li key={local.id}>
              <div><strong>{local.codigo}</strong><br />{local.enderecoCompleto || local.nome}</div>
              <button className="secundario" disabled={salvando} onClick={() => editar(local)} aria-label={`Editar ${local.codigo}`}>Editar</button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<Localizacoes />);
