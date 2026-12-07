import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(`../../../${path}`, import.meta.url), 'utf8')
const [builder, identity, userData, credentials, releaseChannel, updaterSetup] = await Promise.all([
  read('config/electron-builder.config.cjs'),
  read('src/main/startup/profile-startup/dev-instance-identity.ts'),
  read('src/main/persistence/loading-store/user-data-path.ts'),
  read('src/main/credentials/encrypted-api-key-file-store.ts'),
  read('src/shared/updater/release-channel.ts'),
  read('src/main/updater/lifecycle/updater-setup.ts')
])

assert.match(builder, /const appId = 'com\.stablyai\.orca'/)
assert.match(builder, /productName: 'Orca'/)
assert.match(builder, /owner: 'hugolrf'/)
assert.match(builder, /repo: devChannelRepo \?\? 'orca'/)
assert.match(identity, /const BASE_APP_NAME = 'Orca'/)
assert.match(identity, /const BASE_APP_USER_MODEL_ID = 'com\.stablyai\.orca'/)
assert.match(userData, /getCanonicalUserDataPath/)
assert.match(credentials, /join\(homedir\(\), '\.orca'\)/)
assert.match(releaseChannel, /const MAIN_RELEASE_REPO = 'hugolrf\/orca'/)
assert.match(updaterSetup, /https:\/\/github\.com\/hugolrf\/orca\/releases\/latest\/download/)
