if (!process.env.npm_config_user_agent?.startsWith('pnpm/')) {
  console.error('Este monorepo usa pnpm. Ejecuta pnpm install --frozen-lockfile.')
  process.exitCode = 1
}
