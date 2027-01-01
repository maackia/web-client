<script lang="ts">
  import { onMount } from 'svelte';
  export let chat = false;
  let active = false;
  let banner = false;
  function stop() { active = false; }
  export function play() {
    if (active || document.hidden || (chat && document.querySelector('.year-full'))) return;
    if (!chat) window.dispatchEvent(new Event('year-stop-chat'));
    active = true;
  }
  function animate(canvas: HTMLCanvasElement) {
    let disposed = false;
    let cancel: (() => void) | undefined;
    import('./fireworks').then(({run}) => {
      if (!disposed && !document.hidden) cancel = run(canvas,chat,stop);
      else stop();
    }).catch(stop);
    return { destroy() { disposed = true; cancel?.(); } };
  }
  function close() {
    banner = false;
    try { localStorage.setItem('year27closed','1'); } catch {}
  }
  onMount(() => {
    if (chat) {
      window.addEventListener('year-stop-chat',stop);
      return () => window.removeEventListener('year-stop-chat',stop);
    }
    const day = new Date();
    if (day.getFullYear()===2027 && day.getMonth()===0 && day.getDate()<=7 && !document.hidden) {
      try {
        banner = !localStorage.getItem('year27closed');
        if (localStorage.getItem('year27day') !== day.toDateString()) {
          play();
          localStorage.setItem('year27day',day.toDateString());
        }
      } catch { play(); }
    }
    function key(e:KeyboardEvent) {
      if (e.key==='F8' && !e.repeat) { e.preventDefault(); play(); }
      if (e.key==='Escape') stop();
    }
    window.addEventListener('keydown',key);
    window.addEventListener('pointerdown',stop);
    return () => {
      window.removeEventListener('keydown',key);
      window.removeEventListener('pointerdown',stop);
    };
  });
</script>
{#if active}
  <canvas use:animate class:year-full={!chat} aria-hidden="true"></canvas>
{:else if banner}
  <div class="year-banner">
    <button on:click={play}>✦ 새해 애니메이션 다시 보기 · F8</button>
    <button aria-label="안내 닫기" on:click={close}>✕</button>
  </div>
{/if}
<style>
  canvas { position:absolute; inset:0; width:100%; height:100%; opacity:.38; pointer-events:none; }
  canvas.year-full { position:fixed; opacity:1; z-index:99999; }
  .year-banner { position:fixed; top:5px; left:50%; transform:translateX(-50%); background:#38182f; border-radius:18px; z-index:1000; white-space:nowrap; }
  button { color:#ffdc9d; background:transparent; border:none; cursor:pointer; padding:7px; font-size:12px; }
  @media(max-width:650px) { .year-banner { top:46px; } }
</style>
