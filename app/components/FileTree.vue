<script setup lang="ts">
// Folders and files, as an editor shows them. A folder folds with a click.
defineProps<{ nodes: TreeNode[] }>()
</script>

<template>
  <ul class="tree">
    <li v-for="node in nodes" :key="node.name">
      <details v-if="node.children.length" open>
        <summary>
          <UIcon name="i-lucide-chevron-right" class="turn" /><UIcon name="i-lucide-folder" class="folder shut" /><UIcon
            name="i-lucide-folder-open"
            class="folder wide"
          />{{ node.name }}
        </summary>
        <FileTree :nodes="node.children" />
      </details>
      <span v-else
        ><UIcon v-if="node.folder" name="i-lucide-folder" class="folder" /><img
          v-else-if="fileIcon(node.name).logo"
          :src="fileIcon(node.name).logo"
          alt=""
          width="18"
          height="18"
          loading="lazy"
        /><UIcon v-else :name="fileIcon(node.name).icon!" class="file" />{{ node.name }}</span
      >
    </li>
  </ul>
</template>

<style scoped>
.tree {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.9375rem;
  font-weight: 540;
  color: var(--ui-text-highlighted);
}
.tree .tree {
  margin-left: 1.05rem;
  padding-left: 0.85rem;
  border-left: 1.5px solid var(--ui-border-accented);
}
li {
  margin: 0;
  padding: 0;
}
summary,
li > span {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  max-width: 100%;
  padding: 0.28rem 0.7rem 0.28rem 0.4rem;
  border-radius: 99px;
  overflow-wrap: anywhere;
}
li > span {
  padding-left: 1.75rem;
}
.tree .tree li > span {
  padding-left: 0.4rem;
}
summary {
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary:hover {
  background: color-mix(in oklab, var(--ui-text-highlighted) 7%, transparent);
}
summary:focus-visible {
  outline: 2px solid var(--ui-primary);
}
.turn {
  flex: none;
  width: 0.85rem;
  height: 0.85rem;
  color: var(--ui-text-muted);
  transition: rotate 0.2s;
}
[open] > summary > .turn {
  rotate: 90deg;
}
.folder,
.file,
img {
  flex: none;
  width: 1.15rem;
  height: 1.15rem;
  margin: 0;
  object-fit: contain;
}
img {
  scale: 1.3;
}
.folder {
  color: var(--person);
}
.file {
  color: var(--ui-text-muted);
}
details:not([open]) > summary > .wide,
[open] > summary > .shut {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .turn {
    transition: none;
  }
}
</style>
