import type { VisualId } from '../../engine/types'
import { BranchFlow } from './BranchFlow'
import { CommitClassifier } from './CommitClassifier'
import { DeployPipeline } from './DeployPipeline'
import { DeployUpload } from './DeployUpload'
import { EnvCheck } from './EnvCheck'
import { FolderStructure } from './FolderStructure'
import { GitAreas } from './GitAreas'
import { HashPlayground } from './HashPlayground'
import { HmrVsReload } from './HmrVsReload'
import { ModuleScale } from './ModuleScale'
import { NetworkPanel } from './NetworkPanel'
import { PagesBase } from './PagesBase'
import {
  BrowserslistSandbox,
  CssMinify,
  PostcssPipeline,
  SassCompile,
  SupportsCheck,
} from './CssVisuals'
import { BuildAudit, ProChecklist, PublishFlow } from './FinalVisuals'
import { AliasResolver, ConfigSandbox, EnvSandbox, ProxyFlow, VitestRun } from './ConfigVisuals'
import { ArchitectureMap, NamingCheck, ResponsibilityCheck } from './ArchitectureVisuals'
import { BundleMap, LegacyBuild, PluginPipeline } from './PluginVisuals'
import { CiChecks, EslintReport, HookFlow, PrettierDiff, StagedTasks } from './QualityVisuals'
import { CacheVisits, CompressionSizes, LighthouseReport, WebVitals } from './PerfVisuals'
import { FormatCompare, ImageOptimizer, ImageSources, SrcsetPicker } from './ImageVisuals'
import { EsModules, ImportMetaEnv, JsMinify, LazyLoading, TreeShaking } from './JsVisuals'
import {
  ComponentArgs,
  FriendlyUrls,
  HtmlIncludes,
  NavCurrent,
  PageDuplication,
  PagesBuild,
} from './PageVisuals'
import { PathResolver } from './PathResolver'
import { ScaffoldTree } from './ScaffoldTree'
import { ServerCompare } from './ServerCompare'
import { StartupRace } from './StartupRace'
import type { KnownVisualId } from './catalog'

/**
 * Catálogo de visuales animadas. Una lección nombra su visual por id (Step.visual
 * o Demo 'visual'); añadir una visual nueva no obliga a tocar el motor de lecciones.
 */
const VISUALS: Record<KnownVisualId, () => React.JSX.Element> = {
  'startup-race': StartupRace,
  'module-scale': ModuleScale,
  'hmr-vs-reload': HmrVsReload,
  'env-check': EnvCheck,
  'scaffold-tree': ScaffoldTree,
  'folder-structure': FolderStructure,
  'path-resolver': PathResolver,
  'network-panel': NetworkPanel,
  'hash-playground': HashPlayground,
  'server-compare': ServerCompare,
  'git-areas': GitAreas,
  'branch-flow': BranchFlow,
  'commit-classifier': CommitClassifier,
  'deploy-upload': DeployUpload,
  'pages-base': PagesBase,
  'postcss-pipeline': PostcssPipeline,
  'browserslist-sandbox': BrowserslistSandbox,
  'sass-compile': SassCompile,
  'css-minify': CssMinify,
  'supports-check': SupportsCheck,
  'deploy-pipeline': DeployPipeline,
  'es-modules': EsModules,
  'import-meta-env': ImportMetaEnv,
  'js-minify': JsMinify,
  'tree-shaking': TreeShaking,
  'lazy-loading': LazyLoading,
  'image-sources': ImageSources,
  'image-optimizer': ImageOptimizer,
  'format-compare': FormatCompare,
  'srcset-picker': SrcsetPicker,
  'page-duplication': PageDuplication,
  'html-includes': HtmlIncludes,
  'component-args': ComponentArgs,
  'pages-build': PagesBuild,
  'friendly-urls': FriendlyUrls,
  'nav-current': NavCurrent,
  'build-audit': BuildAudit,
  'publish-flow': PublishFlow,
  'pro-checklist': ProChecklist,
  'config-sandbox': ConfigSandbox,
  'alias-resolver': AliasResolver,
  'env-sandbox': EnvSandbox,
  'proxy-flow': ProxyFlow,
  'vitest-run': VitestRun,
  'plugin-pipeline': PluginPipeline,
  'legacy-build': LegacyBuild,
  'bundle-map': BundleMap,
  'architecture-map': ArchitectureMap,
  'naming-check': NamingCheck,
  'responsibility-check': ResponsibilityCheck,
  'eslint-report': EslintReport,
  'prettier-diff': PrettierDiff,
  'hook-flow': HookFlow,
  'staged-tasks': StagedTasks,
  'ci-checks': CiChecks,
  'compression-sizes': CompressionSizes,
  'cache-visits': CacheVisits,
  'lighthouse-report': LighthouseReport,
  'web-vitals': WebVitals,
}

export function VisualRenderer({ id }: { id: VisualId }) {
  const Visual = VISUALS[id as KnownVisualId]
  return Visual ? <Visual /> : null
}
