// import type { Config } from 'jest';
// import { getJestProjectsAsync } from '@nx/jest';

// export default async (): Promise<Config> => ({
//   projects: await getJestProjectsAsync(),
//   testPathIgnorePatterns: [
//     '<rootDir>/dist/',
//     '<rootDir>/node_modules/',
//     "<rootDir>/apps/authengine-gateway/"
//   ],
// });

import type { Config } from 'jest';
import { getJestProjectsAsync } from '@nx/jest';

export default async (): Promise<Config> => {
  const projects = await getJestProjectsAsync();

  return {
    projects: projects.filter(
      (p) =>
        !p.includes('apps/authengine-gateway') &&
        !p.includes('apps/authengine-gateway-e2e') &&
        !p.includes('apps/authengine-processor-e2e')
    ),
    testPathIgnorePatterns: [
      '<rootDir>/dist/',
      '<rootDir>/node_modules/',
    ],
  };
};
