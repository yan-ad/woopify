<script lang="ts">
  import Select from '../../src/lib/components/forms/Select.svelte';
  let values = $state(['a']);
</script>

<form aria-label="Services form">
  <Select
    label="Services"
    name="service"
    multiple
    bind:values
    options={[
      { value: 'a', label: 'Alpha' },
      { value: 'c', label: 'Charlie' },
    ]}
  />
  <button type="reset">Reset services</button>
</form>
