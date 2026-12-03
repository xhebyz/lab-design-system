import { createRef } from 'react'
import { Button, Section } from '@seba-araos/ui'

const button = createRef<HTMLButtonElement>()
const anchor = createRef<HTMLAnchorElement>()
void <Button ref={button} disabled>Guardar</Button>
void <Button asChild ref={anchor}><a href="#destino">Ir</a></Button>
// @ts-expect-error A slotted link has no native disabled state.
void <Button asChild disabled><a href="#destino">Ir</a></Button>
void <Section headingAs="h3" title="Destino" />

import { getTramaPreset } from '@seba-araos/brand/trama'
import { TramaIdentity, TramaSymbol } from '@seba-araos/ui/trama'

void <TramaSymbol preset="product" rotation={45} separation={12} />
void <TramaIdentity composition={getTramaPreset('research')} name="Research" />
// @ts-expect-error Exactly one source of geometry is supported.
void <TramaSymbol preset="unit" composition={getTramaPreset('personal')} />
