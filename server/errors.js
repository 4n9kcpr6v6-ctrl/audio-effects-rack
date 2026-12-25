import { GraphQLError } from 'graphql';

// An error the visitor may see. `code` is one of the codes in presets spec section 7.
export const refusal = (code, message, details = {}) =>
  new GraphQLError(message, { extensions: { code, ...details } });
