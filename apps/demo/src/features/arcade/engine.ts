export const WIDTH = 640
export const HEIGHT = 480

export type EnemyType =
    | 'unit'
    | 'data'
    | 'product'
    | 'research'
    | 'infra'
    | 'boss'

export interface Enemy extends Entity {
    type: EnemyType
    points: number
}

export interface Entity {
    x: number
    y: number
    width: number
    height: number
}

export interface Bullet extends Entity {
    velocity: number
}

export interface Game {
    player: Entity
    enemies: Enemy[]
    bullets: Bullet[]
    score: number
    lives: number
    level: number
    direction: number
    cooldown: number
    enemyCooldown: number
    invulnerable: number
    gameOver: boolean
}


export function createEnemies(): Enemy[] {
    const rows: {
        type: EnemyType
        points: number
    }[] = [
        { type: 'research', points: 500 },
        { type: 'product', points: 300 },
        { type: 'data', points: 200 },
        { type: 'unit', points: 100 },
        { type: 'unit', points: 100 },
    ]

    return rows.flatMap((row, rowIndex) =>
        Array.from({ length: 8 }, (_, column) => ({
            x: 80 + column * 60,
            y: 60 + rowIndex * 42,
            width: 30,
            height: 30,
            type: row.type,
            points: row.points,
        })),
    )
}

export function createGame(): Game {
    return {
        player: {
            x: WIDTH / 2 - 16,
            y: HEIGHT - 44,
            width: 32,
            height: 24,
        },
        enemies: createEnemies(),
        bullets: [],
        score: 0,
        lives: 3,
        level: 1,
        direction: 1,
        cooldown: 0,
        enemyCooldown: 1,
        invulnerable: 0,
        gameOver: false,
    }
}

export function collides(a: Entity, b: Entity) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    )
}

export function update(
    game: Game,
    keys: Set<string>,
    dt: number,
) {
    if (game.gameOver) return

    const player = game.player

    game.cooldown = Math.max(0, game.cooldown - dt)
    game.enemyCooldown -= dt
    game.invulnerable = Math.max(0, game.invulnerable - dt)

    // Movimiento horizontal.
    if (keys.has('ArrowLeft') || keys.has('a')) {
        player.x -= 300 * dt
    }

    if (keys.has('ArrowRight') || keys.has('d')) {
        player.x += 300 * dt
    }

    player.x = Math.max(
        0,
        Math.min(WIDTH - player.width, player.x),
    )

    // Disparos del jugador.
    if (keys.has(' ') && game.cooldown === 0) {
        game.bullets.push({
            x: player.x + player.width / 2 - 1.5,
            y: player.y,
            width: 3,
            height: 12,
            velocity: -420,
        })

        game.cooldown = 0.22
    }

    // Movimiento de invasores.
    const speed =
        30 + game.level * 12 +
        (40 - game.enemies.length) * 1.8

    const dx = game.direction * speed * dt

    const hitEdge = game.enemies.some(
        enemy =>
            enemy.x + dx < 12 ||
            enemy.x + enemy.width + dx > WIDTH - 12,
    )

    if (hitEdge) {
        game.direction *= -1
        game.enemies.forEach(enemy => {
            enemy.y += 16
        })
    } else {
        game.enemies.forEach(enemy => {
            enemy.x += dx
        })
    }

    // Disparos enemigos.
    if (game.enemyCooldown <= 0 && game.enemies.length) {
        const enemy = game.enemies[
            Math.floor(Math.random() * game.enemies.length)
            ]

        game.bullets.push({
            x: enemy.x + enemy.width / 2,
            y: enemy.y + enemy.height,
            width: 3,
            height: 10,
            velocity: 160 + game.level * 15,
        })

        game.enemyCooldown = Math.max(
            0.3,
            1.3 - game.level * 0.1,
        )
    }

    // Movimiento y colisiones de proyectiles.
    game.bullets = game.bullets.filter(bullet => {
        bullet.y += bullet.velocity * dt

        if (bullet.y < -20 || bullet.y > HEIGHT) {
            return false
        }

        if (bullet.velocity < 0) {
            const index = game.enemies.findIndex(
                enemy => collides(bullet, enemy),
            )

            if (index !== -1) {
                game.score += game.enemies[index].points
                game.enemies.splice(index, 1)

                return false
            }
        }

        if (
            bullet.velocity > 0 &&
            collides(bullet, player)
        ) {
            if (game.invulnerable === 0) {
                game.lives--
                game.invulnerable = 1.5
            }
            return false
        }

        return true
    })

    // Fin de partida.
    if (
        game.lives <= 0 ||
        game.enemies.some(
            enemy => enemy.y + enemy.height >= player.y,
        )
    ) {
        game.gameOver = true
        return
    }

    // Siguiente nivel.
    if (game.enemies.length === 0) {
        game.level++
        game.enemies = createEnemies()
        game.bullets = []
        game.direction = 1
        game.enemyCooldown = 1
    }
}
