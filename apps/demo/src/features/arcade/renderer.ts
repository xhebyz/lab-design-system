
import { WIDTH, HEIGHT } from './engine'

import type {
    Game,
    Entity,
    Bullet,
} from './engine'

import type {
    ArcadeGeometry,
    ArcadeGeometries,
} from './geometry'

import type { ArcadePalette } from './theme'

// RETÍCULA

export function drawGrid(
    ctx: CanvasRenderingContext2D,
    palette: ArcadePalette,
) {
    ctx.save()

    ctx.strokeStyle = palette.foreground
    ctx.lineWidth = 0.5

    // Líneas verticales
    for (let x = 0; x <= WIDTH; x += 20) {
        ctx.globalAlpha =
            x % 100 === 0 ? 0.14 : 0.045

        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, HEIGHT)
        ctx.stroke()
    }

    // Líneas horizontales
    for (let y = 0; y <= HEIGHT; y += 20) {
        ctx.globalAlpha =
            y % 100 === 0 ? 0.14 : 0.045

        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(WIDTH, y)
        ctx.stroke()
    }

    ctx.restore()
}

// GEOMETRÍAS TRAMA

export function drawGeometry(
    ctx: CanvasRenderingContext2D,
    entity: Entity,
    geometry: ArcadeGeometry,
    rotation = 0,
) {
    const [x, y, width, height] = geometry.bounds

    if (width <= 0 || height <= 0) return

    const scale = Math.min(
        entity.width / width,
        entity.height / height,
    )

    ctx.save()

    // Centro de la entidad
    ctx.translate(
        entity.x + entity.width / 2,
        entity.y + entity.height / 2,
    )

    // Transformaciones
    ctx.rotate(rotation)
    ctx.scale(scale, scale)

    // Centrar la geometría original
    ctx.translate(
        -x - width / 2,
        -y - height / 2,
    )

    // Dibujar los polígonos originales de TRAMA
    for (const shape of geometry.shapes) {
        ctx.beginPath()

        shape.points.forEach(([px, py], index) => {
            if (index === 0) {
                ctx.moveTo(px, py)
            } else {
                ctx.lineTo(px, py)
            }
        })

        ctx.closePath()
        ctx.fillStyle = shape.color
        ctx.fill()
    }

    ctx.restore()
}

// PROYECTILES

function drawBullet(
    ctx: CanvasRenderingContext2D,
    bullet: Bullet,
    palette: ArcadePalette,
) {
    const friendly = bullet.velocity < 0

    ctx.save()

    ctx.fillStyle = friendly
        ? palette.core
        : palette.foreground

    ctx.fillRect(
        bullet.x,
        bullet.y,
        bullet.width,
        bullet.height,
    )

    // Estela segmentada
    for (let i = 1; i <= 3; i++) {
        ctx.globalAlpha = (4 - i) * 0.15

        ctx.fillRect(
            bullet.x,
            bullet.y + (friendly ? i : -i) * 7,
            bullet.width,
            4,
        )
    }

    ctx.restore()
}

// HUD

function drawHUD(
    ctx: CanvasRenderingContext2D,
    game: Game,
    palette: ArcadePalette,
) {
    ctx.save()

    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillStyle = palette.foreground

    // Puntaje
    ctx.textAlign = 'left'

    ctx.fillText(
        `PUNTAJE / ${String(game.score).padStart(6, '0')}`,
        16,
        24,
    )

    // Nivel
    ctx.textAlign = 'center'

    ctx.fillText(
        `NIVEL / ${String(game.level).padStart(2, '0')}`,
        WIDTH / 2,
        24,
    )

    // Vidas
    ctx.textAlign = 'right'
    ctx.fillText('VIDAS', WIDTH - 65, 24)

    for (let i = 0; i < 3; i++) {
        ctx.fillStyle =
            i < game.lives
                ? palette.core
                : palette.surface

        ctx.fillRect(
            WIDTH - 54 + i * 14,
            14,
            10,
            10,
        )
    }

    // Separador editorial
    ctx.strokeStyle = palette.border

    ctx.beginPath()
    ctx.moveTo(16, 36)
    ctx.lineTo(WIDTH - 16, 36)
    ctx.stroke()

    ctx.restore()
}

// GAME OVER

function drawGameOver(
    ctx: CanvasRenderingContext2D,
    game: Game,
    palette: ArcadePalette,
) {
    ctx.save()

    ctx.fillStyle = palette.overlay
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    ctx.textAlign = 'center'

    ctx.fillStyle = palette.accent
    ctx.font = '12px "JetBrains Mono", monospace'

    ctx.fillText(
        'LAB / ARCADE / 001',
        WIDTH / 2,
        HEIGHT / 2 - 65,
    )

    ctx.fillStyle = palette.foreground
    ctx.font = '700 42px "Space Grotesk", sans-serif'

    ctx.fillText(
        'GAME OVER',
        WIDTH / 2,
        HEIGHT / 2,
    )

    ctx.font = '14px "JetBrains Mono", monospace'

    ctx.fillText(
        `FINAL SCORE / ${game.score}`,
        WIDTH / 2,
        HEIGHT / 2 + 35,
    )

    ctx.restore()
}

// RENDER PRINCIPAL

export function render(
    ctx: CanvasRenderingContext2D,
    game: Game,
    geometries: ArcadeGeometries,
    palette: ArcadePalette,
) {
    // 1. Fondo
    ctx.fillStyle = palette.background
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    // 2. Retícula
    drawGrid(ctx, palette)

    // 3. Invasores
    game.enemies.forEach(enemy => {
        drawGeometry(
            ctx,
            enemy,
            geometries[enemy.type],
        )
    })

    // 4. Nave del jugador
    ctx.save()

    ctx.globalAlpha =
        game.invulnerable > 0 ? 0.45 : 1

    drawGeometry(
        ctx,
        game.player,
        geometries.player,
    )

    ctx.restore()

    // 5. Proyectiles
    game.bullets.forEach(bullet => {
        drawBullet(ctx, bullet, palette)
    })

    // 6. Indicadores
    drawHUD(ctx, game, palette)

    // 7. Fin de partida
    if (game.gameOver) {
        drawGameOver(ctx, game, palette)
    }
}
