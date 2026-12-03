# PinInput

A single native input with segmented visual slots, inspired by shadcn-svelte's Input OTP. No additional runtime dependency or bundled icons/fonts.

```svelte
<script lang="ts">
  import { PinInput } from '@yan-ad/woopify';
  let code = $state('');
</script>

<PinInput label="Verification code" name="otp" bind:value={code} length={6} groupSize={3} />
<PinInput mode="pin" label="Security PIN" name="pin" length={4} groupSize={0} />
```

- `mode`: `otp` (default, visible, `autocomplete="one-time-code"`) or `pin` (masked, autocomplete off).
- `value` / `defaultValue`: string; bind value to read updates. Leading zeros are preserved.
- `length`: 1–32 slots, default 6. `groupSize`: slots per group, default 3; 0 disables separators.
- `gap`: `none` (default, joined slots) or `base` (8px between individually rounded slots). Group separators work in both modes.
- `masked`: overrides the mode's visual masking. `characterSet`: `numeric` or `alphanumeric`.
- Standard field props: label, details, error, required, disabled, readOnly, name, accessibilityLabel, labelAccessibilityVisibility, id, autocomplete.
- `oninput` and `onchange` receive events; `oncomplete(value)` fires when user input becomes a new complete code. It never auto-submits.
- Native keyboard editing, selection, OTP autofill, paste, form submission, validation and reset. Pasted spaces/hyphens are removed.

The UI does not verify, send, persist or log codes. Verify on the server with expiration and retry/rate limits. PIN masking is not encryption. SMS OTP is not phishing-resistant; prefer passkeys for primary authentication. WebOTP permission requests and auto-submit are intentionally not included.

Empty slots show a decorative outlined circle. As each slot fills, its circle slides upward and fades without moving the entered character; deleting the character restores it. Reduced-motion preferences disable the transition. Placeholder graphics remain hidden from assistive technology along with the visual slots.

In masked PIN/password mode, the same 10px outlined circle becomes solid when filled, without moving. Actual characters remain available only in the native password input, not the decorative slots. Visible OTP digits retain the upward placeholder exit animation.

For masked `mode="pin"`, the last directly typed character is revealed for 1 second, then becomes a filled circle. Typing another character conceals the previous one immediately; blur, deletion, reset, and paste also conceal it. Initial values, programmatic updates, and bulk/autofill input are not revealed. Visible OTP mode is unchanged.
