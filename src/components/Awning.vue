<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
/** Le store jaune et blanc de GDSolutions. Il se déroule en arrivant à l'écran. */
const el = ref<HTMLElement>()
const open = ref(false)
let watcher: IntersectionObserver | undefined
onMounted(() => {
  watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { open.value = true; watcher?.disconnect() } }, { rootMargin: '0px 0px -22% 0px' })
  watcher.observe(el.value!)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <div ref="el" class="awning" :class="{ open }" aria-hidden="true"><i v-for="n in 17" :key="n" :style="{ '--k': Math.abs(n - 9) }"></i></div>
</template>

<style scoped>
.awning { display: flex; height: clamp(92px, 12vw, 190px); overflow-x: clip; overflow-y: visible }
i { position: relative; flex: 1; margin-right: -1px; background: #fff; border-radius: 0 0 99px 99px; transform-origin: 0 0; transform: scaleY(.06); transition: transform .9s calc(var(--k) * 34ms) cubic-bezier(.3, 1.35, .5, 1); box-shadow: 0 16px 0 #0a3a3073 }
i:nth-child(odd) { background: #ffc83d }
.open i { transform: none }
@media (max-width: 860px) { i:nth-child(n + 10) { display: none } i { box-shadow: 0 10px 0 #0a3a3073 } }
</style>
