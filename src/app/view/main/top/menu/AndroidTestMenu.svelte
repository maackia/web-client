<script lang="ts">
  import { onMount } from 'svelte';
  import DefaultMenuItem from './DefaultSettingMenuItem.svelte';

  const releases = 'https://github.com/Kandelion/mycast-android-releases/releases/latest';
  let android = false;
  let panel: HTMLDialogElement;
  onMount(() => {
    android = /Android/i.test(navigator.userAgent);
  });
</script>

{#if android}
  <DefaultMenuItem name="Android 앱 다운로드" icon="fas fa-mobile" menuClick={() => panel.showModal()} />
  <dialog bind:this={panel} aria-labelledby="android-test-title">
    <h3 id="android-test-title">MyCast Android</h3>
    <p>Android 8 이상에서 설치할 수 있습니다. Google 계정이나 테스트 그룹 가입은 필요 없습니다.</p>
    <a href={releases + '/download/MyCast.apk'} target="_blank" rel="noopener noreferrer">최신 APK 다운로드</a>
    <p>다운로드한 MyCast.apk를 열고 설치하세요. Android에서 요청하면 이번에 사용한 브라우저나 파일 관리자의 설치를 허용하세요. 설치 후에는 해당 권한을 다시 꺼도 됩니다.</p>
    <p>자동 업데이트는 앱 설정 → 앱 정보에서 켤 수 있습니다. MyCast 설치 권한은 별도로 허용해 주세요. 기기에 따라 설치 확인이 필요합니다.</p>
    <p>개발용 앱과 서명이 다르면 덮어쓸 수 없습니다. 기존 앱을 삭제하면 기기에 저장된 설정과 로그인 정보가 사라집니다.</p>
    <a class="notes" href={releases} target="_blank" rel="noopener noreferrer">버전 및 변경 내역 보기</a>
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
  .notes { background: transparent; color: inherit; text-decoration: underline; }
  button { background: transparent; color: inherit; border: 1px solid currentColor; }
</style>
