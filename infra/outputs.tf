output "api_gateway_url" {
  description = "URL base da API Gateway HTTP API"
  value       = aws_apigatewayv2_api.helpdesk.api_endpoint
}

output "api_routes" {
  description = "Mapa de rotas expostas pelo Helpdesk"
  value = {
    for key, route in local.api_routes :
    key => "${aws_apigatewayv2_api.helpdesk.api_endpoint}${split(" ", route.route_key)[1]} (${split(" ", route.route_key)[0]})"
  }
}

output "dynamodb_table_name" {
  description = "Nome da tabela DynamoDB de chamados"
  value       = aws_dynamodb_table.chamados.name
}

output "lambda_function_names" {
  description = "Nomes das funções Lambda provisionadas"
  value = {
    for key, fn in aws_lambda_function.helpdesk : key => fn.function_name
  }
}

output "lambda_function_arns" {
  description = "ARNs das funções Lambda provisionadas"
  value = {
    for key, fn in aws_lambda_function.helpdesk : key => fn.arn
  }
}