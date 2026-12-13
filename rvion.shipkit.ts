// the shed's part of rvion.fr: its home there is the module npm run build:rvion writes into rvion/ (scripts/build-rvion.mjs).
// sk site push puts it live, sk site dev reloads rvion.fr's preview on each save (the wiki's tools/shipkit/site.md)
import { contribute } from 'rvlib-shipkit/src/shipkit-files.ts'

export default contribute({
    site: 'rvion',
    slug: 'garden-office',
    out: 'rvion/',
    build: ['npm', 'run', 'build:rvion'],
    watch: ['npm', 'run', 'watch:rvion'],
})
