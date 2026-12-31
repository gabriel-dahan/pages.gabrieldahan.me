<script setup lang="ts">
/** L'enseigne pendue à ses deux cordes. Elle se balance en arrivant, et quand on la touche. */
</script>

<template>
  <div class="hang"><div class="swing"><svg viewBox="0 0 200 90" aria-hidden="true"><path d="M30 90 100 6l70 84" fill="none" stroke="#fff" stroke-width="4" /><circle cx="100" cy="8" r="7" fill="#fff" /></svg><div class="board"><slot /></div></div></div>
</template>

<style scoped>
.hang { font-family: Gabarito, sans-serif; width: max-content; max-width: 100% }
.swing { transform-origin: 50% 0; rotate: -4deg; animation: swing 3.6s cubic-bezier(.35, 0, .5, 1) both; animation-timeline: auto }
.hang:hover .swing { animation: nudge 2.4s cubic-bezier(.35, 0, .5, 1) }
svg { display: block; width: 100%; height: clamp(60px, 7vw, 100px); margin-bottom: -20px; position: relative; z-index: 1 }
.board { background: #fff; color: #0b5b49; padding: 26px 40px 30px; border-radius: 22px; box-shadow: inset 0 0 0 8px #fff, inset 0 0 0 11px #0b5b49, 10px 12px 0 #0a3a3073; font-weight: 800; font-size: clamp(38px, 5vw, 76px); line-height: 1; letter-spacing: -.02em; text-align: center }
@keyframes swing { 0% { rotate: 14deg } 20% { rotate: -13deg } 40% { rotate: 6deg } 60% { rotate: -8deg } 80% { rotate: -2.5deg } 100% { rotate: -4deg } }
@keyframes nudge { 0% { rotate: -4deg } 20% { rotate: 5deg } 45% { rotate: -9deg } 70% { rotate: -1.5deg } 100% { rotate: -4deg } }
</style>
