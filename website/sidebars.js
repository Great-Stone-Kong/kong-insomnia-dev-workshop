// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  workshopSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Modules',
      collapsed: false,
      items: [
        'module-01-introduction/index',
        'module-02-project-setup-git/index',
        'module-03-api-design/index',
        'module-04-collections-scripting/index',
        'module-05-testing/index',
        'module-06-spectral-linting/index',
        'module-07-inso-cicd/index',
        'module-08-mocking/index',
        'module-09-secrets-collaboration/index',
      ],
    },
  ],
};

export default sidebars;
