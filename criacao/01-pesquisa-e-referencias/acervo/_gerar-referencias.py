import re,os,glob,sys
base=r"D:\Thaís\Worldbuilding - Korú\criacao"
ac=os.path.join(base,"01-pesquisa-e-referencias","acervo")
files=["animacao-autoral-ghibli-laika","disney-pixar-imagineering","dreamworks-riot-arcane","jogos-gdc","cinema-literatura-teoria","ancestralidade-acervos-arte","marvel-dc"]
cobre={"animacao-autoral-ghibli-laika":"Animação autoral: Ghibli, LAIKA, Cartoon Saloon e afins (artbooks, documentários, processos)",
"disney-pixar-imagineering":"Disney Animation, Pixar e Walt Disney Imagineering (cursos, artbooks, color scripts, método)",
"dreamworks-riot-arcane":"DreamWorks, Riot Games (Runeterra) e Fortiche (Arcane): artbooks, palestras, making-of",
"jogos-gdc":"Jogos: artbooks, palestras da GDC, ensaios, entrevistas e jogo indígena",
"cinema-literatura-teoria":"Cinema, literatura e teoria de worldbuilding: concept art, ensaios de método, cursos, ferramentas de bíblia",
"ancestralidade-acervos-arte":"Ancestralidade africana e indígena, acervos museológicos, arte contemporânea e protocolos éticos",
"marvel-dc":"Marvel e DC: bíblias de produção, cânone e continuidade, cosmologia, desenvolvimento visual"}
dirs={d[:2]:d for d in os.listdir(base) if re.match(r"\d\d-",d)}
txt=open(os.path.join(ac,"jogos-gdc.md"),encoding="utf8").read()
m=re.search(r"Pastas Korú: (.*)",txt)
names={}
for p in m.group(1).split(" · "):
    n,rest=p.split(" ",1); names[n]=rest[0].upper()+rest[1:]
entries={f:[] for f in files}; extra={}
for f in files:
    lines=open(os.path.join(ac,f+".md"),encoding="utf8").read().split("\n")
    sec=None
    for i,l in enumerate(lines):
        if l.startswith("## "): sec=l[3:].strip()
        if l.startswith("|") and not l.startswith("| Título") and not re.match(r"^\|[-| ]+\|$",l):
            c=[x.strip() for x in l.strip().strip("|").split(" | ")]
            if len(c)!=8: print("BAD",f,len(c),l[:80]); continue
            entries[f].append(c)
    txt="\n".join(lines)
    def sect(h):
        mm=re.search(r"^## "+h+r"\s*\n(.*?)(?=^## |\Z)",txt,re.S|re.M); return mm.group(1).strip() if mm else ""
    extra[f]=(sect("Por onde começar"),sect("Lacunas"))
def free(c): return "gratuito" in c[4].lower()
def nv(c): return "[NV]" in " ".join(c)
rows=[]
tot=fr=nvv=0
tab=[]
for f in files:
    e=entries[f]; a=len(e); b=sum(map(free,e)); n=sum(map(nv,e))
    tot+=a;fr+=b;nvv+=n
    tab.append(f"| [{f}.md]({f}.md) | {cobre[f]} | {a} | {b} | {n} |")
    for c in e: rows.append((f,c))
start=[];lac=[]
for f in files:
    s,l=extra[f]
    items=[re.sub(r"^\s*(\d+\.|-)\s*","",x) for x in s.split("\n") if x.strip()][:3]
    start.append(f"**{f}**\n"+"\n".join(f"{i+1}. {x}" for i,x in enumerate(items)))
    ls=[re.sub(r"^\s*(\d+\.|-)\s*","",x) for x in l.split("\n") if x.strip()]
    lac.append(f"- **{f}**: {ls[0] if ls else '[sem lacunas listadas]'}")
readme=f"""# Acervo das grandes produções

Este acervo é um catálogo de links oficiais: não guarda cópias de obras, imagens ou textos, só aponta para onde acessar. A marcação [NV] indica o que não foi verificado (URL, ISBN, ano ou existência não confirmados), e deve ser conferido antes de uso.

| Arquivo | O que cobre | Entradas | Gratuitas | [NV] |
|---|---|---|---|---|
{chr(10).join(tab)}
| **Total** |  | **{tot}** | **{fr}** | **{nvv}** |

## Por onde começar

{chr(10).join(chr(10)+s if i else s for i,s in enumerate(start))}

## Lacunas

{chr(10).join(lac)}
"""
open(os.path.join(ac,"README.md"),"w",encoding="utf8").write(readme)
# por pasta
per={}
for f,c in rows:
    for n in set(re.findall(r"\b(\d\d)\b",c[7])):
        if n in names: per.setdefault(n,[]).append((f,c))
S="<!-- gerado:inicio -->";E="<!-- gerado:fim -->"
for n,items in sorted(per.items()):
    items.sort(key=lambda x:(not free(x[1])))
    d=dirs[n]
    body=[f"# Referências do acervo — {n} {names[n]}","",S,"","| Título | Produção / autor | Onde acessar | Acesso | O que ensina para Korú | Grupo |","|---|---|---|---|---|---|"]
    for f,c in items:
        body.append(f"| {c[0]} | {c[1]} | {c[3]} | {c[4]} | {c[6]} | [{f}](../01-pesquisa-e-referencias/acervo/{f}.md) |")
    body+=["","Gerado a partir de `01-pesquisa-e-referencias/acervo/`. Para atualizar, edite o acervo e gere de novo.","",E,""]
    gen="\n".join(body[3:-1])  # from S to E
    p=os.path.join(base,d,"referencias.md")
    if os.path.exists(p):
        old=open(p,encoding="utf8").read()
        if S in old and E in old:
            new=re.sub(re.escape(S)+".*?"+re.escape(E),lambda m:gen,old,flags=re.S)
        else: new=old.rstrip()+"\n\n"+gen+"\n"
    else: new="\n".join(body)
    open(p,"w",encoding="utf8").write(new)
print(tot,fr,nvv)
print({n:len(v) for n,v in sorted(per.items())})
print("sem:",[n for n in names if n not in per])
