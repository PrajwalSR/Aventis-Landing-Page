import { DIRECTIONS, type DirectionId } from './directions'
import './DirectionSwitcher.css'

/**
 * A small fixed control in the bottom-right corner for moving between the design
 * directions. Each number is an ordinary link to that direction's page.
 */
export default function DirectionSwitcher({ current }: { current: DirectionId }) {
  return (
    <nav className="direction-switcher" aria-label="Design directions">
      <span className="direction-switcher__label" aria-hidden="true">
        Direction
      </span>
      {DIRECTIONS.map((direction) => {
        const isCurrent = direction.id === current
        return (
          <a
            key={direction.id}
            href={direction.path}
            className="direction-switcher__link"
            aria-current={isCurrent ? 'page' : undefined}
            aria-label={`Direction ${direction.number}: ${direction.name}`}
            data-name={direction.name}
          >
            {direction.number}
          </a>
        )
      })}
    </nav>
  )
}
