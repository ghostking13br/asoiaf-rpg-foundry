# A Song of Ice and Fire RPG — Foundry VTT Community System

Sistema comunitário independente para campanhas de intriga política, casas nobres e aventuras medievais inspiradas no universo de *A Song of Ice and Fire*. Desenvolvido para Foundry VTT **V14** (alvo inicial: Build 371).

> **Aviso de propriedade intelectual:** este repositório contém código, fichas, textos de interface e elementos visuais originais. Não é afiliado, endossado ou publicado pela Green Ronin Publishing, George R. R. Martin ou detentores das marcas. Não inclui digitalizações, ilustrações, textos ou tabelas dos livros oficiais. Os nomes de cenário e referências são usados apenas para identificar a compatibilidade pretendida. Consulte os livros que você possui para as regras completas.

## Estado do projeto

**0.1.0 — protótipo/MVP.** A estrutura já oferece:

- Tipos de Actor: personagem, NPC e casa nobre.
- Tipos de Item: arma, armadura, equipamento, qualidade e ferimento.
- Data Models nativos do Foundry (sem `template.json`).
- Fichas em ApplicationV2/Handlebars.
- Atributos de personagem, especialidades, saúde, compostura, defesa, destino e experiência.
- Recursos de casa: defesa, influência, terras, lei, população, poder e riqueza.
- Inventário básico e edição de itens.
- Rolagem de pool d6: graduação da habilidade + dados de bônus, mantendo a quantidade de dados igual à graduação. Esta é uma implementação inicial simplificada; valide os detalhes com a edição do seu livro antes de usar como referência oficial.
- Interface em português brasileiro.

Ainda não é uma implementação completa de todas as regras. Combate detalhado, intriga, conflitos de casas, ferimentos críticos, benefícios, defeitos, criação guiada de personagem, compêndios e automações avançadas estão no roadmap.

## Requisitos

- Foundry Virtual Tabletop V14.
- Desenvolvido com alvo de compatibilidade V14.371.
- Não requer módulos externos.

## Instalação manual para desenvolvimento

1. Faça backup dos dados do Foundry.
2. Copie a pasta `asoiaf-rpg-foundry` para `Data/systems/`.
3. Confirme que `Data/systems/asoiaf-rpg-foundry/system.json` existe.
4. Reinicie o Foundry e crie um mundo selecionando **A Song of Ice and Fire RPG (Community System)**.

## Instalação pelo manifesto (GitHub)

Para habilitar instalação/atualização pelo Foundry:

1. Crie um repositório público no GitHub chamado `asoiaf-rpg-foundry`.
2. Envie todo o conteúdo deste repositório para a branch `main`.
3. No arquivo `system.json`, substitua todas as ocorrências de `SEU-USUARIO` pelo seu nome de usuário ou organização do GitHub.
4. Crie uma Release com uma tag no formato `v0.1.0`.
5. O workflow `.github/workflows/release.yml` cria e anexa `asoiaf-rpg-foundry.zip` à Release.
6. No Foundry: **Game Systems → Install System → Manifest URL**, cole:

   `https://raw.githubusercontent.com/SEU-USUARIO/asoiaf-rpg-foundry/main/system.json`

O endereço só funcionará depois que o repositório público existir e os placeholders forem substituídos.

## Desenvolvimento local

O caminho recomendado é desenvolver diretamente em `Data/systems/asoiaf-rpg-foundry` e usar Git para versionar. Após editar arquivos, recarregue o mundo ou reinicie o Foundry para aplicar alterações nos módulos.

## Estrutura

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
└── .github/workflows/release.yml
```

## Roadmap

- [ ] Teste funcional completo no Foundry V14.371.
- [ ] Fluxo de criação de personagem e casa.
- [ ] Regras completas de testes, especialidades e dificuldades.
- [ ] Combate, iniciativa, defesa, dano, armaduras e ferimentos.
- [ ] Intriga social e conflitos entre casas.
- [ ] Benefícios, defeitos, qualidades e pontos de destino.
- [ ] Migração e validação de dados entre versões.
- [ ] Compêndios de conteúdo original/licenciado.
- [ ] Testes automatizados e CI.

## Licença

O código original deste repositório é distribuído sob a licença MIT. Isso não concede direitos sobre marcas, cenários, personagens, textos, ilustrações ou regras editoriais pertencentes a terceiros. Consulte `LICENSE`.
