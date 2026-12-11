import exported from '../../dados.js?raw';
export type Account = { id: string; nome: string; tipo: string; atual: number; disponivel: number | null };
export type Transaction = { data: string; conta: string; nome: string; centavos: number; grupo: string; pendente: boolean };
export type Sample = { referencia: string; inicio: string; moeda: string; contas: Account[]; transacoes: Transaction[] };
// The supplied exporter deliberately writes a classic JS declaration. Read that same artifact, not a duplicate.
export const sample: Sample = JSON.parse(exported.replace(/^const amostra =\s*/, '').replace(/;\s*$/, ''));
export const money = (cents: number) => 'US$ ' + (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const date = (iso: string) => iso.split('-').reverse().join('/');
export type Filters = { conta: string; inicio: string; fim: string };
export const defaultFilters: Filters = { conta: 'todas', inicio: sample.inicio, fim: sample.referencia };
export function balances() {
  const deposits = sample.contas.filter(a => a.tipo !== 'Cartão');
  const cards = sample.contas.filter(a => a.tipo === 'Cartão');
  return { available: deposits.reduce((s, a) => s + (a.disponivel ?? 0), 0), current: deposits.reduce((s, a) => s + a.atual, 0), debt: cards.reduce((s, a) => s + a.atual, 0), credit: cards.reduce((s, a) => s + (a.disponivel ?? 0), 0) };
}
export function filterTransactions(filters: Filters, group?: string) {
  return sample.transacoes.filter(t => (filters.conta === 'todas' || t.conta === filters.conta) && t.data >= filters.inicio && t.data <= filters.fim && (!group || t.grupo === group)).sort((a,b) => b.data.localeCompare(a.data));
}
export function totals(rows: Transaction[]) {
  const confirmed = rows.filter(t => !t.pendente);
  return { out: confirmed.filter(t => t.centavos > 0).reduce((s,t) => s+t.centavos,0), incoming: confirmed.filter(t => t.centavos < 0).reduce((s,t) => s-t.centavos,0), pending: rows.filter(t => t.pendente).length, confirmed: confirmed.length };
}
export function answer(question: string, filters: Filters): string {
  const q = question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if (/transfer|invest|tempo real|credencia|senha/.test(q)) return 'Esta demonstração é somente de consulta. Não realizo transferências, não ofereço aconselhamento de investimento e não acesso dados em tempo real.';
  if (/contas|carteira|saldos?|disponivel|divida/.test(q)) {
    const b=balances();
    return `Sua carteira em ${date(sample.referencia)} · USD\n\nDepósitos disponíveis: ${money(b.available)} (saldo atual: ${money(b.current)}).\nDívida de cartões: ${money(b.debt)}.\nCrédito disponível conhecido: ${money(b.credit)}, somente no Business Credit Card.\n\n${sample.contas.map(a => `${a.nome} · ${a.tipo}\n${a.tipo === 'Cartão' ? 'Dívida' : 'Saldo atual'}: ${money(a.atual)} · Disponível: ${a.disponivel === null ? 'não informado' : money(a.disponivel)}`).join('\n\n')}\n\nSaldos são posições da carteira, não a soma das movimentações.`;
  }
  if (!/transac|movimenta|recent|alimenta|kfc|grupo|resumo|gastei|gastos|saida|checking|saving|credit card/.test(q)) return 'Ainda não consigo responder a essa pergunta. Posso consultar contas, saldos, as cinco movimentações mais recentes, alimentação e resumo por grupo nesta amostra fictícia. Experimente uma das sugestões abaixo.';
  if (filters.inicio > filters.fim) return 'A data inicial é posterior à data final. Ajuste o intervalo dos filtros para consultar as movimentações.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(filters.inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(filters.fim)) return 'Preencha as duas datas para consultar as movimentações.';
  const named = sample.contas.find(a => q.includes(a.nome.toLowerCase()));
  const effective = named ? {...filters, conta: named.id} : filters;
  const food = /alimenta|kfc/.test(q);
  const rows = filterTransactions(effective, food ? 'Alimentação' : undefined);
  const t = totals(rows);
  const account = sample.contas.find(a => a.id === effective.conta)?.nome ?? 'Todas as contas';
  const context = `${date(effective.inicio)} a ${date(effective.fim)} (inclusive) · ${account}\n${rows.length} movimentação(ões): ${t.confirmed} confirmada(s) e ${t.pending} pendente(s).`;
  if (!rows.length) return `${context}\n\nNenhuma movimentação encontrada neste filtro. Isso não significa ausência de atividade fora da amostra. Tente outra conta ou período.`;
  if (/grupo|resumo/.test(q) && !food) {
    const groups = [...new Set(rows.map(r => r.grupo))];
    return `Resumo por grupo\n${context}\n\n${groups.map(g => { const s = totals(rows.filter(r=>r.grupo===g)); return `${g}: ${money(s.out)} em saídas · ${money(s.incoming)} em entradas`; }).join('\n')}\n\nTotal de saídas confirmadas: ${money(t.out)}.\nGrupos didáticos; pendentes não entram nos totais.`;
  }
  return `${food ? 'Alimentação' : 'Movimentações mais recentes'}\n${context}\n\n${rows.slice(0,5).map(r=>`${date(r.data)} · ${r.nome}\n${sample.contas.find(a=>a.id===r.conta)?.nome} · ${r.grupo} · ${r.pendente ? 'Pendente' : 'Confirmada'}\n${r.centavos >= 0 ? 'Saída' : 'Entrada'}: ${money(Math.abs(r.centavos))}`).join('\n\n')}\n\nSaídas confirmadas: ${money(t.out)} · Entradas confirmadas: ${money(t.incoming)}.\nConvenção Plaid: positivo é saída; negativo é entrada.`;
}
