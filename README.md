# A Song of Ice and Fire RPG — Foundry VTT Community System

## Versão 0.7.0 — em desenvolvimento

- A ficha permite abrir para edição as Qualidades e os Defeitos diretamente pela lista do personagem.
- Miniaturas do inventário ampliadas para facilitar a identificação visual de armas, armaduras e equipamentos.
- A posição da rolagem e o foco do campo editado são preservados ao salvar alterações na ficha.
- O guia diferencia testes gerais de Persuasão/Enganação da ação simplificada de Influência.
- Injúrias e Feridas são explicitamente independentes do estado de Intriga.
- As fórmulas de Influência e Frustração permanecem provisórias e não foram alteradas; serão revisadas quando forem fornecidas as páginas da edição utilizada.

## Versão 0.6.0 — guia da ficha e intriga explicada

A versão 0.6.0 prioriza clareza e consulta durante o jogo, sem alterar intencionalmente os cálculos introduzidos nas versões anteriores.

- O guia da ficha explica recursos, defesas, características derivadas, testes, modificadores, penalidades e especialidades.
- A área de Intriga apresenta o fluxo da ação em etapas: teste contra Defesa em Intriga, geração de Influência, redução pela Disposição, redução por Frustração aceita e perda final de Compostura.
- Um exemplo numérico demonstra como Influência, Disposição, Vontade e Frustração interagem.
- Dicas contextuais explicam recursos e controles importantes ao passar o cursor.
- As fichas de itens explicam o papel dos campos de armas, armaduras, qualidades, defeitos, injúrias e feridas, destacando o que é automatizado e o que permanece manual.

**Importante:** esta versão melhora a documentação dentro da interface. Não transforma o sistema em uma automação integral das regras: técnicas e objetivos completos de intriga, economia de ações, movimento, alcance, efeitos específicos de qualidades, compra de avanços por XP e recuperação de injúrias/feridas continuam dependendo do Narrador e da edição usada pela mesa.

# A Song of Ice and Fire RPG — Foundry VTT Community System

## Versão 0.5.0 — Intriga, desenvolvimento e ficha

- Intriga: registrar início/fim da cena, Frustração acumulada e Disposição do defensor.
- Influência: Persuasão ou Enganação bem-sucedida gera Influência igual à graduação da habilidade multiplicada pelos graus de sucesso; a Disposição reduz esse total e o restante reduz Compostura.
- Frustração: cada ponto aceito reduz a Influência recebida em valor igual à Vontade do defensor e impõe −1 dado em testes de Persuasão e Enganação durante a intriga. Exceder Vontade causa derrota. Encerrar a intriga remove a Frustração.
- Desenvolvimento: XP total, gasto e disponível são exibidos separadamente. O sistema registra o saldo, mas ainda não compra automaticamente avanços de habilidades/especialidades.
- Combate: botão para remover dano temporário de Saúde após o combate; Injúrias e Feridas permanecem registradas. A iniciativa e ataques básicos continuam disponíveis.
- Ficha: explicações sobre modificador, penalidade e graduação, além de controles separados para intriga, combate e desenvolvimento.

**Limitações conhecidas da 0.5.0:** ainda não há gerenciamento automático de rodadas/turnos e ações, movimento por grade, validação de alcance/linha de visão, técnicas completas de intriga, disposição por circunstância, resolução de objetivos, compra de avanços por XP, recuperação de Injúrias/Feridas ou aplicação automática de qualidades de armas/armaduras. O Narrador continua responsável por esses pontos. A automação de Influência é uma base de intriga, não substitui todas as etapas da edição utilizada.

## Versão 0.4.0 — fundação de intrigas

- Defesa em Combate e Defesa em Intriga continuam calculadas pelas características e equipamentos; agora cada uma possui ajuste manual independente, positivo ou negativo, sem apagar o valor-base calculado.
- A ficha exibe o valor-base, o ajuste manual e o total final das duas defesas.
- Ações de intriga podem ser realizadas contra um token selecionado no canvas usando Persuasão, Enganação, Status ou Astúcia.
- O teste compara o resultado à Defesa em Intriga do alvo, calcula graus de sucesso e pode aplicar perda de Compostura automaticamente.
- O impacto de Compostura por grau é configurável pela mesa. É uma opção de automação ajustável, não uma fórmula oficial universal: consulte a edição usada pela campanha para definir o valor e as consequências.
- A versão ainda não automatiza trocas completas de intriga, disposição, influência, técnicas, objetivos, manobras e economia de ações.


