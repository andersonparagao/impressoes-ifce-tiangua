export default function CamposDisciplina({ disciplina = { ativo: true }, cursos, selecionados = [] }) {
  const marcados = new Set(selecionados);
  return (
    <div className="row g-3">
      <div className="col-12"><label className="form-label" htmlFor="nome">Nome</label><input id="nome" name="nome" className="form-control" defaultValue={disciplina.nome || ''} maxLength={150} /></div>
      <div className="col-12">
        <span className="form-label d-block">Cursos</span>
        <div className="check-list">
          {cursos.map((c) => (
            <div className="form-check" key={c.id}>
              <input className="form-check-input" type="checkbox" name="cursos" value={c.id} id={`curso-${c.id}`} defaultChecked={marcados.has(c.id)} />
              <label className="form-check-label" htmlFor={`curso-${c.id}`}>{c.sigla ? `${c.nome} (${c.sigla})` : c.nome}</label>
            </div>
          ))}
        </div>
      </div>
      <div className="col-12"><div className="form-check form-switch"><input id="ativo" name="ativo" type="checkbox" className="form-check-input" role="switch" defaultChecked={disciplina.ativo} /><label className="form-check-label" htmlFor="ativo">Ativa</label></div></div>
    </div>
  );
}
