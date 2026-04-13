import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

// ---------------------------------------------------------------------------
// In-memory customer "table"
// ---------------------------------------------------------------------------
let nextId = 1;
const customers = [];

// ---------------------------------------------------------------------------
// GraphQL Schema (SDL)
// ---------------------------------------------------------------------------
const typeDefs = `#graphql
  """A customer record."""
  type Customer {
    id: ID!
    name: String!
    email: String!
  }

  """Input used when inserting a new customer."""
  input CreateCustomerInput {
    name: String!
    email: String!
  }

  """Result returned after inserting a customer."""
  type CreateCustomerPayload {
    success: Boolean!
    message: String!
    customer: Customer
  }

  type Query {
    """Return all customers."""
    customers: [Customer!]!

    """Look up a single customer by ID."""
    customer(id: ID!): Customer
  }

  type Mutation {
    """Insert a new customer into the customer table."""
    createCustomer(input: CreateCustomerInput!): CreateCustomerPayload!
  }
`;

// ---------------------------------------------------------------------------
// Resolvers
// ---------------------------------------------------------------------------
const resolvers = {
  Query: {
    customers: () => customers,

    customer: (_, { id }) =>
      customers.find((c) => c.id === String(id)) ?? null,
  },

  Mutation: {
    createCustomer: (_, { input }) => {
      const { name, email } = input;

      // Basic validation
      if (!name.trim()) {
        return { success: false, message: 'Name must not be empty.', customer: null };
      }
      if (!email.includes('@')) {
        return { success: false, message: 'Email address is invalid.', customer: null };
      }

      // Duplicate e-mail check
      if (customers.some((c) => c.email.toLowerCase() === email.toLowerCase())) {
        return {
          success: false,
          message: `A customer with email "${email}" already exists.`,
          customer: null,
        };
      }

      const newCustomer = { id: String(nextId++), name: name.trim(), email: email.trim() };
      customers.push(newCustomer);

      return {
        success: true,
        message: 'Customer created successfully.',
        customer: newCustomer,
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Server bootstrap
// ---------------------------------------------------------------------------
const server = new ApolloServer({ typeDefs, resolvers });

const port = parseInt(process.env.PORT ?? '4000', 10);

const { url } = await startStandaloneServer(server, {
  listen: { port },
});

console.log(`🚀 Customer GraphQL API ready at ${url}`);
console.log(`   Open ${url} in your browser to access Apollo Sandbox`);
