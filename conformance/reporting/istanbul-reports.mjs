import { mkdir } from 'node:fs/promises';
import path from 'node:path';

/** Write the integration reports through the consuming workspace's Istanbul version. */
export async function writeIntegrationReports(output, coverageMap, createContext, createReporter) {
  await mkdir(output, { recursive: true });
  const context = createContext({ dir: output, coverageMap });
  createReporter('lcovonly', { projectRoot: path.dirname(output) }).execute(context);
  createReporter('json').execute(context);
  console.log(`Integration browser coverage recorded for ${coverageMap.files().length} public source files.`);
}
