<script setup lang="ts">
import {
  FormButton,
  FormNumber,
  FormSelect,
  FormSwitch,
} from '@zairakai/vue-components'
import { computed, ref, watch } from 'vue'
import { LANGUAGES, languageOf } from '../../locales/languages'
import { api } from '../../shared/browser'
import { resolveLocale, t } from '../../shared/i18n'
import { translationFileUrl, translationReportUrl } from '../../shared/links'
import {
  DEFAULT_SETTINGS,
  NUDGE_PX,
  RESTORE_DELAY_MS,
  clampNumber,
} from '../../shared/settings'
import { useSettingsStore } from '../../stores/settings'

const settings = useSettingsStore()
const status = ref('')

// The list of the languages: each is named in its own language, whatever the language of the page.
const languages = computed(() => ({
  auto: t('options.languageAuto'),
  ...Object.fromEntries(
    LANGUAGES.map((language) => [language.code, language.name]),
  ),
}))

// The language in use, when nobody who speaks it has checked the texts yet.
const unreviewed = computed(() => {
  const language = languageOf(
    resolveLocale(settings.locale, api.i18n.getUILanguage()),
  )

  return language && !language.reviewed ? language : null
})

// What is typed in a number field is kept apart until the field is left: a value on its way (a "1" before the "15")
// must not be held to the bounds, and written, while it is typed.
const nudgePx = ref(String(settings.nudgePx))
const restoreDelayMs = ref(String(settings.restoreDelayMs))

watch(
  () => [settings.nudgePx, settings.restoreDelayMs],
  () => {
    nudgePx.value = String(settings.nudgePx)
    restoreDelayMs.value = String(settings.restoreDelayMs)
  },
)

function commit(): void {
  settings.nudgePx = clampNumber(
    nudgePx.value,
    NUDGE_PX,
    DEFAULT_SETTINGS.nudgePx,
  )

  settings.restoreDelayMs = clampNumber(
    restoreDelayMs.value,
    RESTORE_DELAY_MS,
    DEFAULT_SETTINGS.restoreDelayMs,
  )

  nudgePx.value = String(settings.nudgePx)
  restoreDelayMs.value = String(settings.restoreDelayMs)
}

function reset(): void {
  settings.enabled = DEFAULT_SETTINGS.enabled
  settings.nudgePx = DEFAULT_SETTINGS.nudgePx
  settings.restoreDelayMs = DEFAULT_SETTINGS.restoreDelayMs
}

// The change is written by the store; the page only says it, for a screen reader.
watch(
  () => [settings.enabled, settings.nudgePx, settings.restoreDelayMs],
  () => {
    status.value = t('options.saved')
  },
)
</script>

<template>
  <h2>{{ t('options.title') }}</h2>
  <div class="setting">
    <FormSwitch
      v-model="settings.enabled"
      name="enabled"
      :label="t('options.enabled')"
    />
    <p class="hint">{{ t('options.enabledHelp') }}</p>
  </div>
  <div class="setting">
    <FormSelect
      v-model="settings.locale"
      id="locale"
      name="locale"
      :label="t('options.language')"
      :options="languages"
    />
    <p v-if="unreviewed" id="language-unreviewed" class="hint">
      {{ t('options.languageUnreviewed') }}
      <a
        :href="translationReportUrl(unreviewed.code)"
        target="_blank"
        rel="noopener"
        >{{ t('options.languageReport') }}</a
      >
      ·
      <a
        :href="translationFileUrl(unreviewed.code)"
        target="_blank"
        rel="noopener"
        >{{ t('options.languageEdit') }}</a
      >
    </p>
  </div>
  <div class="setting">
    <FormNumber
      v-model="nudgePx"
      id="nudgePx"
      name="nudgePx"
      :label="t('options.nudgePx')"
      :min="String(NUDGE_PX.min)"
      :max="String(NUDGE_PX.max)"
      @change="commit"
    />
    <p class="hint">{{ t('options.nudgePxHelp') }}</p>
  </div>
  <div class="setting">
    <FormNumber
      v-model="restoreDelayMs"
      id="restoreDelayMs"
      name="restoreDelayMs"
      :label="t('options.restoreDelayMs')"
      :min="String(RESTORE_DELAY_MS.min)"
      :max="String(RESTORE_DELAY_MS.max)"
      step="10"
      @change="commit"
    />
    <p class="hint">{{ t('options.restoreDelayMsHelp') }}</p>
  </div>
  <div class="actions">
    <FormButton type="button" @click="reset">{{
      t('options.reset')
    }}</FormButton>
  </div>
  <!-- Read by a screen reader when a setting is saved. -->
  <p class="visually-hidden" role="status" aria-live="polite">{{ status }}</p>
</template>
