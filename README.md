# Home Services — landing pages por JSON

Base simples para empresas americanas de Home Services. Um código compartilhado, um arquivo JSON por empresa, uma URL por empresa. Sem banco de dados, login, painel ou mensalidade de software obrigatória.

A página inicial demonstra **Evergreen Cleaning**, uma empresa fictícia de limpeza residencial em Austin, Texas. O conteúdo está em inglês; este guia está em português. Fotos são geradas e identificadas como ilustrativas. Não há avaliações, contatos, licenças ou preços inventados.

## 1. Começar

Requisitos: Bun instalado.

```bash
bun install
bun run dev
```

Abra o endereço informado pelo servidor. No Lovable, use a prévia normal.

- `/` mostra `evergreen-cleaning-austin` (ou a primeira empresa se esse slug não existir).
- `/demo/evergreen-cleaning-austin` mostra a mesma empresa.
- `/demo/<slug>` encontra qualquer empresa adicionada à pasta de JSONs.
- Slug inexistente mostra página 404.

## 2. Onde alterar cada coisa

| O que alterar | Onde |
| --- | --- |
| Nome, descrição e assinatura | `business` |
| Cidade, estado e áreas atendidas | `location` |
| Telefone real, e-mail e URL de orçamento | `contact` |
| Tema e tipografia | `branding` |
| Título, textos, botões e foto inicial | `content.hero` |
| Cards de serviços | `content.services` |
| Sobre, diferenciais, processo, avaliações, FAQ, CTA final | Outros blocos de `content` |
| Ordem e visibilidade | `sections.order` / `sections.hidden` |
| Título de busca, descrição e canonical | `seo` |
| Demonstração ou produção | `mode` |
| Aviso e validade da prévia | `demo` |

Todos os arquivos de empresas ficam em **`src/data/businesses/`**. Copie o exemplo como referência do formato. O schema validado está em `src/lib/business-schema.ts`.

Textos de transição e estrutura comuns a todas as páginas ficam em `src/components/business-site.tsx`. Alterar essa estrutura muda todas as empresas. Aparência global e os quatro temas ficam em `src/styles.css`. Não é necessário editar esses arquivos para criar uma empresa.

## 3. Criar uma nova empresa

1. Duplique `src/data/businesses/evergreen-cleaning-austin.json`.
2. Dê ao arquivo um nome próprio, por exemplo `oak-home-cleaning.json`.
3. Altere `id`, `slug`, `business`, localização, conteúdo e SEO. **Slug deve ser único**, com letras minúsculas, números e hífens.
4. Use apenas serviços, áreas e informações confirmados pelo cliente. O exemplo é conteúdo conceitual, não uma fonte de fatos.
5. Valide e publique novamente:

```bash
bun run businesses validate
bun run build
```

O novo site aparece em `/demo/oak-home-cleaning`. Não registre rotas manualmente, não duplique componentes e não crie outro projeto. A inclusão dos JSONs acontece na compilação: editar arquivos exige uma nova publicação para mudar o site público.

## 4. Alterar dezenas ou centenas de sites em massa

### Opção A — uma mudança na estrutura

Altere o componente compartilhado ou o CSS uma vez. Todas as empresas recebem a mudança após a publicação. Dados específicos continuam nos JSONs.

### Opção B — aplicar os mesmos valores aos JSONs

Crie `patch.json` na raiz, por exemplo:

```json
{
  "branding": { "theme": "outdoor-natural" },
  "content": { "hero": { "primaryCTA": "Request a Quote" } }
}
```

Confira antes de gravar:

```bash
bun run businesses patch patch.json --dry-run
```

Aplique e valide:

```bash
bun run businesses patch patch.json
bun run businesses validate
bun run test --maxWorkers=2
bun run build
```

**Objetos são mesclados recursivamente. Arrays são substituídos por inteiro**, não acrescentados. Campos ausentes no patch permanecem como estavam. `null` substitui o valor existente quando permitido pelo schema. O comando valida todo o lote antes de começar a gravar. Não altere `slug` ou `id` com o mesmo valor para todas as empresas. Faça um commit ou cópia de segurança antes de operações em massa; uma interrupção durante a gravação pode exigir restauração dos arquivos.

Para alterações diferentes em cada cliente, prepare os JSONs individualmente numa pasta e use a importação abaixo. O utilitário não pesquisa empresas nem gera informações comerciais automaticamente.

