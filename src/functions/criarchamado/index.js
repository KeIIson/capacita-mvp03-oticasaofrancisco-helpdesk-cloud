import { randomUUID } from "node:crypto";
import { PutItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { dynamoClient, TABELA_CHAMADOS } from "../../shared/dynamodb.js";
import { jsonResponse, parseBody } from "../../shared/responses.js";

export async function handler(event) {
  const { data, error } = parseBody(event);
  if (error) {
    return jsonResponse(400, { message: error });
  }

  const titulo = data.titulo?.trim();
  const descricao = data.descricao?.trim();
  const prioridade = (data.prioridade ?? "media").toLowerCase();

  if (!titulo || !descricao) {
    return jsonResponse(400, {
      message: "Os campos 'titulo' e 'descricao' são obrigatórios.",
    });
  }

  const agora = new Date().toISOString();
  const chamado = {
    id: randomUUID(),
    titulo,
    descricao,
    prioridade,
    status: "aberto",
    criadoEm: agora,
    atualizadoEm: agora,
  };

  try {
    await dynamoClient.send(
      new PutItemCommand({
        TableName: TABELA_CHAMADOS,
        Item: marshall(chamado, { removeUndefinedValues: true }),
        ConditionExpression: "attribute_not_exists(id)",
      })
    );

    return jsonResponse(201, {
      message: "Chamado criado com sucesso.",
      data: unmarshall(marshall(chamado)),
    });
  } catch (err) {
    console.error("Erro ao criar chamado:", err);
    return jsonResponse(500, { message: "Erro interno ao criar chamado." });
  }
}