Sistema comunitário independente para campanhas de intriga política, casas nobres e aventuras medievais inspiradas em *A Song of Ice and Fire*. Desenvolvido para Foundry VTT **V14** (compatibilidade alvo: Build 371), com interface principal em português brasileiro.

> **Propriedade intelectual:** projeto não oficial, sem afiliação ou endosso da Green Ronin Publishing, de George R. R. Martin ou de outros detentores de direitos. O repositório contém código e textos de interface originais. Não distribui digitalizações, ilustrações, tabelas, descrições extensas, personagens prontos ou texto dos livros. O usuário deve possuir e consultar sua própria edição para regras completas e opções de personagem.

## Versão 0.3.0 — fundação de combate

- Rolar iniciativa de Agilidade com bônus da especialidade Quickness/Rapidez e registrar o resultado no combatente correspondente do encontro ativo.
- Atacar o primeiro token marcado como alvo no canvas com uma arma equipada. Armas corpo a corpo usam Luta; armas de alcance usam Pontaria.
- Aplicar especialidade da arma, penalidades por requisito de treinamento não atendido, injúrias e penalidades de ferida grave.
- Calcular dano como dano-base da arma (graduação da habilidade indicada + modificador) multiplicado pelos graus de sucesso, reduzido pela Armadura do alvo. A propriedade textual Piercing N permite ignorar N pontos de Armadura.
- Aplicar o dano restante à Saúde do alvo e publicar uma carta detalhada no chat.

Esta é uma primeira automação de combate, não um rastreador completo de ações. O Narrador ainda controla manualmente a ordem dos turnos, ações maiores/menores, movimento, alcance/distância, desempate de iniciativa, mitigação por injúrias/feridas e efeitos especiais de qualidades. O fluxo usa o primeiro alvo selecionado no canvas. As fórmulas centrais foram conferidas com o Quick-Start público; opções e erratas da edição brasileira devem ser verificadas na mesa antes de tratar todas as exceções como automáticas.

## Versão 0.2.3 — correção dos seletores de imagem

Corrige os seletores de imagem das fichas ApplicationV2: clicar no retrato ou no botão abre o FilePicker nativo do Foundry V14, e o caminho escolhido é salvo diretamente no Actor. Personagens, NPCs e Casas passam a ter seletores independentes para retrato (`img`) e imagem do token (`prototypeToken.texture.src`). A imagem do token define a textura do Prototype Token; tokens já existentes no canvas podem precisar ser atualizados individualmente.

## Versão 0.2.2 — melhorias de ficha

- Retrato do personagem e imagem do token são configurados separadamente. O retrato usa a imagem do Actor; o token usa a textura do Prototype Token do Foundry.
- Personagens e NPCs podem ser vinculados a um Actor do tipo Casa por UUID, mantendo o vínculo mesmo se a Casa for renomeada.
- Saúde e Compostura atuais e máximas podem ser editadas separadamente. O máximo é preservado ao abrir a ficha; valores de referência calculados por Resistência e Vontade são exibidos como orientação.
- Novos personagens começam com Saúde máxima 6 e Compostura máxima 6, correspondentes aos atributos padrão 2.
- As cartas de rolagem mostram dados de teste, bônus, penalidades, dados mantidos, fórmula e resultado.
- A ficha inclui um guia contextual sobre recursos, habilidades, especialidades, defesas e inventário.
- A ficha apresenta uma explicação resumida do funcionamento dos testes e identifica a coluna de bônus legado da versão 0.1.x.

A seleção de imagens utiliza os controles padrão de edição do Foundry. A validação visual e de seleção de arquivos deve ser confirmada no Foundry V14.371. O token independente configura a imagem do Prototype Token; tokens já colocados no canvas podem exigir atualização manual conforme o comportamento de sincronização do Foundry.

## Versão 0.2.1 — correção de inicialização

Corrige a falha de inicialização no Foundry V14 causada pelo reaproveitamento de uma instância `DataField` já vinculada a outro campo. O campo de especialidades agora cria uma nova instância `SchemaField` para cada definição de schema. A versão mantém os dados existentes e não exige recriar mundos ou personagens.

## Versão 0.2.0 — base de personagem e regras essenciais

A versão 0.2.0 amplia o protótipo inicial sem substituir os tipos de documentos existentes. Ela adiciona:

