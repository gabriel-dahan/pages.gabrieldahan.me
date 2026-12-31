<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import type { Project } from '../shared/content'
import { PAGE_COLORS } from '../shared/meta'
import HomeIntro from '../components/HomeIntro.vue'
import ProjectStage from '../components/ProjectStage.vue'
import ProjectMatrix from '../components/ProjectMatrix.vue'
import HomeShop from '../components/HomeShop.vue'
import HomeHiring from '../components/HomeHiring.vue'
import LiveNow from '../components/LiveNow.vue'
import { featured, others } from '../lib/site'
import { useZones } from '../lib/zones'

const page = ref<HTMLElement>()
let project = 0
const looked = shallowRef<Project | null>(null)

const refresh = useZones(page, (zone) => {
  if (zone === 'intro') return PAGE_COLORS.intro
  if (zone === 'shop') return PAGE_COLORS.shop
  if (zone === 'hiring') return PAGE_COLORS.hiring
  if (zone === 'live') return PAGE_COLORS.live
  if (zone === 'more' && !looked.value) return PAGE_COLORS.table
  const p = zone === 'more' ? looked.value! : featured.value[project]
  return [p.color, p.ink]
})
</script>

<template>
  <div ref="page">
    <HomeIntro data-zone="intro" />
    <ProjectStage id="projets" data-zone="stage" @change="(i) => { project = i; refresh() }" />
    <section data-zone="more" class="wrap more">
      <ProjectMatrix :projects="[...featured, ...others]" @look="(p) => { looked = p; refresh() }" />
    </section>
    <HomeShop data-zone="shop" />
    <HomeHiring data-zone="hiring" />
    <LiveNow data-zone="live" />
  </div>
</template>

<style scoped>
.more { padding-block: clamp(70px, 9vw, 140px) clamp(90px, 11vw, 170px) }
</style>
