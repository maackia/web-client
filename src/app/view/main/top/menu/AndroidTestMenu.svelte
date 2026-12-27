<script lang="ts">
  import { onMount } from 'svelte';
  import DefaultMenuItem from './DefaultSettingMenuItem.svelte';

  // Keep the installation link hidden until the closed track is available.
  const groupUrl = 'https://groups.google.com/g/mycast-android-testers';
  const playUrl: string = '';
  let android = false;
  let panel: HTMLDialogElement;
  onMount(() => {
    android = /Android/i.test(navigator.userAgent);
  });
</script>

{#if android}
  <DefaultMenuItem name="Android 앱 테스트" icon="fas fa-mobile" menuClick={() => panel.showModal()} />
  <dialog bind:this={panel} aria-labelledby="android-test-title">
    <h3 id="android-test-title">MyCast Android 비공개 테스트</h3>
    <p>두 단계에서 Play 스토어와 같은 Google 계정을 선택하세요.</p>
    <a href={groupUrl} target="_blank" rel="noopener noreferrer">1. Google 그룹 가입</a>
    <p>그룹에서 ‘그룹 가입’을 누른 뒤 이 화면으로 돌아오세요. 관리자 승인은 필요 없으며 그룹 소유자는 이메일을 볼 수 있습니다.</p>
    {#if playUrl}
      <a href={playUrl} target="_blank" rel="noopener noreferrer">2. 테스트 참여 및 설치</a>
      <p>이미 가입했다면 2단계부터 진행하세요. 참여할 수 없다면 계정을 확인하고 잠시 후 다시 시도하세요.</p>
    {:else}
      <p>2. Google Play 배포 준비 중입니다. 테스트가 열리면 여기에서 설치할 수 있습니다.</p>
    {/if}
    <form method="dialog"><button>닫기</button></form>
  </dialog>
{/if}

<style>
  dialog {
    box-sizing: border-box;
    width: min(92vw, 26rem);
    max-height: 85vh;
    margin: auto;
    border: 0;
    border-radius: 14px;
    padding: 20px;
    color: var(--primary-foreground-color);
    background: var(--primary-background-color, #24262e);
    text-align: left;
    white-space: normal;
  }
  dialog::backdrop { background: rgb(0 0 0 / 60%); }
  h3 { margin: 0; font-size: 18px; }
  p { margin: 14px 0; line-height: 1.55; font-size: 14px; word-break: keep-all; }
  a, button {
    display: block;
    width: 100%;
    box-sizing: border-box;
    padding: 12px;
    font: inherit;
    text-align: center;
    text-decoration: none;
    border-radius: 8px;
    background: #b62155;
    color: white;
    border: 0;
  }
  button { background: transparent; color: inherit; border: 1px solid currentColor; }
</style>
