// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Kong Insomnia Developer Workshop',
  tagline: 'API design, testing, Inso CLI, mocking, and secrets',
  favicon: 'img/favicon.png',

  url: 'https://great-stone-kong.github.io',
  baseUrl: '/kong-insomnia-dev-workshop/',

  organizationName: 'Great-Stone-Kong',
  projectName: 'kong-insomnia-dev-workshop',
  deploymentBranch: 'gh-pages',
  trailingSlash: true,

  onBrokenLinks: 'warn',

  markdown: {
    format: 'md',
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
      // Screenshot PNGs are filled by later content workers; keep markdown slots.
      onBrokenMarkdownImages: 'warn',
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'en'],
    localeConfigs: {
      ko: {label: '한국어', direction: 'ltr', htmlLang: 'ko'},
      en: {label: 'English', direction: 'ltr', htmlLang: 'en'},
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: 'docs',
          editUrl:
            'https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/website/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/kong-logomark.png',
      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'Kong Insomnia Developer Workshop',
        logo: {
          alt: 'Kong',
          src: 'img/kong-logomark.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'workshopSidebar',
            position: 'left',
            label: '실습',
          },
          {
            type: 'localeDropdown',
            position: 'right',
          },
          {
            href: 'https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {label: '소개', to: '/docs/intro'},
              {label: 'Module 01', to: '/docs/module-01-introduction'},
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop',
              },
              {
                label: 'Labs',
                href: 'https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/labs',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Great-Stone-Kong. Built with Docusaurus.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['bash', 'json', 'yaml'],
      },
    }),
};

export default config;
