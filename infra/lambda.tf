locals {
  lambda_functions = {
    criarchamado = {
      source_dir  = "${path.module}/../src/functions/criarchamado"
      description = "Cria um novo chamado no DynamoDB"
      memory_size = 256
      timeout     = 10
    }
    atualizarchamado = {
      source_dir  = "${path.module}/../src/functions/atualizarchamado"
      description = "Atualiza dados ou status de um chamado existente"
      memory_size = 256
      timeout     = 10
    }
    buscarchamado = {
      source_dir  = "${path.module}/../src/functions/buscarchamado"
      description = "Busca um chamado específico por ID"
      memory_size = 128
      timeout     = 10
    }
    listarchamados = {
      source_dir  = "${path.module}/../src/functions/listarchamados"
      description = "Lista chamados com suporte a filtros"
      memory_size = 256
      timeout     = 15
    }
  }
}

data "archive_file" "lambda_zip" {
  for_each = local.lambda_functions

  type        = "zip"
  source_dir  = each.value.source_dir
  output_path = "${path.module}/.build/${each.key}.zip"
  excludes    = ["node_modules/.cache", "*.test.js"]
}

resource "aws_cloudwatch_log_group" "lambda_logs" {
  for_each = local.lambda_functions

  name              = "/aws/lambda/${var.project_name}-${each.key}-${var.environment}"
  retention_in_days = var.log_retention_days
}

resource "aws_lambda_function" "helpdesk" {
  for_each = local.lambda_functions

  function_name = "${var.project_name}-${each.key}-${var.environment}"
  description   = each.value.description
  role          = aws_iam_role.lambda_exec.arn
  runtime       = var.lambda_runtime
  handler       = "index.handler"
  memory_size   = each.value.memory_size
  timeout       = each.value.timeout

  filename         = data.archive_file.lambda_zip[each.key].output_path
  source_code_hash = data.archive_file.lambda_zip[each.key].output_base64sha256

  environment {
    variables = {
      TABELA_CHAMADOS = aws_dynamodb_table.chamados.name
      NODE_ENV        = var.environment
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_basic_logs,
    aws_cloudwatch_log_group.lambda_logs
  ]
}