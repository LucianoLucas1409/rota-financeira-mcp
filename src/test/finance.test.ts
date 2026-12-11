import { describe,it,expect } from 'vitest';
import { sample, balances, filterTransactions, totals, answer, defaultFilters } from '../lib/finance';
import source from '../../mcp_demo/amostra.json';
describe('Demonstração financeira',()=>{
 it('consome a mesma base exportada',()=>expect(sample).toEqual(source));
 it('separa depósitos, dívida e crédito conhecido',()=>expect(balances()).toEqual({available:30000,current:32000,debt:543000,credit:498000}));
 it('preserva o disponível ausente',()=>expect(sample.contas.find(a=>a.id==='card')?.disponivel).toBeNull());
 it('soma as cinco saídas confirmadas',()=>expect(totals(sample.transacoes)).toEqual({out:358483,incoming:0,pending:0,confirmed:5}));
 it('soma somente KFC em alimentação',()=>expect(totals(filterTransactions(defaultFilters,'Alimentação')).out).toBe(50000));
 it('Checking possui uma saída de 633 centavos',()=>expect(totals(filterTransactions({...defaultFilters,conta:'checking'})).out).toBe(633));
 it('Saving não possui movimentações na amostra',()=>expect(filterTransactions({...defaultFilters,conta:'saving'})).toHaveLength(0));
 it('inclui ambas as datas no filtro de um dia',()=>expect(filterTransactions({...defaultFilters,inicio:'2026-09-20',fim:'2026-09-20'})).toHaveLength(3));
 it('conta pendentes separadamente e exclui dos totais',()=>expect(totals([{data:'2026-09-20',conta:'card',nome:'Teste',centavos:200,grupo:'Teste',pendente:true}])).toEqual({out:0,incoming:0,pending:1,confirmed:0}));
 it('negativo representa entrada',()=>expect(totals([{data:'2026-09-20',conta:'card',nome:'Teste',centavos:-200,grupo:'Teste',pendente:false}]).incoming).toBe(200));
 it('avisa datas invertidas',()=>expect(answer('Últimas transações',{...defaultFilters,inicio:'2026-09-25',fim:'2026-09-20'})).toContain('posterior'));
 it('avisa filtro vazio',()=>expect(answer('Últimas transações',{...defaultFilters,conta:'saving'})).toContain('Nenhuma movimentação'));
 it('não inventa respostas sem suporte',()=>expect(answer('Qual o clima em Paris?',defaultFilters)).toContain('Ainda não consigo'));
});
