import { UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { dynamoClient, TABELA_CHAMADOS } from "../../shared/dynamodb.js";
import { jsonResponse, parseBody } from "../../shared/responses.js";

export async function handler(event) {
  const id = event?.pathParameters?.id?.trim();
  if (!id) {
    return jsonResponse(400, { message: "Parâmetro 'id' é obrigatório." });
  }

  const { data, error } = parseBody(event);
  if (error) {
    return jsonResponse(400, { message: error });
  }

  const expressoes = [];
  const nomes = { "#atualizadoEm": "atualizadoEm" };
  const valores = { ":atualizadoEm": new Date().toISOString() };

  expressoes.push("#atualizadoEm = :atualizadoEm");

  if (data.titulo !== undefined) {
    expressoes.push("#titulo = :titulo");
    nomes["#titulo"] = "titulo";
    valores[":titulo"] = String(data.titulo).trim();
  }

  if (data.descricao !== undefined) {
    expressoes.push("#descricao = :descricao");
    nomes["#descricao"] = "descricao";
    valores[":descricao"] = String(data.descricao).trim();
  }

  if (data.prioridade !== undefined) {
    expressoes.push("#prioridade = :prioridade");
    nomes["#prioridade"] = "prioridade";
    valores[":prioridade"] = String(data.prioridade).toLowerCase();
  }

  if (data.status !== undefined) {
    expressoes.push("#status = :status");
    nomes["#status"] = "status";
    valores[":status"] = String(data.status).toLowerCase();
  }

  if (expressoes.length === 1) {
    return jsonResponse(400, {
      message: "Informe ao menos um campo para atualizar.",
    });
  }

  try {
    const result = await dynamoClient.send(
      new UpdateItemCommand({
        TableName: TABELA_CHAMADOS,
        Key: marshall({ id }),
        UpdateExpression: `SET ${expressoes.join(", ")}`,
        ConditionExpression: "attribute_exists(id)",
        ExpressionAttributeNames: nomes,
        ExpressionAttributeValues: marshall(valores),
        ReturnValues: "ALL_NEW",
      })
    );

    return jsonResponse(200, {
      message: "Chamado atualizado com sucesso.",
      data: unmarshall(result.Attributes),
    });
  } catch (err) {
    if (err?.name === "ConditionalCheckFailedException") {
      return jsonResponse(404, { message: "Chamado não encontrado." });
    }
    console.error("Erro ao atualizar chamado:", err);
    return jsonResponse(500, { message: "Erro interno ao atualizar chamado." });
  }
}