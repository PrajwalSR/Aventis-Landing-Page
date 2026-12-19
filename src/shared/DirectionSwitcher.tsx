import { CASE_STUDY, DIRECTIONS, type PageId } from './directions'
import './DirectionSwitcher.css'

/**
 * A small fixed control in the bottom-right corner for moving between the design
 * directions, with a link to the case study at the end. Each is an ordinary link.
 */
export default function DirectionSwitcher({ current }: { current: PageId }) {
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
      <a
        href={CASE_STUDY.path}
        className="direction-switcher__study"
        aria-current={current === CASE_STUDY.id ? 'page' : undefined}
      >
        {CASE_STUDY.name}
      </a>
    </nav>
  )
}