### Opção C — importar vários JSONs

Prepare uma pasta `incoming/`, com um JSON por empresa, e execute:

```bash
bun run businesses import incoming --dry-run
bun run businesses import incoming
```

A importação recusa nomes de arquivo já existentes, slugs duplicados e configurações inválidas. Não sobrescreve clientes existentes.

### Manifesto de URLs

```bash
PREVIEW_BASE_URL=https://seu-dominio.com bun run businesses validate
```

Gera `reports/businesses-manifest.json`, com nome, slug, URL, modo, validade e status (`valid` ou `expired`). Sem a variável, usa `http://localhost:8080`. O manifesto é um arquivo operacional; não é uma lista pública de clientes. Não coloque dados pessoais nele. Validação também roda automaticamente antes de `bun run build`.

## 5. Temas, ordem e fotos

Temas disponíveis:

- `fresh-clean`: verde profundo, superfícies claras e suaves; exemplo de limpeza.
- `outdoor-natural`: verde natural e creme; paisagismo.
- `bold-industrial`: navy e tons industriais; serviços técnicos.
- `premium-refined`: carvão e neutros; serviços premium.

`fontPreset`: `editorial` ou `modern`. Cor primária opcional em formato CSS **oklch**, por exemplo `"primaryColor": "oklch(0.4 0.09 130)"`. Remova esse campo para usar a cor do tema. Mantenha contraste adequado ao trocar cores.

```json
"sections": {
  "order": ["benefits", "services", "about", "process", "serviceAreas", "faq", "finalCTA"],
  "hidden": ["about"]
}
```

Não repita nomes em `order`. Seções sem conteúdo são omitidas, incluindo avaliações vazias. Para exibir avaliações, acrescente `reviews` na ordem e forneça avaliações reais com nome autorizado, texto, nota e `sourceUrl`.

Imagens têm `src`, `alt` e `illustrative`. Use URLs próprias autorizadas ou os endereços de assets do projeto. Imagens reais: `illustrative: false`. Imagens conceituais: `true`. Preencha descrições alternativas claras. Evite arquivos enormes. A foto principal carrega prioritariamente; as demais carregam conforme a navegação.

O layout base é dividido em texto e foto e suporta os 20 módulos abaixo, incluindo antes/depois, portfólio e preços. Não há editor de composição ou mapa interativo. Outros nichos reutilizam a estrutura com seus próprios textos e serviços, sem presets que atribuam serviços não verificados.

### Os 20 módulos do template universal

| Seção | Chave JSON | Dados / ativação automática | Prioridade |
| --- | --- | --- | --- |
| Top Bar | `topBar` | `location`, `contact.phone`, `location.businessHours`; omite contatos/horários ausentes | Alta |
| Header | `header` | Marca, navegação apenas para seções visíveis e orçamento | Obrigatória |
| Hero | `hero` | `content.hero` | Obrigatória |
| Trust Bar | `trustBar` | `content.trustBar`; cada indicador precisa de fonte HTTPS | Alta |
| Services | `services` | `content.services`; oculta sem serviços | Obrigatória |
| About Us | `about` | `content.about`; oculta quando `null` | Alta |
| Why Choose Us | `benefits` | `content.benefits`; oculta quando vazio | Alta |
| How It Works | `process` | `content.process`; oculta quando vazio | Alta |
| Before & After | `beforeAfter` | Pares reais em `content.beforeAfter`; duas fotos não ilustrativas | Opcional |
| Our Work | `ourWork` | `content.ourWork`; apenas fotos de trabalhos reais | Opcional |
| Customer Reviews | `reviews` | `content.reviews`; só avaliações autênticas com fonte | Alta |
| Meet Our Team | `team` | `content.team`; membros reais com foto não ilustrativa | Opcional |
| Service Areas | `serviceAreas` | `location.serviceAreas`; oculta quando vazio | Obrigatória |
| Pricing & Packages | `pricing` | `content.pricing`; preço numérico real, moeda e condições | Opcional |
| Special Offers | `offers` | `content.offers`; somente ofertas vigentes na data de carregamento | Opcional |
| FAQ | `faq` | `content.faq`; oculta quando vazio | Alta |
| Quote Form | `quoteForm` | `content.quoteForm`; prévia desativada na demo, destino externo/contatos na produção | Obrigatória |
| Final CTA | `finalCTA` | `content.finalCTA` | Obrigatória |
| Footer | `footer` | Empresa, contatos, horários e `footer.legalLinks` reais | Obrigatória |
| Mobile Sticky CTA | `mobileCTA` | Orçamento; ligação apenas se houver telefone real | Alta |

