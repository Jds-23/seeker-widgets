const { AndroidConfig, withAndroidManifest, withMainActivity } = require('@expo/config-plugins')

const SEND_ACTION = 'android.intent.action.SEND'
const HELPER_NAME = 'rewriteShareIntent'
const ON_CREATE = /override fun onCreate\(savedInstanceState: Bundle\?\) \{\n/
const ON_NEW_INTENT = /override fun onNewIntent\(intent: Intent\??\) \{\n/

const HELPER = `
  private fun ${HELPER_NAME}(intent: Intent?) {
    if (intent?.action != Intent.ACTION_SEND) return
    val text = intent.getStringExtra(Intent.EXTRA_TEXT)
    if (text.isNullOrBlank()) return
    intent.action = Intent.ACTION_VIEW
    intent.data = Uri.parse("tape://share?text=" + Uri.encode(text))
  }
`

const ON_NEW_INTENT_FUNCTION = `
  override fun onNewIntent(intent: Intent) {
    ${HELPER_NAME}(intent)
    super.onNewIntent(intent)
  }
`

function fail(anchor) {
  throw new Error(`with-share-intent: could not find ${anchor} in MainActivity.kt`)
}

function addImport(contents, name) {
  if (contents.includes(`import ${name}\n`)) {
    return contents
  }
  const anchor = /^package [\w.]+;?\n/m
  if (!anchor.test(contents)) {
    fail('the package line')
  }
  return contents.replace(anchor, (line) => `${line}import ${name}\n`)
}

function patchMainActivity(contents) {
  if (contents.includes(`fun ${HELPER_NAME}(`)) {
    return contents
  }
  let result = addImport(addImport(contents, 'android.net.Uri'), 'android.content.Intent')
  if (!ON_CREATE.test(result)) {
    fail('onCreate(savedInstanceState: Bundle?)')
  }
  result = result.replace(ON_CREATE, (line) => `${line}    ${HELPER_NAME}(intent)\n`)
  const hasOnNewIntent = ON_NEW_INTENT.test(result)
  if (hasOnNewIntent) {
    result = result.replace(ON_NEW_INTENT, (line) => `${line}    ${HELPER_NAME}(intent)\n`)
  }
  const classEnd = result.lastIndexOf('}')
  if (classEnd === -1) {
    fail('the closing brace of the class')
  }
  const added = hasOnNewIntent ? HELPER : ON_NEW_INTENT_FUNCTION + HELPER
  return result.slice(0, classEnd).trimEnd() + '\n' + added + result.slice(classEnd)
}

function addShareIntentFilter(manifest) {
  const activity = AndroidConfig.Manifest.getMainActivityOrThrow(manifest)
  const filters = activity['intent-filter'] ?? []
  const hasSend = filters.some((filter) => filter.action?.some((action) => action.$['android:name'] === SEND_ACTION))
  if (hasSend) {
    return manifest
  }
  activity['intent-filter'] = [
    ...filters,
    {
      action: [{ $: { 'android:name': SEND_ACTION } }],
      category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
      data: [{ $: { 'android:mimeType': 'text/plain' } }],
    },
  ]
  return manifest
}

function withShareIntent(config) {
  config = withAndroidManifest(config, (mod) => {
    mod.modResults = addShareIntentFilter(mod.modResults)
    return mod
  })
  return withMainActivity(config, (mod) => {
    if (mod.modResults.language !== 'kt') {
      throw new Error('with-share-intent: MainActivity must be Kotlin')
    }
    mod.modResults.contents = patchMainActivity(mod.modResults.contents)
    return mod
  })
}

module.exports = withShareIntent
module.exports.patchMainActivity = patchMainActivity
module.exports.addShareIntentFilter = addShareIntentFilter
