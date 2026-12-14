import '@mono/styles/tokens.css'
import './styles/base.css'
import '@mono/ui/kit.css'
import { mountDirection } from '@shared/mount'
import App from './App'

mountDirection(App, 'bridge')