As prioridades são recomendações de composição, não uma obrigação de mostrar dados ausentes. Todos os módulos podem ser desativados individualmente. Dados insuficientes sempre prevalecem sobre `enabled: true`: isso **não** cria avaliações, preços, fotos ou seções vazias.

### Ativar, desativar e ordenar

`sections.enabled` controla os 20 módulos; chaves omitidas são consideradas habilitadas. `sections.hidden` também pode ocultar qualquer módulo e tem precedência sobre `enabled`. As seções de conteúdo precisam estar em `sections.order`, na ordem desejada. Se omitir `order`, o schema usa todas as 15 seções de conteúdo na ordem universal.

Top Bar, Header e Hero permanecem no topo; Footer e Mobile Sticky CTA mantêm suas posições próprias. Não adicione essas cinco chaves em `order`.

```json
"sections": {
  "order": ["trustBar", "services", "about", "benefits", "process", "beforeAfter", "ourWork", "reviews", "team", "serviceAreas", "pricing", "offers", "faq", "quoteForm", "finalCTA"],
  "enabled": {
    "topBar": true,
    "header": true,
    "hero": true,
    "team": false,
    "mobileCTA": true
  },
  "hidden": []
}
```

Para remover a equipe e as promoções de todos os sites, use este `patch.json`:

```json
{"sections": {"enabled": {"team": false, "offers": false}}}
```

Execute `bun run businesses patch patch.json --dry-run`, depois `bun run businesses patch patch.json`. Para trocar a ordem global, forneça o array completo de `order` no patch: arrays são substituídos por inteiro.

### Formatos dos novos blocos

Os exemplos abaixo descrevem **apenas o formato**, não informações para publicar. Substitua todos os valores de exemplo por dados reais autorizados. Acrescente os blocos dentro de `content`:

```json
{
  "trustBar": [{"label": "Indicador confirmado", "value": "Valor confirmado", "sourceUrl": "https://example.com/fonte"}],
  "beforeAfter": [{
    "title": "Nome do trabalho", "description": "Descrição aprovada",
    "before": {"src": "https://example.com/antes.jpg", "alt": "Descrição antes", "illustrative": false},
    "after": {"src": "https://example.com/depois.jpg", "alt": "Descrição depois", "illustrative": false}
  }],
  "ourWork": [{"title": "Trabalho realizado", "description": "Descrição aprovada", "image": {"src": "https://example.com/trabalho.jpg", "alt": "Descrição do trabalho", "illustrative": false}}],
  "team": [{"name": "Nome autorizado", "role": "Cargo", "bio": "Apresentação aprovada", "image": {"src": "https://example.com/equipe.jpg", "alt": "Retrato autorizado", "illustrative": false}}],
  "pricing": [{"name": "Pacote aprovado", "description": "Descrição", "amount": 150, "currency": "USD", "qualifier": "Condições do preço aprovado", "features": ["Item incluído"]}],
  "offers": [{"title": "Promoção aprovada", "description": "Benefício real", "terms": "Condições completas", "startsAt": "2027-01-01T00:00:00Z", "expiresAt": "2027-02-01T00:00:00Z"}],
  "quoteForm": {"headline": "Request a quote", "description": "Tell us about your home."}
}
```

Os US$ 150 acima são exclusivamente um exemplo de formato, não um preço recomendado ou atribuído à empresa. Use `[]` em preços e promoções quando não houver informações reais. `amount` não aceita negativos. `startsAt` pode ser `null` (sem início programado); `expiresAt` é obrigatório. Ofertas futuras e expiradas são ocultadas; a validade é conferida ao carregar a página, não por um serviço de agendamento. Recarregue para atualizar uma página mantida aberta.

A comparação antes/depois usa fotos lado a lado, com rótulos acessíveis. Se um dos lados for ilustrativo, o par é omitido; sem pares autênticos, toda a seção desaparece. Marcar `illustrative: false` não verifica a autenticidade: essa revisão é sua responsabilidade. A mesma regra vale para portfólio e equipe. Na demonstração inicial esses blocos ficam vazios, sem conteúdo fictício apresentado como real.

