import { createRef } from 'react'
import { Button, Section } from '@seba-araos/ui'

const button = createRef<HTMLButtonElement>()
const anchor = createRef<HTMLAnchorElement>()
void <Button ref={button} disabled>Guardar</Button>
void <Button asChild ref={anchor}><a href="#destino">Ir</a></Button>
// @ts-expect-error A slotted link has no native disabled state.
void <Button asChild disabled><a href="#destino">Ir</a></Button>
void <Section headingAs="h3" title="Destino" />
