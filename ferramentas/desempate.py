"""Desempate dos regulamentos da FPF de 2026/27 (n.º 7 do artigo da classificação), por esta ordem:
pontos e diferença de golos nos jogos entre as equipas empatadas; depois, na fase: diferença de golos, vitórias, golos marcados e golos sofridos.
Igual em Liga 3, Campeonato de Portugal, Sub-19/17/15 (I e II Divisão), feminino II/III/IV e feminino Sub-19 II. As fases seguintes do regulamento (toda a prova, cartões, idades) não são calculadas."""
def ordenar(T,jogos):
    """T: {sigla: linha com pts, v, gm, gs}; jogos: [(casa, fora, [golos casa, golos fora] ou None)]. Devolve as linhas ordenadas."""
    J=[(a,b,g) for a,b,g in jogos if g and a in T and b in T]
    def chave(t):
        x=T[t];E={u for u in T if T[u]['pts']==x['pts']};o=[g if a==t else g[::-1] for a,b,g in J if t in(a,b) and a in E and b in E]
        return (-x['pts'],-sum(3*(m>s)+(m==s) for m,s in o),-sum(m-s for m,s in o),x['gs']-x['gm'],-x['v'],-x['gm'],x['gs'])
    return [T[t] for t in sorted(T,key=chave)]
