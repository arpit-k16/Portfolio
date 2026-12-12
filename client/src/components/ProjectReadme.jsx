import Markdown, { defaultUrlTransform } from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

const readmes = import.meta.glob('../project-readmes/*.md', { eager: true, query: '?raw', import: 'default' });

const repositories = {
  'paytm-payments-analytics': 'paytm-payments-analytics',
  'emirates-airline-analytics': 'emirates-airline-analytics',
  'amazon-ecommerce': 'Amazon-E-Commerce-Business-Performance-Analysis',
  aerotwin: 'aerotwin-engine-rul-prediction',
  'airline-loyalty': 'Optimizing-Airline-Loyalty-Retention-Using-Customer-Analytics-ML',
  'ipl-rcb': 'IPL-Sports-Analytics-Auction-Strategy',
  bheedmitra: 'BheedMitra-Delhi-Metro-Crowd-Management-System',
  'british-airways': 'British-Airways-Data-Science-Job-Simulation',
  'inventory-sql': 'Summer-Analytics-Project-2025-CA-IIT-GUWAHATI',
};

const sources = {
  'british-airways': [
    {
      file: 'british-airways-lounges',
      path: 'Task One: Modeling lounge eligibility at Heathrow Terminal 3/README.md',
      label: 'View lounge eligibility README on GitHub',
    },
    {
      file: 'british-airways-booking',
      path: 'Task Two: Predicting customer buying behaviour/README.md',
      label: 'View booking prediction README on GitHub',
    },
  ],
  'ipl-rcb': [{ file: 'ipl-rcb', path: 'IPL.sql', label: 'View SQL on GitHub' }],
};

const markdownComponents = {
  h1: ({ node, ...props }) => <h3 {...props} />,
  h2: ({ node, ...props }) => <h4 {...props} />,
  h3: ({ node, ...props }) => <h5 {...props} />,
  h4: ({ node, ...props }) => <h6 {...props} />,
  h5: ({ node, ...props }) => <h6 {...props} />,
  img: ({ node, ...props }) => <img loading="lazy" decoding="async" {...props} />,
  table: ({ node, ...props }) => (
    <div className="readme-table" role="region" aria-label="Project data table" tabIndex={0}>
      <table {...props} />
    </div>
  ),
};

function Readme({ repository, file, path = 'README.md', label = 'View README on GitHub' }) {
  const markdown = readmes[`../project-readmes/${file}.md`];
  const prefix = `readme-${file}-`;
  const github = `https://github.com/arpit-k16/${repository}`;
  const raw = `https://raw.githubusercontent.com/arpit-k16/${repository}`;
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const source = `${github}/blob/main/${encodedPath}`;

  function resolveUrl(url, key) {
    const safe = defaultUrlTransform(url);
    if (!safe || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safe)) return safe;
    if (safe.startsWith('#')) return `#${prefix}${safe.slice(1)}`;
    const base = key === 'src' ? raw : github;
    const view = key === 'src' ? '' : /\.[^/]+$/.test(safe.split(/[?#]/, 1)[0]) ? '/blob' : '/tree';
    const context = safe.startsWith('/') ? '' : encodedPath;
    return new URL(safe.replace(/^\//, ''), `${base}${view}/main/${context}`).href;
  }

  return (
    <div className="project-readme">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSlug, { prefix }]]}
        components={markdownComponents}
        urlTransform={resolveUrl}
      >
        {markdown}
      </Markdown>
      <a className="readme-source" href={source} target="_blank" rel="noopener">{label}</a>
    </div>
  );
}

export default function ProjectReadme({ slug }) {
  const repository = repositories[slug];
  if (!repository) return null;

  return (
    <section className="project-docs" aria-labelledby="project-docs-title">
      <h2 id="project-docs-title">Project documentation</h2>
      {(sources[slug] || [{ file: slug }]).map((source) => (
        <Readme key={source.file} repository={repository} {...source} />
      ))}
    </section>
  );
}
