# P2: Guia do Café Especial (Site Estático em Docker)

Projeto desenvolvido para a avaliação P2 da disciplina, com o objetivo de containerizar um site estático sobre **cafés especiais e métodos de extração** (HTML, CSS, JavaScript, fontes e fotografias) usando Docker e Nginx.

## Sobre o site

O **Guia do Café Especial** é uma página interativa dedicada ao universo dos cafés especiais, perfis de torra e técnicas de preparo:

- vitrine filtrável por tipo de extração (**Filtrados**, **Pressão**, **Imersão**, **Frios**);
- modal de ficha técnica para `Espresso`, `V60 (Coado)`, `Prensa Francesa` e `Cold Brew`;
- comparador interativo entre **torra clara** e **torra média-escura**;
- recomendador rápido de método de preparo com base em corpo desejado, moagem e tempo/equipamento;
- diário de degustação com validação local em JavaScript e alternância entre tema claro e escuro.

## Estrutura do repositório

```text
.
├── assets/
│   ├── fonts/         # Fontes Plus Jakarta Sans e JetBrains Mono hospedadas localmente
│   ├── icons/         # Favicon SVG usado na aba do navegador
│   └── images/        # Fotografias dos métodos de preparo servidas pelo Nginx
├── css/
│   └── styles.css     # Folha de estilos com tema claro/escuro e layout responsivo
├── js/
│   └── main.js        # Filtros, modal, recomendador de preparo e diário local
├── .dockerignore      # Evita copiar documentação e arquivos auxiliares para a imagem
├── .gitignore
├── Dockerfile         # Receita da imagem baseada em nginx:1.27-alpine
├── index.html         # Página principal do Guia do Café Especial
└── README.md          # Documentação de uso e entrega do trabalho
```

## Pré-requisitos

- [Docker](https://www.docker.com/) instalado e em execução na máquina.

## Como fazer o build da imagem

Na raiz do projeto (onde está localizado o `Dockerfile`), execute:

```bash
docker build -t guia-cafe-p2 .
```

Esse comando lê as instruções do `Dockerfile` e gera a imagem local chamada `guia-cafe-p2`.

## Como executar o container

Após concluir o build, inicie o container mapeando a porta `8080` da máquina para a porta `80` do Nginx:

```bash
docker run -d --name guia-cafe-web -p 8080:80 guia-cafe-p2
```

Depois, abra o navegador e acesse:

```text
http://localhost:8080
```

### Comandos úteis para gerenciar o container

Conferir se o container está ativo:

```bash
docker ps
```

Visualizar os logs de acesso do Nginx:

```bash
docker logs guia-cafe-web
```

Parar e remover o container quando terminar os testes:

```bash
docker stop guia-cafe-web
docker rm guia-cafe-web
```

## Diferença entre imagem e container

Uma **imagem** funciona como um molde pronto e imutável. No caso deste trabalho, ela reúne o servidor Nginx junto com o arquivo `index.html`, o CSS, o JavaScript, as fontes e as imagens dos preparos de café, exatamente como descrito no `Dockerfile`. Depois de criada, a imagem fica salva no disco e não executa nada sozinha.

O **container** é a instância em execução criada a partir dessa imagem. Quando rodamos `docker run`, o Docker inicia um processo isolado baseado na imagem, sobe o Nginx e libera o acesso na porta mapeada (`8080:80`). Mesmo que o container seja parado ou removido depois, a imagem original continua intacta para gerar novos containers a qualquer momento.

## Evidência de funcionamento

> **Nota para entrega:** Após subir o container com o Docker Desktop aberto e confirmar que `http://localhost:8080` carrega corretamente no navegador, grave um vídeo curto mostrando o terminal com `docker ps`, a URL `http://localhost:8080` aberta e a interação na página. Salve o vídeo em `evidencias/funcionamento.mp4` ou adicione aqui o link antes do envio.
