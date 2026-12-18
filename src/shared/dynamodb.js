import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export const dynamoClient = new DynamoDBClient({});
export const TABELA_CHAMADOS = process.env.TABELA_CHAMADOS;