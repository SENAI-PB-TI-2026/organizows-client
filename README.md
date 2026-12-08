# Organizows Client

Cliente do projeto **Organizows**.

## Sobre

Este repositório contém o frontend da aplicação Organizows.

## Status

Em desenvolvimento.

## Desenvolvimento

Para testar o formulário de localizações (SCRUM-129), inicie o `organizows-server` com Java 25 e Maven Wrapper usando o perfil H2. No PowerShell, defina `$env:SERVER_ADDRESS='127.0.0.1'` e execute `.\mvnw.cmd spring-boot:run` no servidor. Use somente dados fictícios.

Neste repositório, use Node.js 24 e execute:

```sh
npm ci
npm run dev
```

Abra `http://localhost:5173`, que corresponde à origem local autorizada pelo servidor. O cliente usa `http://127.0.0.1:8080` como endereço da API. Se precisar de outra porta local, defina `VITE_API_URL` em `.env.local` e reinicie o Vite.

Cadastre um bloco, cadastre uma sala escolhendo o bloco como pai e confirme o endereço na lista. Edite o nome da sala e confirme a atualização. Repita o código da sala para verificar a mensagem de duplicidade. Tente editar o bloco para torná-lo filho da sala e confira a mensagem de vínculo inválido. Nos dois erros, confira que a listagem preserva os registros anteriores.

Para reproduzir o erro de pai inexistente, cadastre um pai temporário e, com o formulário aberto, exclua esse registro sem vínculos pelo Swagger local. Selecione o pai temporário que ainda aparece no formulário e tente salvar uma nova localização. A API retorna `404`, o formulário mostra a mensagem e o novo registro não é criado.

O build com `npm run build` passou. Em Edge com janela de 390 px, foram verificados cadastro hierárquico, edição, duplicidade, ciclo e pai inexistente, com os registros anteriores preservados após os erros.

A tela roda de forma independente para validação local. A integração à navegação do catálogo depende da SCRUM-72.

## Licença

Ainda não definida.
