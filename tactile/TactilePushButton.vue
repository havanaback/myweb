<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { mount, type TactilePushButtonOptions, type TactilePushButtonInstance } from './motion-runtime'
const props = withDefaults(defineProps<TactilePushButtonOptions>(), { reducedMotion: undefined })
const el = ref<HTMLDivElement>()
let stage: TactilePushButtonInstance | undefined
onMounted(() => { stage = mount(el.value!, props) })
watch(() => [props.height, props.reducedMotion, props.label, props.onPress], () => stage?.update({...props}))
onBeforeUnmount(() => stage?.destroy())
</script>
<template><div ref="el"></div></template>
