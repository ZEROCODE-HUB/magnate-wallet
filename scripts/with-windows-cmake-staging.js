const { withAppBuildGradle } = require('expo/config-plugins');

// Ninja on Windows limits the length of the path to each generated object file.
const windowsStaging = `    if (System.getProperty('os.name').startsWith('Windows')) {
        def magnateCmakeDirectory = new File(System.getProperty('java.io.tmpdir'),
            'mg-cxx-' + Integer.toHexString(rootProject.projectDir.absolutePath.hashCode()))
        externalNativeBuild {
            cmake {
                buildStagingDirectory = magnateCmakeDirectory
            }
        }
    }
`;

module.exports = (config) =>
  withAppBuildGradle(config, (config) => {
    const androidBlock = /^android \{\r?\n/m;
    const { contents } = config.modResults;
    if (contents.includes('def magnateCmakeDirectory')) return config;
    if (!androidBlock.test(contents)) {
      throw new Error('El build.gradle de Android no contiene el bloque android esperado.');
    }
    config.modResults.contents = contents.replace(androidBlock, (block) => block + windowsStaging);
    return config;
  });
