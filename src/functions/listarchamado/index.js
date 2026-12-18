import { QueryCommand, ScanCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { dynamoClient, TABELA_CHAMADOS } from "../../shared/dynamodb.js";
import { jsonResponse } from "../../shared/responses.js";

export async function handler(event) {
  const status = event?.queryStringParameters?.status?.trim().toLowerCase();

  try {
    const result = status
      ? await dynamoClient.send(
          new QueryCommand({
            TableName: TABELA_CHAMADOS,
            IndexName: "status-index",
            KeyConditionExpression: "#status = :status",
            ExpressionAttributeNames: { "#status": "status" },
            ExpressionAttributeValues: marshall({ ":status": status }),
          })
        )
      : await dynamoClient.send(
          new ScanCommand({
            TableName: TABELA_CHAMADOS,
          })
        );

    const items = (result.Items ?? []).map((item) => unmarshall(item));

    return jsonResponse(200, {
      total: items.length,
      data: items,
    });
  } catch (err) {
    console.error("Erro ao listar chamados:", err);
    return jsonResponse(500, { message: "Erro interno ao listar chamados." });
  }
}