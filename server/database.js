// The database connection. The address, username and password come only from the environment.
import neo4j from 'neo4j-driver';
import { Core } from './effects.js';

export function connect(env) {
  const { NEO4J_URI, NEO4J_USERNAME, NEO4J_PASSWORD, NEO4J_DATABASE } = env;
  if (!NEO4J_URI || !NEO4J_USERNAME || !NEO4J_PASSWORD) {
    throw Object.assign(new Error('The database is not configured.'), { code: 'NOT_CONFIGURED' });
  }
  const driver = neo4j.driver(NEO4J_URI, neo4j.auth.basic(NEO4J_USERNAME, NEO4J_PASSWORD), {
    disableLosslessIntegers: true, // counts are small, so plain numbers are enough
    connectionTimeout: 5000,
    connectionAcquisitionTimeout: 6000,
    maxTransactionRetryTime: 6000,
  });
  return { driver, database: NEO4J_DATABASE || undefined };
}

const UNIQUE = [
  ['Visitor', 'id'], ['Preset', 'id'], ['Tag', 'name'], ['Sample', 'name'], ['Effect', 'id'], ['SiteDay', 'date'],
];

// Creates the constraints and the effects. Safe to run again.
export async function setUpDatabase({ driver, database }) {
  for (const [label, property] of UNIQUE) {
    await driver.executeQuery(
      `CREATE CONSTRAINT ${label.toLowerCase()}_${property} IF NOT EXISTS
       FOR (n:${label}) REQUIRE n.${property} IS UNIQUE`, {}, { database });
  }
  const effects = Object.keys(Core.EFFECT_PARAMS);
  await driver.executeQuery('UNWIND $effects AS id MERGE (:Effect {id: id})', { effects }, { database });
  return { constraints: UNIQUE.length, effects: effects.length };
}
