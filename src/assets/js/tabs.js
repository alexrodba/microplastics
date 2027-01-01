const tabs = [...document.querySelectorAll('[role="tab"]')];

const selectTab = (selectedTab) => {
  for (const tab of tabs) {
    const isSelected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
  }
};

const targetIndex = (key, index) => {
  switch (key) {
    case 'ArrowRight': return (index + 1) % tabs.length;
    case 'ArrowLeft': return (index - 1 + tabs.length) % tabs.length;
    case 'Home': return 0;
    case 'End': return tabs.length - 1;
    default: return null;
  }
};

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    // Alt or Cmd with an arrow is the browser's own shortcut for Back and Forward.
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = targetIndex(e.key, index);
    if (target === null) return;
    e.preventDefault();
    selectTab(tabs[target]);
    tabs[target].focus();
  });
});
