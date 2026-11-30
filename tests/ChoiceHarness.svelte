<script lang="ts">
  import { Choice, ChoiceList } from '../src/lib/index';
  let { multiple = false, explicit = false }: { multiple?: boolean; explicit?: boolean } = $props();
</script>

<form>
  <ChoiceList label="Delivery" {multiple} values={explicit ? ['express'] : []}>
    <Choice value="standard" defaultSelected>Standard</Choice>
    <Choice value="express">Express</Choice>
  </ChoiceList>
  <button type="reset">Reset</button>
</form>
