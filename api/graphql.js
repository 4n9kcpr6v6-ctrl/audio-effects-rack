// The presets endpoint, /api/graphql, as a Vercel function.
import { connect } from '../server/database.js';
import { createEndpoint } from '../server/endpoint.js';
import { createPresets } from '../server/presets.js';

// One database driver, made on the first request and reused by later ones.
let presets = null;
const getPresets = () => (presets ??= createPresets(connect(process.env)));

const endpoint = createEndpoint(getPresets);

export const POST = (request) => endpoint(request);
