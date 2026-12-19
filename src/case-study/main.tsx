import '@mono/styles/tokens.css'
// the case study reads like direction 1, so it borrows that page's base type and buttons
import '../directions/steps/styles/base.css'
import '@mono/ui/kit.css'
import './CaseStudy.css'
import { mountDirection } from '@shared/mount'
import App from './App'

mountDirection(App, 'case-study')
