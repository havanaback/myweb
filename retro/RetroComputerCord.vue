<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { mount, type RetroComputerCordOptions, type RetroComputerCordInstance } from './motion-runtime'
const props = withDefaults(defineProps<RetroComputerCordOptions>(), { reducedMotion: undefined })
const el = ref<HTMLDivElement>()
let stage: RetroComputerCordInstance | undefined
onMounted(() => { stage = mount(el.value!, props) })
watch(() => [props.height, props.reducedMotion], () => stage?.update({...props}))
onBeforeUnmount(() => stage?.destroy())
</script>
<template><div ref="el"></div></template>
