<script setup lang="ts">
const attended = 3
const podiums = 1
</script>

<template>
  <section class="term-card" data-title="hackathons">
    <p class="term-dim text-xs mb-3">$ hackathons</p>
    <div class="space-y-2 text-sm flex-grow">
      <p class="flex items-baseline justify-between gap-3">
        <span class="term-dim">attended</span>
        <span class="term-bright text-2xl tabular-nums font-semibold">{{ attended }}</span>
      </p>
      <p class="flex items-baseline justify-between gap-3">
        <span class="term-dim">podiums</span>
        <span class="term-bright text-2xl tabular-nums font-semibold">{{ podiums }}</span>
      </p>
    </div>
    <p class="term-muted text-xs mt-auto pt-3">
      2nd place @ Night Shift · still grinding<span class="cursor-blink" aria-hidden="true" />
    </p>
  </section>
</template>
