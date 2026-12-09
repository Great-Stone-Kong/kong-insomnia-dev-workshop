import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig, i18n} = useDocusaurusContext();
  const isKo = i18n.currentLocale === 'ko';
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link className="button button--secondary button--lg" to="/docs/intro">
            {isKo ? '실습 시작하기' : 'Start the workshop'}
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig, i18n} = useDocusaurusContext();
  const isKo = i18n.currentLocale === 'ko';
  return (
    <Layout
      title={isKo ? '홈' : 'Home'}
      description={siteConfig.tagline}>
      <HomepageHeader />
      <main>
        <section className={styles.features}>
          <div className="container">
            <p>
              {isKo
                ? 'Kong Insomnia 13.5.0으로 API 설계·테스트·자동화·모킹·시크릿 협업을 실습합니다. accounts-service와 transactions-service 랩을 사용합니다.'
                : 'Practice API design, testing, automation, mocking, and secrets collaboration with Kong Insomnia 13.5.0 against the accounts-service and transactions-service labs.'}
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
