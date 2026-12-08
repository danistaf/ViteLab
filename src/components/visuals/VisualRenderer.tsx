import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import type { VisualId } from '../../engine/types'
import type { KnownVisualId } from './catalog'
import styles from './Visuals.module.css'

/** Carga un componente con nombre de un módulo de visuales (cada archivo es un fragmento aparte). */
function visual<M>(
  load: () => Promise<M>,
  pick: (m: M) => ComponentType,
): LazyExoticComponent<ComponentType> {
  return lazy(() => load().then((m) => ({ default: pick(m) })))
}

/**
 * Catálogo de visuales animadas. Una lección nombra su visual por id (Step.visual
 * o Demo 'visual'); añadir una visual nueva no obliga a tocar el motor de lecciones.
 * Cada visual se descarga la primera vez que aparece (como enseña la lección 23).
 */
const VISUALS: Record<KnownVisualId, LazyExoticComponent<ComponentType>> = {
  'startup-race': visual(
    () => import('./StartupRace'),
    (m) => m.StartupRace,
  ),
  'module-scale': visual(
    () => import('./ModuleScale'),
    (m) => m.ModuleScale,
  ),
  'hmr-vs-reload': visual(
    () => import('./HmrVsReload'),
    (m) => m.HmrVsReload,
  ),
  'env-check': visual(
    () => import('./EnvCheck'),
    (m) => m.EnvCheck,
  ),
  'scaffold-tree': visual(
    () => import('./ScaffoldTree'),
    (m) => m.ScaffoldTree,
  ),
  'folder-structure': visual(
    () => import('./FolderStructure'),
    (m) => m.FolderStructure,
  ),
  'path-resolver': visual(
    () => import('./PathResolver'),
    (m) => m.PathResolver,
  ),
  'network-panel': visual(
    () => import('./NetworkPanel'),
    (m) => m.NetworkPanel,
  ),
  'hash-playground': visual(
    () => import('./HashPlayground'),
    (m) => m.HashPlayground,
  ),
  'server-compare': visual(
    () => import('./ServerCompare'),
    (m) => m.ServerCompare,
  ),
  'git-areas': visual(
    () => import('./GitAreas'),
    (m) => m.GitAreas,
  ),
  'branch-flow': visual(
    () => import('./BranchFlow'),
    (m) => m.BranchFlow,
  ),
  'commit-classifier': visual(
    () => import('./CommitClassifier'),
    (m) => m.CommitClassifier,
  ),
  'deploy-upload': visual(
    () => import('./DeployUpload'),
    (m) => m.DeployUpload,
  ),
  'pages-base': visual(
    () => import('./PagesBase'),
    (m) => m.PagesBase,
  ),
  'postcss-pipeline': visual(
    () => import('./CssVisuals'),
    (m) => m.PostcssPipeline,
  ),
  'browserslist-sandbox': visual(
    () => import('./CssVisuals'),
    (m) => m.BrowserslistSandbox,
  ),
  'sass-compile': visual(
    () => import('./CssVisuals'),
    (m) => m.SassCompile,
  ),
  'css-minify': visual(
    () => import('./CssVisuals'),
    (m) => m.CssMinify,
  ),
  'supports-check': visual(
    () => import('./CssVisuals'),
    (m) => m.SupportsCheck,
  ),
  'deploy-pipeline': visual(
    () => import('./DeployPipeline'),
    (m) => m.DeployPipeline,
  ),
  'es-modules': visual(
    () => import('./JsVisuals'),
    (m) => m.EsModules,
  ),
  'import-meta-env': visual(
    () => import('./JsVisuals'),
    (m) => m.ImportMetaEnv,
  ),
  'js-minify': visual(
    () => import('./JsVisuals'),
    (m) => m.JsMinify,
  ),
  'tree-shaking': visual(
    () => import('./JsVisuals'),
    (m) => m.TreeShaking,
  ),
  'lazy-loading': visual(
    () => import('./JsVisuals'),
    (m) => m.LazyLoading,
  ),
  'image-sources': visual(
    () => import('./ImageVisuals'),
    (m) => m.ImageSources,
  ),
  'image-optimizer': visual(
    () => import('./ImageVisuals'),
    (m) => m.ImageOptimizer,
  ),
  'format-compare': visual(
    () => import('./ImageVisuals'),
    (m) => m.FormatCompare,
  ),
  'srcset-picker': visual(
    () => import('./ImageVisuals'),
    (m) => m.SrcsetPicker,
  ),
  'page-duplication': visual(
    () => import('./PageVisuals'),
    (m) => m.PageDuplication,
  ),
  'html-includes': visual(
    () => import('./PageVisuals'),
    (m) => m.HtmlIncludes,
  ),
  'component-args': visual(
    () => import('./PageVisuals'),
    (m) => m.ComponentArgs,
  ),
  'pages-build': visual(
    () => import('./PageVisuals'),
    (m) => m.PagesBuild,
  ),
  'friendly-urls': visual(
    () => import('./PageVisuals'),
    (m) => m.FriendlyUrls,
  ),
  'nav-current': visual(
    () => import('./PageVisuals'),
    (m) => m.NavCurrent,
  ),
  'build-audit': visual(
    () => import('./FinalVisuals'),
    (m) => m.BuildAudit,
  ),
  'publish-flow': visual(
    () => import('./FinalVisuals'),
    (m) => m.PublishFlow,
  ),
  'pro-checklist': visual(
    () => import('./FinalVisuals'),
    (m) => m.ProChecklist,
  ),
  'config-sandbox': visual(
    () => import('./ConfigVisuals'),
    (m) => m.ConfigSandbox,
  ),
  'alias-resolver': visual(
    () => import('./ConfigVisuals'),
    (m) => m.AliasResolver,
  ),
  'env-sandbox': visual(
    () => import('./ConfigVisuals'),
    (m) => m.EnvSandbox,
  ),
  'proxy-flow': visual(
    () => import('./ConfigVisuals'),
    (m) => m.ProxyFlow,
  ),
  'vitest-run': visual(
    () => import('./ConfigVisuals'),
    (m) => m.VitestRun,
  ),
  'plugin-pipeline': visual(
    () => import('./PluginVisuals'),
    (m) => m.PluginPipeline,
  ),
  'legacy-build': visual(
    () => import('./PluginVisuals'),
    (m) => m.LegacyBuild,
  ),
  'bundle-map': visual(
    () => import('./PluginVisuals'),
    (m) => m.BundleMap,
  ),
  'architecture-map': visual(
    () => import('./ArchitectureVisuals'),
    (m) => m.ArchitectureMap,
  ),
  'naming-check': visual(
    () => import('./ArchitectureVisuals'),
    (m) => m.NamingCheck,
  ),
  'responsibility-check': visual(
    () => import('./ArchitectureVisuals'),
    (m) => m.ResponsibilityCheck,
  ),
  'eslint-report': visual(
    () => import('./QualityVisuals'),
    (m) => m.EslintReport,
  ),
  'prettier-diff': visual(
    () => import('./QualityVisuals'),
    (m) => m.PrettierDiff,
  ),
  'hook-flow': visual(
    () => import('./QualityVisuals'),
    (m) => m.HookFlow,
  ),
  'staged-tasks': visual(
    () => import('./QualityVisuals'),
    (m) => m.StagedTasks,
  ),
  'ci-checks': visual(
    () => import('./QualityVisuals'),
    (m) => m.CiChecks,
  ),
  'compression-sizes': visual(
    () => import('./PerfVisuals'),
    (m) => m.CompressionSizes,
  ),
  'cache-visits': visual(
    () => import('./PerfVisuals'),
    (m) => m.CacheVisits,
  ),
  'lighthouse-report': visual(
    () => import('./PerfVisuals'),
    (m) => m.LighthouseReport,
  ),
  'web-vitals': visual(
    () => import('./PerfVisuals'),
    (m) => m.WebVitals,
  ),
}

export function VisualRenderer({ id }: { id: VisualId }) {
  const Visual = VISUALS[id as KnownVisualId]
  if (!Visual) return null
  return (
    <Suspense
      fallback={
        <p className={styles.loading} role="status">
          Cargando la visual…
        </p>
      }
    >
      <Visual />
    </Suspense>
  )
}
