# Customer GraphQL API

A minimal GraphQL API built with **Node.js** and **Apollo Server 4** that exposes a `customers` table backed by an in-memory store.

## Quick start

```bash
# Install dependencies
npm install

# Start the server
npm start
# or with live-reload:
npm run dev
```

The server starts at **http://localhost:4000** — open it in any browser to launch **Apollo Sandbox** where you can run queries and mutations interactively.

---

## Schema overview

```graphql
type Customer {
  id: ID!
  name: String!
  email: String!
}

input CreateCustomerInput {
  name: String!
  email: String!
}

type CreateCustomerPayload {
  success: Boolean!
  message: String!
  customer: Customer
}

type Query {
  customers: [Customer!]!
  customer(id: ID!): Customer
}

type Mutation {
  createCustomer(input: CreateCustomerInput!): CreateCustomerPayload!
}
```

---

## Example operations

### Insert a customer

```graphql
mutation CreateCustomer($input: CreateCustomerInput!) {
  createCustomer(input: $input) {
    success
    message
    customer {
      id
      name
      email
    }
  }
}
```

Variables:
```json
{
  "input": {
    "name": "Alice Johnson",
    "email": "alice@example.com"
  }
}
```

Expected response:
```json
{
  "data": {
    "createCustomer": {
      "success": true,
      "message": "Customer created successfully.",
      "customer": {
        "id": "1",
        "name": "Alice Johnson",
        "email": "alice@example.com"
      }
    }
  }
}
```

### List all customers

```graphql
query {
  customers {
    id
    name
    email
  }
}
```

### Look up a customer by ID

```graphql
query GetCustomer($id: ID!) {
  customer(id: $id) {
    id
    name
    email
  }
}
```

Variables:
```json
{ "id": "1" }
```

---

## Validation rules

The `createCustomer` mutation enforces these rules before inserting:

| Rule | Behaviour on failure |
|------|----------------------|
| `name` must not be empty | Returns `success: false` with an error message |
| `email` must contain `@` | Returns `success: false` with an error message |
| `email` must be unique | Returns `success: false` with an error message |

On failure the `customer` field in the payload is `null` and `success` is `false`.

---

## Notes

- Data is **in-memory only** — it resets every time the server restarts.
- To persist data, replace the `customers` array with a real database (PostgreSQL, MySQL, SQLite, etc.) and update the resolver functions accordingly.
