window.TOUCH_VOICE_ENABLED = localStorage.getItem('self_touch_voice') === '1';
function toggleTouchVoiceGuide() {
  window.TOUCH_VOICE_ENABLED = !window.TOUCH_VOICE_ENABLED;
  localStorage.setItem('self_touch_voice', window.TOUCH_VOICE_ENABLED ? '1' : '0');
  const msg = window.TOUCH_VOICE_ENABLED
    ? 'टच और बोलकर सुनें मोड चालू हो गया है। अब किसी भी बटन को छूने पर ऐप बोलकर बताएगा।'
    : 'टच वॉइस गाइड बंद कर दिया गया है।';
  alert('🔊 ' + msg);
  SelfCore.speak(msg);
}
document.addEventListener('click', e => {
  if (!window.TOUCH_VOICE_ENABLED) return;
  const btn = e.target.closest('button, a');
  if (btn && btn.innerText.trim()) SelfCore.speak(btn.innerText.trim());
});
