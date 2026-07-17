<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
const message = ref(''); let timer: number | undefined
function show(event: Event) { message.value = (event as CustomEvent<string>).detail; window.clearTimeout(timer); timer = window.setTimeout(() => { message.value = '' }, 3500) }
onMounted(() => window.addEventListener('http-error', show))
onBeforeUnmount(() => { window.removeEventListener('http-error', show); window.clearTimeout(timer) })
</script>
<template>
    <Transition name="notice">
        <div v-if="message" class="request-notice"><span>!</span>{{ message }}</div>
    </Transition>
</template>