Horários são uma lista de textos em `location.businessHours`, por exemplo `[]` quando desconhecidos. Links legais ficam na raiz:

```json
"footer": {"legalLinks": [{"label": "Privacy Policy", "url": "https://seu-dominio.com/privacy"}]}
```

Só inclua políticas realmente existentes e aprovadas. O template não gera termos legais automaticamente.

## 6. Demonstração, orçamento e produção

### Demonstração

Use `"mode": "demo"`. A página recebe `noindex, nofollow`, aviso discreto e identificação de empresa fictícia no exemplo. A seção Quote Form e o botão de orçamento exibem uma **prévia com campos desativados**: nome, telefone, e-mail, ZIP, serviço, data e detalhes. Nada é enviado, armazenado ou apresentado como recebido.

Para expirar em sete dias, defina uma data ISO UTC real em `demo.expiresAt`, por exemplo `"2026-12-23T17:00:00Z"`. `null` significa sem expiração. A validade é uma apresentação no navegador, **não um bloqueio seguro de acesso**. Use o patch para atualizar datas em lote. O manifesto identifica previews expiradas.

### Produção

1. Substitua todo conteúdo conceitual por informações aprovadas e fotos autorizadas.
2. Defina `"mode": "production"`.
3. Configure `contact.quoteUrl` com a **URL HTTPS de um formulário real já configurado pela empresa**. O botão encaminha para esse formulário; o template não gerencia, valida nem armazena os envios externos.
4. Se não houver formulário, forneça telefone/e-mail reais. O botão abre opções de contato, sem simular envio. A validação exige pelo menos um contato real ou URL.
5. Defina `seo.canonicalUrl` com a URL pública correta e atualize título/descrição.
6. Teste o destino do orçamento e a entrega ao responsável antes de disponibilizar o site oficialmente.

Não inclua chaves privadas em `quoteUrl` ou no JSON: tudo ali é público. Nenhum envio real está conectado nesta demonstração. Políticas de privacidade, termos, preços e credenciais devem ser fornecidos pela empresa; a base não inventa documentos legais.

A oferta de US$ 500 do documento é o preço da agência pelo website, **não o preço de uma limpeza**; por isso não aparece na landing page do cliente.

## 7. Publicar e separar um cliente

No Lovable: valide os arquivos e use **Publish**. Atualizações do código não mudam automaticamente a publicação; publique novamente. Um domínio próprio é configurado nas opções de domínio do projeto.

Esta base mantém a stack do projeto: **TanStack Start, React, TypeScript e Tailwind**, com renderização no servidor. Não é um exportador de HTML estático para Cloudflare Pages. Para publicação externa, use o código do repositório, `bun install` e `bun run build`, e a configuração Cloudflare Workers gerada pela stack; não envie a saída como se fosse uma pasta estática de Pages. Ajustes de conta, domínio e deploy externo dependem do ambiente de hospedagem escolhido.

Para um cliente independente: faça uma cópia do código **sem a pasta `.git`**, mantenha apenas o JSON desse cliente em `src/data/businesses/`, confirme que ele é o único arquivo (a raiz usa o primeiro na ausência do slug demonstrativo), ajuste os metadados/ícone globais e publique essa cópia no domínio próprio. Os demais clientes não devem acompanhar a cópia. Se mudar a rota principal em código, preserve o template original para o lote.

## 8. Verificação antes de publicar

```bash
bun run businesses validate
bun run test --maxWorkers=2
bun run build
```

Confira no desktop e celular: navegação, FAQ, fotos, botões, contatos reais, acentos, área atendida, seção oculta e URL de cada empresa. Demos não devem coletar dados. O comando de validação confere formato e duplicação, não a veracidade dos dados: a revisão humana continua necessária.

## Arquivos principais

```text
src/data/businesses/*.json       Dados por empresa
src/lib/business-schema.ts      Contrato e regras
src/lib/businesses.ts           Descoberta dos JSONs e SEO
src/components/business-site.tsx Layout único compartilhado
src/components/universal-sections.tsx Módulos adicionais e orçamento
src/routes/index.tsx            Página inicial
src/routes/demo.$slug.tsx        Página por empresa
src/styles.css                  Estilos e temas
scripts/businesses.ts           Validação, patch e importação
reports/businesses-manifest.json URLs geradas pela validação
```
