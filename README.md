# aws-helpdesk-api

API serverless de Helpdesk na AWS provisionada integralmente com **Terraform**, utilizando **AWS Lambda (Node.js)**, **Amazon DynamoDB** e **Amazon API Gateway (HTTP API v2)**.

## Arquitetura e Estrutura

```text
aws-helpdesk-api/
├── src/
│   ├── functions/
│   │   ├── criarchamado/
│   │   │   └── index.js
│   │   ├── atualizarchamado/
│   │   │   └── index.js
│   │   ├── buscarchamado/
│   │   │   └── index.js
│   │   └── listarchamados/
│   │       └── index.js
│   └── shared/
│       ├── dynamodb.js
│       └── responses.js
├── infra/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── dynamodb.tf
│   ├── iam.tf
│   ├── lambda.tf
│   ├── apigateway.tf
│   └── terraform.tfvars.example
├── docs/
│   ├── postman/
│   └── architecture.md
├── .gitignore
├── package.json
└── README.md
```

## Rotas da API

| Método | Rota | Função Lambda | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/chamados` | `criarchamado` | Cria um novo chamado no DynamoDB |
| `GET` | `/chamados` | `listarchamados` | Lista chamados (com suporte a filtros) |
| `GET` | `/chamados/{id}` | `buscarchamado` | Busca um chamado específico por ID |
| `PUT` | `/chamados/{id}` | `atualizarchamado` | Atualiza dados ou status de um chamado |

## Pré-requisitos

* **Terraform** `>= 1.6.0`
* **AWS CLI** configurado com credenciais válidas (`aws configure`)
* **Node.js** `24.x` (compatível com o runtime configurado nas Lambdas)

## Como fazer o deploy

1. Acesse a pasta de infraestrutura e crie seu arquivo de variáveis locais:
   ```bash
   cd infra
   cp terraform.tfvars.example terraform.tfvars
   ```

2. Inicialize o Terraform e baixe os providers:
   ```bash
   terraform init
   ```

3. Revise o plano de execução:
   ```bash
   terraform plan
   ```

4. Aplique a infraestrutura na AWS:
   ```bash
   terraform apply
   ```

Ao final do `apply`, o Terraform exibirá a `api_gateway_url` e o mapa de rotas em `api_routes` para testes no **Postman**.

## Como remover a infraestrutura

Para destruir todos os recursos provisionados no ambiente atual:
```bash
cd infra
terraform destroy
```

## Notas

* O arquivo `infra/terraform.tfvars` e os artefatos de state (`*.tfstate*`, `.terraform/`, `.build/`) são ignorados pelo `.gitignore`.
* Cada função em `src/functions/` é empacotada automaticamente em `.zip` via `archive_file` durante o `terraform plan/apply`.
