<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {lifecycle} from './motion-runtime'
import type {Options} from './GitHubCatEngine.js'
const props=defineProps<{options?:Options}>()
const node=ref<HTMLDivElement>()
const api=lifecycle()
onMounted(()=>api.mount(node.value!,props.options??{}))
watch(()=>props.options,o=>api.update(o??{}),{deep:true})
onBeforeUnmount(api.destroy)
</script>
<template><div ref="node"></div></template>
