// The GraphQL endpoint: the schema, and the protection around it (presets spec section 7).
import { GraphQLError, Kind } from 'graphql';
import { createSchema, createYoga } from 'graphql-yoga';
import { Core } from './effects.js';
import { refusal } from './errors.js';

const MAX_BYTES = 8 * 1024;
const MAX_DEPTH = 6;
const MAX_TOP_FIELDS = 10;
const TIME_LIMIT = 10_000; // ms
const UNAVAILABLE = 'Presets are unavailable right now.';
const VISITOR_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const typeDefs = /* GraphQL */ `
  type Preset {
    id: ID!
    name: String!
    effects: [EffectSettings!]!
    effectsInUse: [String!]!
    samples: [SampleRoute!]!
    tags: [String!]!
    created: String!
    updated: String!
  }
  type EffectSettings { effect: String!, settings: [Setting!]! }
  type Setting { id: String!, value: String! }
  type SampleRoute { sample: String!, effects: [String!]! }
  type Limits { presets: Int!, maxPresets: Int!, savesLeft: Int!, savesReturnAt: String }

  input PresetFilter { effects: [String!], samples: [String!], tags: [String!], name: String }
  input EffectSettingsInput { effect: String!, settings: [SettingInput!]! }
  input SettingInput { id: String!, value: String! }
  input SampleRouteInput { sample: String!, effects: [String!]! }
  input PresetInput {
    name: String!, effects: [EffectSettingsInput!]!, samples: [SampleRouteInput!]!, tags: [String!]!
  }
  input PresetEdit {
    name: String, effects: [EffectSettingsInput!], samples: [SampleRouteInput!], tags: [String!]
  }

  type Query {
    presets(filter: PresetFilter): [Preset!]!
    tags: [String!]!
    limits: Limits!
  }
  type Mutation {
    savePreset(input: PresetInput!): Preset!
    editPreset(id: ID!, edit: PresetEdit!): Preset!
    deletePreset(id: ID!): Boolean!
  }
`;

function check(input, options) {
  try {
    return Core.checkPreset(input, options);
  } catch (error) {
    if (error instanceof Core.PresetError) throw refusal('INVALID', error.message);
    throw error;
  }
}

function withinTime(work) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(refusal('UNAVAILABLE', UNAVAILABLE)), TIME_LIMIT);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

// `getPresets` returns the graph functions (server/presets.js), or throws without a database.
const createResolvers = (getPresets) => {
  const ask = (work) => withinTime((async () => work(getPresets()))());
  return {
    Query: {
      presets: (_, { filter }, { visitor }) => ask((presets) => presets.list(visitor, filter ?? {})),
      tags: (_, args, { visitor }) => ask((presets) => presets.tags(visitor)),
      limits: (_, args, { visitor }) => ask((presets) => presets.limits(visitor)),
    },
    Mutation: {
      savePreset(_, { input }, { visitor }) {
        const preset = check(input);
        return ask((presets) => presets.save(visitor, preset));
      },
      editPreset(_, { id, edit }, { visitor }) {
        const changes = check(edit, { edit: true });
        return ask((presets) => presets.edit(visitor, id, changes));
      },
      deletePreset: (_, { id }, { visitor }) => ask((presets) => presets.remove(visitor, id)),
    },
    Preset: {
      effects: ({ effects }) => Object.entries(effects).map(([effect, values]) => ({
        effect,
        settings: Object.entries(values).map(([id, value]) => ({ id, value: String(value) })),
      })),
      effectsInUse: (preset) => Core.effectsInUse(preset),
    },
  };
};

// A validation rule that refuses queries that are too deep, or ask for too much at once.
function limitQuery(context) {
  // The deepest field below a selection, looking through fragments. `open` stops a fragment
  // that contains itself, which another rule reports.
  function depth(node, open = []) {
    return Math.max(0, ...(node.selectionSet?.selections ?? []).map((child) => {
      if (child.kind === Kind.FIELD) return 1 + depth(child, open);
      if (child.kind === Kind.INLINE_FRAGMENT) return depth(child, open);
      const name = child.name.value;
      const fragment = context.getFragment(name);
      return fragment && !open.includes(name) ? depth(fragment, [...open, name]) : 0;
    }));
  }
  function fields(node, open = []) {
    return (node.selectionSet?.selections ?? []).reduce((sum, child) => {
      if (child.kind === Kind.FIELD) return sum + 1;
      if (child.kind === Kind.INLINE_FRAGMENT) return sum + fields(child, open);
      const name = child.name.value;
      const fragment = context.getFragment(name);
      return sum + (fragment && !open.includes(name) ? fields(fragment, [...open, name]) : 0);
    }, 0);
  }
  return {
    OperationDefinition(node) {
      if (depth(node) > MAX_DEPTH) context.reportError(refusal('INVALID', `Queries have at most ${MAX_DEPTH} levels.`));
      if (fields(node) > MAX_TOP_FIELDS) context.reportError(refusal('INVALID', `Ask for at most ${MAX_TOP_FIELDS} things at once.`));
    },
  };
}

const refuse = (status, message) =>
  Response.json({ errors: [{ message, extensions: { code: 'INVALID' } }] }, { status });

// Browsers always name the site that a POST comes from.
function fromAnotherSite({ headers }) {
  const site = headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return true;
  const origin = headers.get('origin');
  if (!origin) return false;
  return !URL.canParse(origin) || new URL(origin).host !== headers.get('host');
}

export function createEndpoint(getPresets, { log = console.error } = {}) {
  const yoga = createYoga({
    schema: createSchema({ typeDefs, resolvers: createResolvers(getPresets) }),
    graphqlEndpoint: '/api/graphql',
    context: ({ request }) => ({ visitor: request.headers.get('x-visitor-id') }),
    plugins: [{ onValidate: ({ addValidationRule }) => addValidationRule(limitQuery) }],
    maxRequestBodySize: MAX_BYTES,
    multipart: false,
    graphiql: false,
    landingPage: false,
    cors: false,
    logging: false,
    maskedErrors: {
      // Refusals go to the visitor. Anything else is logged by its code alone, because a
      // driver's message can hold the database's address.
      maskError(error) {
        const cause = error?.originalError ?? error;
        if (error instanceof GraphQLError && (!error.originalError || cause instanceof GraphQLError)) return error;
        log(`Presets failed: ${cause?.code ?? cause?.name ?? 'unknown error'}`);
        return refusal('UNAVAILABLE', UNAVAILABLE);
      },
    },
  });

  return async function handle(request) {
    if (request.method !== 'POST') return refuse(405, 'Send a POST request.');
    if (fromAnotherSite(request)) return refuse(403, 'Requests from other websites are refused.');
    if (!/^application\/json\s*(;|$)/i.test(request.headers.get('content-type') ?? '')) {
      return refuse(415, 'Send JSON.');
    }
    if (!VISITOR_ID.test(request.headers.get('x-visitor-id') ?? '')) return refuse(400, 'The visitor ID is not valid.');
    return yoga.fetch(request);
  };
}
