<script lang="ts">
  import { AppRoot, Button, Menu, Popover } from '../../src/lib';
</script>

<AppRoot title="Header menu">
  {#snippet actions()}
    <div>
      <Button commandFor="header-menu">Actions</Button>
      <Menu id="header-menu"
        ><Button icon="edit">Edit product</Button><Button>Duplicate product</Button></Menu
      >
      <Popover id="header-popover"><Button>Popover action</Button></Popover>
    </div>
  {/snippet}
  {#snippet moreActions()}<Button>More action</Button>{/snippet}
</AppRoot>
