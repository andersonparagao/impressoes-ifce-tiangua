export default function CamposCurso({ curso = { ativo: true } }) {
  return (
    <div className="row g-3">
      <div className="col-md-8"><label className="form-label" htmlFor="nome">Nome</label><input id="nome" name="nome" className="form-control" defaultValue={curso.nome || ''} maxLength={150} /></div>
      <div className="col-md-4"><label className="form-label" htmlFor="sigla">Sigla</label><input id="sigla" name="sigla" className="form-control" defaultValue={curso.sigla || ''} maxLength={20} /></div>
      <div className="col-12"><div className="form-check form-switch"><input id="ativo" name="ativo" type="checkbox" className="form-check-input" role="switch" defaultChecked={curso.ativo} /><label className="form-check-label" htmlFor="ativo">Ativo</label></div></div>
    </div>
  );
}
