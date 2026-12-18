import { GetItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { dynamoClient, TABELA_CHAMADOS } from "../../shared/dynamodb.js";
import { jsonResponse } from "../../shared/responses.js";

export async function handler(event) {
  const id = event?.pathParameters?.id?.trim();

  if (!id) {
    return jsonResponse(400, { message: "Parâmetro 'id' é obrigatório." });
  }

  try {
    const result = await dynamoClient.send(
      new GetItemCommand({
        TableName: TABELA_CHAMADOS,
        Key: marshall({ id }),
      })
    );

    if (!result.Item) {
      return jsonResponse(404, { message: "Chamado não encontrado." });
    }

    return jsonResponse(200, { data: unmarshall(result.Item) });
  } catch (err) {
    console.error("Erro ao buscar chamado:", err);
    return jsonResponse(500, { message: "Erro interno ao buscar chamado." });
  }
}