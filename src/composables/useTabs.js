import { reactive } from 'vue'

const tabs = reactive([])

export function useTabs() {
  function addTab(route) {
    if (!route.meta?.title) return
    const exists = tabs.some((tab) => tab.path === route.path)
    if (exists) return
    tabs.push({
      path: route.path,
      name: route.name,
      title: route.meta.title,
      icon: route.meta.icon || 'Menu',
      permission: route.meta.permission || '',
      affix: Boolean(route.meta.affix)
    })
  }

  function removeTab(path) {
    const index = tabs.findIndex((tab) => tab.path === path)
    if (index === -1) return -1
    tabs.splice(index, 1)
    return index
  }

  function closeOthers(path) {
    const keep = tabs.filter((tab) => tab.affix || tab.path === path)
    tabs.splice(0, tabs.length, ...keep)
  }

  function closeAll() {
    const affixTabs = tabs.filter((tab) => tab.affix)
    tabs.splice(0, tabs.length, ...affixTabs)
  }

  function resetTabs() {
    tabs.splice(0, tabs.length)
  }

  return { tabs, addTab, removeTab, closeOthers, closeAll, resetTabs }
}
