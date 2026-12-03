<template>
  <span class="typewriter">
    <span class="typewriter__text">{{ text }}</span>
    <span class="typewriter__cursor" aria-hidden="true"></span>
  </span>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  /** 循环打出的关键词数组 */
  words: { type: Array, required: true },
  /** 每字打出速度(ms) */
  typeSpeed: { type: Number, default: 110 },
  /** 每字删除速度(ms) */
  deleteSpeed: { type: Number, default: 55 },
  /** 打完后停留时长(ms) */
  holdTime: { type: Number, default: 1500 },
  /** 切换词之间的空档(ms) */
  gapTime: { type: Number, default: 280 }
})

const text = ref('')

let wordIndex = 0
let charIndex = 0
let deleting = false
let timer = null

function preferReduced() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function schedule(fn, ms) {
  timer = setTimeout(fn, ms)
}

function tick() {
  const word = props.words[wordIndex] || ''

  if (!deleting) {
    charIndex += 1
    text.value = word.slice(0, charIndex)
    if (charIndex >= word.length) {
      // 打完，停留后开始删除
      deleting = true
      schedule(tick, props.holdTime)
      return
    }
    schedule(tick, props.typeSpeed)
    return
  }

  charIndex -= 1
  text.value = word.slice(0, charIndex)
  if (charIndex <= 0) {
    // 删完，切下一个词
    deleting = false
    wordIndex = (wordIndex + 1) % props.words.length
    schedule(tick, props.gapTime)
    return
  }
  schedule(tick, props.deleteSpeed)
}

onMounted(() => {
  // 降级：用户要求减少动效时，静态展示第一个关键词
  if (preferReduced()) {
    text.value = props.words[0] || ''
    return
  }
  schedule(tick, 320)
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.typewriter {
  display: inline-flex;
  align-items: center;
}

.typewriter__cursor {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 4px;
  border-radius: 1px;
  background: currentColor;
  animation: tw-blink 1.05s steps(1, end) infinite;
}

@keyframes tw-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typewriter__cursor {
    animation: none;
    opacity: 0.6;
  }
}
</style>
