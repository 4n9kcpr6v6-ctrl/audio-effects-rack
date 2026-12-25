// Creates the constraints and the effects in the database named in .env.local.
// Run with: npm run setup-database
import { connect, setUpDatabase } from '../server/database.js';

try {
  process.loadEnvFile(new URL('../.env.local', import.meta.url));
} catch {
  // No file: the variables may already be set.
}

let connection;
try {
  connection = connect(process.env);
  const { constraints, effects } = await setUpDatabase(connection);
  console.log(`The database is ready: ${constraints} constraints and ${effects} effects.`);
} catch (error) {
  // Only the code: a driver's message can hold the database's address.
  console.error(`Could not set up the database (${error.code ?? error.name}).`);
  console.error('Check the values in .env.local, and that the database is running in the Aura console.');
  process.exitCode = 1;
} finally {
  await connection?.driver.close();
}
