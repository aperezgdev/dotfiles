# Agents

Skills para agentes de programación con un flujo de trabajo en tres pasos: planificar, programar y revisar. El plan es el contrato: `plan` lo escribe, `code` lo implementa y `review` comprueba que se ha cumplido.

## Flujo

```mermaid
flowchart LR
    P["harness-plan"] -->|apruebas y la pides tú| C["harness-code"]
    C -->|la pides tú| R["harness-review"]
    R -->|hay fallos| C
    R -->|el plan está mal| U[Decides tú]
    R -->|todo se cumple| V[Verificado]
```

| Skill | Qué hace | Qué no hace |
|---|---|---|
| `harness-plan <petición>` | Investiga el código, pregunta los detalles que falten y escribe criterios funcionales y no funcionales, y tareas | Programar |
| `harness-code <plan>` | Implementa el plan aprobado, o corrige los hallazgos de una review | Cambiar requisitos, revisarse, hacer commits |
| `harness-review <plan>` | Comprueba cada criterio con pruebas y busca bugs. Si hay fallos, llama a `code` y vuelve a revisar | Corregir por su cuenta |

Con las skills sueltas, ningún paso empieza solo. `plan` termina cuando apruebas el plan, y tú pides `code` y `review` cuando quieras. La única excepción son las correcciones: si la review encuentra fallos, llama a `code`.

### Orquestador (Claude Code)

`claude --agent harness-orchestrator` abre una sesión que mira el estado del plan y ejecuta la skill que toca. Al aprobar el plan ejecuta `code` y después `review`, sin pedir confirmación. Solo se para antes si hay un bloqueo o falla la verificación. Está en `claude/agents/` y se copia o enlaza en `~/.claude/agents/`, junto a `harness-coder` y `harness-reviewer`. Es opcional: las skills funcionan igual sin él.

Cada funcionalidad tiene su carpeta:

```
docs/plans/<funcionalidad>/
  plan.md        # criterios, diseño, tareas y estado
```

El plan pasa por estos estados: `draft` → `approved` → `implemented` → `verified`.

## Instalación

Son skills del estándar abierto [Agent Skills](https://agentskills.io/specification), sin nada específico de una herramienta. Copia o enlaza las tres carpetas de `skills/` donde las lea tu agente:

- `~/.agents/skills/` (o `.agents/skills/` en un proyecto): ubicación común recomendada.
- `~/.claude/skills/` (o `.claude/skills/`): Claude Code.

Deben ir las tres juntas, porque se llaman entre sí. En agentes sin subagentes, `harness-review` pide abrir una sesión nueva para revisar.

## Decisiones

- **Sobre agentes existentes, no desde cero.** Con el mismo modelo, el harness influye poco en el acierto y mucho en el coste ([HarnessTax](https://arxiv.org/abs/2612.05657)).
- **Solo el estándar Agent Skills.** Sin plugins, ni campos o nombres de herramientas propios de un agente. El revisor es un archivo de `harness-review`, porque el estándar no define agentes. La única excepción es `model` en `harness-plan` y `harness-code`, un campo de Claude Code.
- **Modelo según el papel.** Opus planifica y revisa, y Sonnet programa, salvo las tareas marcadas como `Complex`, que van con Opus. Los subagentes se definen en `claude/agents/`; donde no existan, se usa uno genérico. En Claude Code, el `model` de una skill solo se aplica al lanzarla con `/nombre`: si la llama otra skill, sigue el modelo de la sesión.
- **Cada skill tiene su límite de escritura.** `harness-plan` y `harness-review` solo escriben en `docs/plans/`; el código es cosa de `harness-code`. El campo estándar `allowed-tools` autoriza sin preguntar, pero no prohíbe, y algunos agentes lo ignoran. Por eso las skills comparan además una huella de los archivos antes y después, que detecta cambios indebidos pero no los impide. Para un bloqueo real hacen falta los permisos o el sandbox de cada agente.
- **Skills en inglés, conversación en tu idioma.** Las instrucciones gastan menos tokens en inglés. Los planes y las reviews se redactan en tu idioma, con los campos y estados en inglés.
- **Todo criterio debe ser verificable.** Si no se puede comprobar, no entra en el plan.
- **Las dudas se preguntan antes de programar.** Solo las que cambien el resultado; los detalles menores se anotan como supuestos.
- **Revisa un subagente nuevo**, sin acceso a la conversación en la que se escribió el código, para que nadie apruebe su propio trabajo.
- **La review se entrega en la terminal, sin archivo.** Los fallos pasan directamente a `harness-code`. A cambio, no queda historial: si se corta la sesión, hay que repetirla.
- **Dos correcciones como máximo por review.** Después para y avisa. Las sugerencias no bloquean.
- **Un agente o varios, con reglas fijas.** Con menos de cuatro tareas programa un solo agente. Con cuatro o más, `harness-plan` las agrupa en tandas y `harness-code` lanza hasta tres subagentes a la vez en las que tengan al menos dos tareas considerables e independientes. No se deja a la IA calcular qué irá más rápido, porque lo estima mal. Puedes pedir un modo concreto.
- **Tareas paralelas en el mismo directorio, sin worktrees.** No comparten archivos ni paquetes, así que no hay nada que fusionar.

## Pendiente

- **Playbooks por lenguaje**, que `code` aplicará y `review` comprobará. El primero será Go: arquitectura hexagonal con DDD y, principalmente, la librería estándar. El campo `playbooks` del plan está reservado para esto.
- **GitHub Issues** como lugar donde vivan las tareas. Falta decidir la integración (MCP o `gh`) y qué parte del plan se queda en el repositorio.
