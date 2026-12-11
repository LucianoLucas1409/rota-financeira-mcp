import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { ArrowUpRight, ArrowRight, ArrowDownLeft, Wallet, CreditCard, Landmark, MessageSquare, Plus, History, X, Send, SlidersHorizontal, ChevronDown, ShieldCheck, Sparkles, Plane, CircleHelp, Check, Utensils, ShoppingBag, Car, Building2 } from 'lucide-react';
import { sample, balances, money, date, answer, filterTransactions, totals, defaultFilters, type Filters } from '../lib/finance';

export const Route = createFileRoute('/')({
  validateSearch: z.object({ conta: z.string().optional(), inicio: z.string().optional(), fim: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Rota Financeira · Sua viagem começa com clareza' }, { name: 'description', content: 'Consulte sua carteira de viagem em português. Demonstração local com dados fictícios do guia DIO.' }, { property: 'og:title', content: 'Rota Financeira' }, { property: 'og:description', content: 'Sua viagem começa com clareza financeira. Demonstração com dados fictícios.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: Index,
});
type Message = { role: 'user' | 'assistant'; text: string };
type Conversation = { id: string; title: string; messages: Message[] };
const suggestions = ['Quais são meus saldos?', 'Últimas 5 transações', 'Quanto gastei em alimentação?', 'Resumo por grupo'];
const storageKey = 'rota-financeira-conversas-v1';
function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filters: Filters = { conta: search.conta ?? 'todas', inicio: search.inicio ?? sample.inicio, fim: search.fim ?? sample.referencia };
  const [draft, setDraft] = useState<Filters>(filters);
  const [conversations,setConversations] = useState<Conversation[]>([]);
  const [active,setActive] = useState<string | null>(null);
  const [ready,setReady] = useState(false);
  const [storageError,setStorageError] = useState(false);
  const [input,setInput] = useState('');
  const [loading,setLoading] = useState(false);
  const [history,setHistory] = useState(false);
  const [filterError,setFilterError] = useState('');
  const [tab,setTab] = useState('movimentacoes');
  const [about,setAbout] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = conversations.find(c => c.id === active);
  const messages = current?.messages ?? [];
  const b = balances();
  const rows = filterTransactions(filters);
  const total = totals(rows);
  useEffect(()=> {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(saved)) {
        const valid = saved.filter((c): c is Conversation => typeof c?.id === 'string' && typeof c?.title === 'string' && Array.isArray(c?.messages) && c.messages.every((m: Message) => (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string'));
        setConversations(valid); setActive(valid[0]?.id ?? null);
      }
    } catch { setStorageError(true); }
    setReady(true);
    return ()=> { if(timer.current) clearTimeout(timer.current); };
  },[]);
  useEffect(()=> { if(ready) { try { localStorage.setItem(storageKey,JSON.stringify(conversations)); } catch { setStorageError(true); } } },[conversations,ready]);
  useEffect(()=> { bottom.current?.scrollIntoView({block:'nearest'}); },[messages.length,loading]);
  useEffect(()=>setDraft(filters),[search.conta, search.inicio, search.fim]);
  function send(text: string) {
    if(!text.trim() || loading || !ready) return;
    const id = active ?? crypto.randomUUID();
    const user: Message = { role:'user',text:text.trim() };
    setConversations(prev => prev.some(c=>c.id===id) ? prev.map(c=>c.id===id ? {...c,messages:[...c.messages,user]} : c) : [{id,title:text.trim().slice(0,60),messages:[user]},...prev]);
    setActive(id); setInput(''); setLoading(true);
    const response = answer(text, filters);
    timer.current = setTimeout(()=> {
      setConversations(prev=>prev.map(c=>c.id===id ? {...c,messages:[...c.messages,{role:'assistant',text:response}]} : c));
      setLoading(false);
    },450);
  }
  function apply() {
    if(!draft.inicio || !draft.fim) {setFilterError('Preencha as duas datas.'); return;}
    if(draft.inicio > draft.fim) {setFilterError('A data inicial é posterior à data final.'); return;}
    setFilterError(''); void navigate({search:{...draft}});
  }
  return <div className="app-shell">
    <header className="site-header"><div className="header-inner"><a className="brand" href="/" aria-label="Rota Financeira, início"><span className="monogram">R<span>↗</span></span><span>Rota<span className="brand-light">Financeira</span><small>CLAREZA PARA IR MAIS LONGE</small></span></a><nav aria-label="Navegação principal"><span className="nav-active"><Wallet size={16}/> Minha carteira</span><button onClick={()=>setHistory(true)}><History size={16}/> Histórico</button></nav><span className="demo-badge"><span/> Demonstração · Dados fictícios</span></div></header>
    <main className="main-container"><div className="page-intro"><div><div className="eyebrow"><span/> SEU PRÓXIMO DESTINO, COM MAIS TRANQUILIDADE</div><h1>Sua viagem começa<br className="mobile-break"/> com clareza.</h1><p>Conheça sua carteira. Organize seus planos. Aproveite o caminho.</p></div><div className="reference"><span>POSIÇÃO DE REFERÊNCIA</span><strong>25 de setembro, 2026 <span>· USD</span></strong></div></div>
    <div className="workspace"><aside className="wallet-column"><section className="available-card"><div className="card-caption"><span><Wallet size={18}/> Sua carteira de viagem</span><ArrowUpRight size={22}/></div><p>Disponível em depósitos</p><h2>{money(b.available)}</h2><div className="available-footer"><span><span className="status-dot"/> Checking + Saving</span><span>USD</span></div></section>
      <div className="small-balances"><section><span className="mini-icon"><CreditCard size={18}/></span><p>Dívida de cartões</p><strong>{money(b.debt)}</strong><small>Saldo devedor, não disponível</small></section><section><span className="mini-icon"><ArrowUpRight size={18}/></span><p>Crédito disponível</p><strong>{money(b.credit)}</strong><small>Conhecido no empresarial</small></section></div>
      <section className="panel account-panel"><div className="section-title"><h2>Suas contas</h2><span className="count-badge">4</span></div>{sample.contas.map(a=><div className="account-row" key={a.id}><span className={`account-icon ${a.tipo==='Cartão'?'violet':''}`}>{a.id==='business'?<Building2 size={18}/>:a.tipo==='Cartão'?<CreditCard size={18}/>:<Landmark size={18}/>}</span><div><strong>{a.nome}</strong><small>{a.tipo} · {a.tipo==='Cartão'?'Dívida':'Saldo atual'} {money(a.atual)}</small></div><div className="account-amount"><strong>{a.disponivel===null?'Não informado':money(a.disponivel)}</strong><small>{a.tipo==='Cartão'?'Crédito disponível':'Disponível'}</small></div></div>)}<div className="account-note"><CircleHelp size={14}/> Saldos e movimentações são posições diferentes.</div></section>
      <section className="panel filters-panel"><div className="section-title"><h2><SlidersHorizontal size={17}/> Filtrar movimentações</h2></div><label>Conta<div className="select-wrap"><select aria-label="Conta" value={draft.conta} onChange={e=>setDraft({...draft,conta:e.target.value})}><option value="todas">Todas as contas</option>{sample.contas.map(a=><option key={a.id} value={a.id}>{a.nome}</option>)}</select><ChevronDown size={15}/></div></label><div className="date-fields"><label>De<input type="date" aria-label="Data inicial" value={draft.inicio} onChange={e=>setDraft({...draft,inicio:e.target.value})}/></label><label>Até<input type="date" aria-label="Data final" value={draft.fim} onChange={e=>setDraft({...draft,fim:e.target.value})}/></label></div><p className="filter-hint">As duas datas estão incluídas no período.</p>{filterError&&<p className="error-text" role="alert">{filterError}</p>}<div className="filter-buttons"><button className="button-primary" onClick={apply}>Aplicar filtros <ArrowRight size={16}/></button><button className="button-plain" onClick={()=>{setDraft(defaultFilters);setFilterError('');void navigate({search:{}});}}>Limpar</button></div></section>
    </aside>
    <section className="panel chat-panel" aria-label="Conversa com o assistente"><div className="chat-header"><div className="assistant-icon"><Sparkles size={20}/></div><div><h2>Seu assistente financeiro</h2><p><span className="status-dot"/> Pronto para ajudar com seus planos</p></div><button className="new-chat" onClick={()=>{setActive(null);setInput('');}} disabled={loading || !ready}><Plus size={16}/> Nova conversa</button></div><div className={`chat-body ${messages.length?'has-messages':''}`} role="log" aria-live="polite">{!messages.length ? <div className="welcome"><div className="welcome-art"><span className="art-circle"/><Plane size={38} strokeWidth={1.4}/><span className="art-star">✦</span><span className="art-small">+</span></div><div className="welcome-tag">UM BOM PLANO COMEÇA POR AQUI</div><h2>Vamos olhar sua carteira?</h2><p>Sou o Rota, seu assistente de viagem.<br/>Posso ajudar você a entender seus saldos e<br className="desktop-break"/> movimentações antes do próximo destino.</p><div className="suggestions">{suggestions.map((s,i)=><button key={s} disabled={!ready || loading} onClick={()=>send(s)}>{i===0?<Wallet size={17}/>:i===1?<History size={17}/>:i===2?<Utensils size={17}/>:<SlidersHorizontal size={17}/>}<span>{s}</span><ArrowUpRight size={15}/></button>)}</div><div className="welcome-note"><ShieldCheck size={14}/> Apenas consultas. Seus planos continuam com você.</div></div> : <><div className="chat-date">DEMONSTRAÇÃO · 25/09/2026</div>{messages.map((m,i)=><div className={`message ${m.role}`} key={i}>{m.role==='assistant'&&<span className="message-avatar">R</span>}<div><small>{m.role==='assistant'?'ROTA · ASSISTENTE':'VOCÊ'}</small><p>{m.text}</p></div></div>)}{loading&&<div className="loading" role="status"><span className="message-avatar">R</span> Consultando a amostra<span className="loading-dots">•••</span></div>}<div ref={bottom}/></>}</div>{messages.length>0&&<div className="followup-suggestions">{suggestions.map(s=><button key={s} disabled={loading} onClick={()=>send(s)}>{s}<ArrowUpRight size={12}/></button>)}</div>}<div className="composer-area"><form onSubmit={e=>{e.preventDefault();send(input);}}><textarea aria-label="Sua pergunta" placeholder="Pergunte sobre seus saldos ou movimentações..." rows={2} value={input} disabled={!ready} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input);}}}/><button aria-label="Enviar mensagem" disabled={!input.trim()||loading||!ready}><ArrowRight size={21}/></button></form><div className="composer-footer"><span><ShieldCheck size={12}/> Dados fictícios · Respostas por regras, sem IA</span><span>Enter envia <span>·</span> Shift + Enter quebra linha</span></div>{storageError&&<p className="error-text">O navegador não permitiu salvar o histórico. A conversa continua nesta sessão.</p>}</div></section></div>
    <section className="panel transactions-panel"><div className="transactions-header"><div><h2>Um olhar sobre suas movimentações</h2><p>A amostra da sua carteira, sem surpresas.</p></div><div className="tabs"><button className={tab==='movimentacoes'?'selected':''} onClick={()=>setTab('movimentacoes')}>Mais recentes</button><button className={tab==='grupos'?'selected':''} onClick={()=>setTab('grupos')}>Por grupo</button></div></div><div className="period-line"><span>{date(filters.inicio)} a {date(filters.fim)} · {sample.contas.find(a=>a.id===filters.conta)?.nome??'Todas as contas'}</span><span>{rows.length} movimentações · {total.pending} pendentes</span></div>{!rows.length?<p className="empty-results">Nenhuma movimentação encontrada neste filtro.</p>:tab==='movimentacoes'?<div className="table-scroll"><table><thead><tr><th>DESCRIÇÃO / CONTA</th><th>DATA</th><th>GRUPO</th><th>STATUS</th><th className="amount-cell">SAÍDA (USD)</th></tr></thead><tbody>{rows.map((t,i)=><tr key={i}><td><div className="transaction-name"><span className={`transaction-icon tone-${i}`}>{t.grupo==='Alimentação'?<Utensils size={17}/>:t.grupo==='Transporte'?<Car size={17}/>:t.grupo==='Compras'?<ShoppingBag size={17}/>:t.grupo==='Pagamento'?<ArrowDownLeft size={17}/>:<Building2 size={17}/>}</span><div><strong>{t.nome}</strong><small>{sample.contas.find(a=>a.id===t.conta)?.nome}</small></div></div></td><td>{date(t.data)}</td><td><span className="group-chip">{t.grupo}</span></td><td><span className="confirmed"><Check size={12}/> Confirmada</span></td><td className="amount-cell">{money(t.centavos)}</td></tr>)}</tbody></table></div>:<div className="group-summary">{[...new Set(rows.map(t=>t.grupo))].map(g=><div key={g}><span>{g}</span><strong>{money(totals(rows.filter(t=>t.grupo===g)).out)}</strong></div>)}</div>}<div className="table-footer"><span>Positivo é saída · Negativo é entrada · Grupos didáticos</span><strong>Total de saídas confirmadas <span>{money(total.out)}</span></strong></div></section>
    <footer className="site-footer"><span><span className="footer-r">R</span> Rota Financeira <span className="footer-divider">/</span> Mais clareza. Mais caminho.</span><span>Projeto educacional DIO <span>·</span><button onClick={()=>setAbout(true)}>Sobre esta demonstração <ArrowUpRight size={12}/></button></span></footer>
    </main>{history&&<div className="overlay" onClick={()=>setHistory(false)}><section className="history-drawer" aria-label="Histórico de conversas" onClick={e=>e.stopPropagation()}><div className="section-title"><h2>Histórico de conversas</h2><button aria-label="Fechar histórico" onClick={()=>setHistory(false)}><X size={20}/></button></div><p>Salvo somente neste navegador.</p>{!conversations.length?<p>Nenhuma conversa ainda. Envie sua primeira pergunta.</p>:conversations.map(c=><button className="history-item" key={c.id} disabled={loading} onClick={()=>{setActive(c.id);setHistory(false);}}><MessageSquare size={18}/><div><strong>{c.title}</strong><small>{c.messages.length} mensagens</small></div><ArrowUpRight size={15}/></button>)}</section></div>}{about&&<div className="overlay" onClick={()=>setAbout(false)}><section className="about-dialog" role="dialog" aria-modal="true" aria-label="Sobre esta demonstração" onClick={e=>e.stopPropagation()}><div className="section-title"><h2>Uma demonstração, não um banco.</h2><button aria-label="Fechar informações" onClick={()=>setAbout(false)}><X size={20}/></button></div><p>Dados fictícios transcritos do guia DIO, páginas 20–21 e 26, conforme a especificação fornecida. Referência: 25/09/2026. Moeda: USD.</p><p>As respostas são locais, por regras e cálculos em centavos. Não há consulta nova à Plaid, conexão bancária, transferências ou aconselhamento de investimento.</p><p>O histórico fica somente neste navegador. Os grupos das movimentações são didáticos.</p></section></div>}
  </div>;
}
