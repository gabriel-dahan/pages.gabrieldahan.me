<script setup lang="ts">
import { RouterLink } from 'vue-router'

const experience = [
  {
    period: '05/2026 – 08/2026',
    title: 'Internship: Analytics Product Development',
    place: 'LiveRamp, Paris',
    details: 'Designed analytical product features and analyzed data on Google Cloud Platform (BigQuery) to unlock data value at scale.',
  },
]

const hackathons = [
  {
    period: '11/2026',
    title: 'Night Shift',
    place: 'ENSAI × EjC, Rennes',
    award: '2nd place',
    details: 'Lumy, an AI agent any school can install, built in a team of five.',
  },
  {
    period: '11/2026',
    title: 'European AI Championship',
    place: 'Meta × CISPA, Paris',
    details: 'Trustworthy ML in a team (PyTorch, A100 GPUs): watermark localization, LLM equality testing, unlearning.',
  },
  {
    period: '10/2026',
    title: 'Build Challenge 2',
    place: 'Apple × MWM × Unaite × Cmd+F',
    details: 'Jefe, a gamified cooking app.',
  },
]

const education = [
  {
    period: '2025 – 12/2028',
    title: 'Engineering degree (MSc in Data Science equivalent)',
    place: 'ENSAI, Rennes',
    details: "Statistics and data science, accredited by the Commission des Titres d'Ingénieur (CTI). Expected in 2028.",
  },
  {
    period: '2025 – 2026',
    title: 'BSc in Mathematics',
    place: 'University of Rennes I',
    details: 'Specialization: mathematics and interactions (180 ECTS credits).',
  },
  {
    period: '2023 – 2025',
    title: 'Preparatory Classes for Grandes Écoles (CPGE)',
    place: 'Lycée Charlemagne, Paris',
    details: 'Intensive preparation in mathematics and computer science.',
  },
]

const sections = [
  { command: 'cat ./experience', entries: experience },
  { command: 'ls ./hackathons', entries: hackathons },
  { command: 'cat ./education', entries: education },
]

const skills = [
  {
    name: 'programming',
    items: ['Python', 'NumPy', 'pandas', 'scikit-learn', 'Matplotlib', 'Flask', 'SQLAlchemy', 'psycopg2', 'JavaScript', 'TypeScript', 'NodeJS', 'Express', 'VueJS', 'REST APIs', 'HTML/CSS', 'OCaml', 'Git'],
  },
  {
    name: 'data, cloud & dbms',
    items: ['R', 'SQL', 'Google Cloud (GCP)', 'BigQuery', 'Cloudflare', 'Metabase', 'PostgreSQL', 'SQLite'],
  },
  {
    name: 'scientific publishing',
    items: ['LaTeX', 'Markdown', 'Quarto', 'Jupyter'],
  },
]

const languages = [
  { name: 'French', level: 'native' },
  { name: 'English', level: 'C1' },
  { name: 'Spanish', level: 'intermediate' },
  { name: 'Japanese', level: 'beginner' },
]
</script>

<template>
  <div class="w-full flex flex-col gap-8 term-fade-in font-mono">
    <section v-for="section in sections" :key="section.command">
      <h1 class="app__subtitle">
        <span class="term-dim">$</span> {{ section.command }}
      </h1>
      <ol class="term-frame space-y-5">
        <li
          v-for="entry in section.entries"
          :key="entry.title"
          class="grid grid-cols-1 md:grid-cols-[11rem_1fr] gap-x-6 gap-y-1"
        >
          <p class="term-dim text-sm md:pt-0.5">{{ entry.period }}</p>
          <div class="min-w-0">
            <h2 class="font-semibold term-bright">
              {{ entry.title }}
              <span v-if="'award' in entry" class="term-tag">[{{ entry.award }}]</span>
            </h2>
            <p class="term-dim text-sm">{{ entry.place }}</p>
            <p class="text-sm leading-relaxed mt-1">{{ entry.details }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section>
      <h1 class="app__subtitle">
        <span class="term-dim">$</span> ls ./skills
      </h1>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div v-for="group in skills" :key="group.name" class="term-card" :data-title="group.name">
          <div class="flex flex-wrap gap-1">
            <span v-for="item in group.items" :key="item" class="term-tag">[{{ item }}]</span>
          </div>
        </div>
        <div class="term-card" data-title="languages">
          <ul class="space-y-1 text-sm">
            <li v-for="lang in languages" :key="lang.name" class="flex justify-between gap-3">
              <span>{{ lang.name }}</span>
              <span class="term-dim">{{ lang.level }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <p class="text-sm">
      <span class="term-dim">$</span>
      <RouterLink to="/resume" class="term-link ml-2">open ./resume.pdf</RouterLink>
      <span class="term-dim mx-2">|</span>
      <RouterLink to="/projects" class="term-link">cd ./projects</RouterLink>
    </p>
  </div>
</template>
