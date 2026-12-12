// Used only by scripts/prerender.mjs: renders one route to HTML and returns the
// metadata the page declared with <Meta>.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App.jsx'
import { HeadContext } from './lib/head.jsx'
export { allRoutes } from './routes.js'
export { headToHtml } from './lib/head.jsx'

export function render(url) {
  const collector = { head: null }
  const html = renderToString(
    <HeadContext.Provider value={collector}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </HeadContext.Provider>,
  )
  return { html, head: collector.head }
}