- As 19 habilidades da linha SIFRP/Chronicle, incluindo Lidar com Animais, Enganação e Cura.
- Graduação de habilidade de 1 a 7.
- Cadastro de múltiplas especialidades por habilidade, cada uma com graduação própria e limite pela habilidade associada.
- Compatibilidade com os campos de bônus de especialidade usados em personagens criados na série 0.1.x.
- Motor de testes d6: dados de teste, dados de bônus, dados de penalidade, modificadores, dificuldade, sucesso/falha e graus de sucesso.
- Cálculos derivados: Saúde, Compostura, Defesa em Intriga, Defesa em Combate, Percepção/Vontade passivas, Armadura, penalidade de armadura, bônus defensivo, movimento e corrida.
- Controle de Pontos de Destino: gastar, queimar permanentemente e recuperar pontos gastos por objetivo de história.
- Itens separados para armas, armaduras, equipamento, qualidades, defeitos, injúrias e feridas graves.
- Ficha de Casa ampliada com fundador, antiguidade, aliados, rivais, brasão, assento, região, suserano e os sete recursos de domínio.
- Layout responsivo, localização de tipos de Actor/Item e edição direta de itens pela ficha.

## Referência mecânica e limites desta versão

O motor de testes foi implementado a partir dos princípios publicados no Quick-Start gratuito de *A Song of Ice and Fire Roleplaying*: a graduação define os dados de teste; especialidades fornecem dados de bônus; dados de bônus são descartados pelos menores resultados; dados de penalidade cancelam dados de teste; a dificuldade determina sucesso e a margem define graus de sucesso.

Os cálculos derivados seguem as fórmulas resumidas no Quick-Start para Saúde, Compostura, Defesa em Intriga, Defesa em Combate, Armadura e movimento. Injúrias e feridas graves aplicam penalidades distintas aos testes. O sistema mantém uma implementação original de código e interface e não reproduz o texto editorial do livro.

**Ainda não é uma automação integral de todas as regras do livro.** Em 0.2.0:
- Qualidades e defeitos são registros gerenciáveis; seus efeitos específicos ainda precisam ser aplicados manualmente pelo Narrador.
- A ficha de Casa armazena os sete recursos e dados de domínio, mas ainda não automatiza o processo completo de criação, eventos, investimentos ou conflitos de domínio.
- O sistema registra injúrias e feridas e aplica suas penalidades básicas, mas ainda não automatiza recuperação, morte por exceder limites, tratamento médico ou todas as exceções.
- Combate tático completo, ataques automáticos, iniciativa por Agilidade, ações, dano por arma e resolução de intrigas estruturada estão planejados para versões posteriores.
- As opções exatas podem variar entre a edição original, Pocket Edition, Game of Thrones Edition e a edição brasileira. Confira a edição que sua mesa utiliza antes de tratar qualquer automação como regra final.

## Compatibilidade e preservação de dados

- Foundry Virtual Tabletop V14; alvo de validação: Build 371.
- Mantém os tipos de Actor `character`, `npc`, `house` e os tipos de Item anteriores.
- Os campos antigos `specialties` são preservados como bônus legados; novas especialidades usam `specialtyDetails`.
- Os novos campos possuem valores iniciais no Data Model. Ainda assim, faça backup do mundo antes de atualizar.
- Não apague a pasta do mundo nem os dados dos Actors durante uma atualização.

## Instalação pelo manifesto

No Foundry: **Game Systems → Install System → Manifest URL**:

`https://raw.githubusercontent.com/ghostking13br/asoiaf-rpg-foundry/main/system.json`

Para versões publicadas, o manifesto aponta para o ZIP anexado à Release mais recente.

## Desenvolvimento

A estrutura usa Data Models do Foundry, documentos Actor/Item próprios e fichas ApplicationV2/Handlebars.

```text
asoiaf-rpg-foundry/
├── system.json
├── module/
│   ├── asoiaf.mjs
│   ├── documents.mjs
│   ├── sheets.mjs
│   └── data/models.mjs
├── templates/
│   ├── actor-sheet.hbs
│   └── item-sheet.hbs
├── styles/system.css
├── lang/
│   ├── pt-BR.json
│   └── en.json
└── .github/workflows/
```

## Referências públicas

- Green Ronin — página oficial do jogo e do Quick-Start gratuito: https://greenronin.com/sifrp/
- Foundry VTT V14 API: https://foundryvtt.com/api/v14/
- Foundry — System Data Models: https://foundryvtt.com/article/system-data-models/

## Licença

O código original deste repositório é distribuído sob MIT. A licença não concede direitos sobre marcas, cenário, personagens, texto, ilustrações ou outros materiais de terceiros. Consulte `LICENSE`.
