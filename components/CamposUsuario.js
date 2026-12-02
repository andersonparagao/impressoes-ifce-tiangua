import { PAPEIS } from '@/lib/auth';

export default function CamposUsuario({ usuario = {}, novo }) {
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <label className="form-label" htmlFor="email">E-mail institucional</label>
        <input id="email" name="email" type="email" className="form-control" defaultValue={usuario.email || ''} placeholder="nome@ifce.edu.br" />
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="papel">Perfil</label>
        <select id="papel" name="papel" className="form-select" defaultValue={usuario.papel || 'DOCENTE'}>
          {Object.entries(PAPEIS).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
        </select>
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="nome">Nome</label>
        <input id="nome" name="nome" className="form-control" defaultValue={usuario.nome || ''} />
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="sobrenome">Sobrenome</label>
        <input id="sobrenome" name="sobrenome" className="form-control" defaultValue={usuario.sobrenome || ''} />
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="senha">{novo ? 'Senha' : 'Nova senha (opcional)'}</label>
        <input id="senha" name="senha" type="password" className="form-control" autoComplete="new-password" />
        {!novo && <div className="form-text">Preencha apenas para redefinir a senha deste usuário.</div>}
      </div>
      <div className="col-md-6">
        <label className="form-label" htmlFor="confirmacao">Confirmação da senha</label>
        <input id="confirmacao" name="confirmacao" type="password" className="form-control" autoComplete="new-password" />
      </div>
      {!novo && (
        <div className="col-12">
          <div className="form-check form-switch">
            <input id="ativo" name="ativo" type="checkbox" className="form-check-input" role="switch" defaultChecked={usuario.ativo} />
            <label className="form-check-label" htmlFor="ativo">Conta ativa (desmarque para bloquear o acesso)</label>
          </div>
        </div>
      )}
    </div>
  );
}
